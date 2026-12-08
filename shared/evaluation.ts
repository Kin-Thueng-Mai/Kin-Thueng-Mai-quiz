/**
 * Post-training evaluation form: questions, validation and result summary.
 * Answers are stored in Google Sheets through the Apps Script in apps-script/code.gs,
 * whose RATING_COLUMNS must list the same question ids in the same order.
 */
import { z } from 'zod';

export const EVALUATION_FORM_VERSION = 'v1';

const AGREEMENT_LABELS = ['น้อยที่สุด', 'น้อย', 'ปานกลาง', 'มาก', 'มากที่สุด'] as const;
const SATISFACTION_LABELS = ['ไม่พอใจมาก', 'ไม่พอใจ', 'ปานกลาง', 'พอใจ', 'พอใจมาก'] as const;
export const NOT_APPLICABLE = 'N/A';
export const NOT_APPLICABLE_LABEL = 'ยังไม่ได้ทดลอง / ประเมินไม่ได้';

export const RATING_SECTIONS = [
	{
		id: 'knowledge',
		title: 'ความรู้ที่ได้รับ',
		scale: AGREEMENT_LABELS,
		allowNotApplicable: false,
		questions: [
			{ id: 'knowledge_01', text: 'เข้าใจเรื่องอาหารและโภชนาการมากขึ้น' },
			{ id: 'knowledge_02', text: 'เนื้อหาตรงกับความต้องการของผู้เข้าอบรม' },
			{ id: 'knowledge_03', text: 'สามารถนำความรู้ไปใช้ในชีวิตประจำวันได้' },
		],
	},
	{
		id: 'speaker',
		title: 'วิทยากร',
		scale: AGREEMENT_LABELS,
		allowNotApplicable: false,
		questions: [
			{ id: 'speaker_01', text: 'อธิบายเนื้อหาได้ชัดเจน เข้าใจง่าย' },
			{ id: 'speaker_02', text: 'เปิดโอกาสให้มีส่วนร่วมและซักถาม' },
			{ id: 'speaker_03', text: 'ตอบคำถามและให้คำแนะนำได้เหมาะสม' },
		],
	},
	{
		id: 'venue',
		title: 'สถานที่และการจัดอบรม',
		scale: AGREEMENT_LABELS,
		allowNotApplicable: false,
		questions: [
			{ id: 'venue_01', text: 'สถานที่และสิ่งอำนวยความสะดวกเหมาะสม' },
			{ id: 'venue_02', text: 'เสียง ภาพ และอินเทอร์เน็ตเอื้อต่อการเรียนรู้' },
			{ id: 'venue_03', text: 'ระยะเวลาอบรมและช่วงฝึกปฏิบัติเหมาะสม' },
		],
	},
	{
		id: 'app',
		title: 'การใช้งานแอปกินถึงไหม',
		scale: AGREEMENT_LABELS,
		allowNotApplicable: true,
		questions: [
			{ id: 'app_01', text: 'เริ่มต้นใช้งานและเข้าสู่ระบบได้สะดวก' },
			{ id: 'app_02', text: 'เมนูและขั้นตอนใช้งานเข้าใจง่าย' },
			{ id: 'app_03', text: 'แอปตอบสนองได้ดีระหว่างทดลองใช้งาน' },
			{ id: 'app_04', text: 'แอปมีประโยชน์ต่อการดูแลพฤติกรรมการกิน' },
		],
	},
	{
		id: 'overall',
		title: 'ความพึงพอใจโดยรวม',
		scale: SATISFACTION_LABELS,
		allowNotApplicable: false,
		questions: [{ id: 'overall_01', text: 'โดยรวมพึงพอใจกับการอบรมครั้งนี้เพียงใด' }],
	},
] as const;

export const APP_ISSUES = [
	{ code: 'none', label: 'ไม่พบปัญหา' },
	{ code: 'login', label: 'เข้าสู่ระบบไม่ได้' },
	{ code: 'navigation', label: 'หาเมนูไม่เจอหรือไม่เข้าใจขั้นตอน' },
	{ code: 'slow', label: 'แอปช้าหรือค้าง' },
	{ code: 'photo', label: 'วิเคราะห์รูปอาหารไม่ได้' },
	{ code: 'other', label: 'อื่น ๆ' },
] as const;

export type AppIssueCode = (typeof APP_ISSUES)[number]['code'];

export const APP_ISSUE_QUESTION = 'พบปัญหาใดระหว่างใช้งานแอป?';
export const IMPROVEMENT_QUESTION = 'อยากให้ปรับปรุงการอบรมหรือแอปเรื่องใดมากที่สุด?';
export const FEATURE_QUESTION = 'อยากให้แอปเพิ่มฟังก์ชันอะไร เพื่อช่วยให้ใช้งานในชีวิตประจำวันได้ดีขึ้น?';

export const EVALUATION_LIMITS = {
	NAME_MAX: 120,
	VENUE_MAX: 120,
	ISSUE_OTHER_MAX: 200,
	COMMENT_MAX: 1000,
} as const;

type RatingSection = (typeof RATING_SECTIONS)[number];
export type RatingQuestionId = RatingSection['questions'][number]['id'];
export type Rating = number | typeof NOT_APPLICABLE;

const score = z.number().int().min(1).max(5);
const scoreOrNotApplicable = z.union([score, z.literal(NOT_APPLICABLE)]);

const ratingsSchema = z.strictObject(
	// eslint-disable-next-line @typescript-eslint/consistent-type-assertions -- fromEntries loses the question ids
	Object.fromEntries(
		RATING_SECTIONS.flatMap((section) =>
			section.questions.map((question) => [question.id, section.allowNotApplicable ? scoreOrNotApplicable : score]),
		),
	) as Record<RatingQuestionId, typeof scoreOrNotApplicable>,
);

export const evaluationSubmissionSchema = z
	.object({
		responseId: z.uuid(),
		formVersion: z.literal(EVALUATION_FORM_VERSION),
		ratings: ratingsSchema,
		appIssues: z.array(z.enum(APP_ISSUES.map((issue) => issue.code))).max(APP_ISSUES.length),
		appIssueOther: z.string().trim().max(EVALUATION_LIMITS.ISSUE_OTHER_MAX),
		improvement: z.string().trim().max(EVALUATION_LIMITS.COMMENT_MAX),
		features: z.string().trim().max(EVALUATION_LIMITS.COMMENT_MAX),
	})
	.refine((value) => !value.appIssues.includes('none') || value.appIssues.length === 1, {
		message: 'เลือก "ไม่พบปัญหา" พร้อมปัญหาอื่นไม่ได้',
		path: ['appIssues'],
	});

export type EvaluationSubmission = z.infer<typeof evaluationSubmissionSchema>;

export const trainingIdSchema = z.string().regex(/^TRN-\d{8}-\d{2,}$/);

export const createTrainingSchema = z.object({
	name: z.string().trim().min(1, 'กรอกชื่อรอบอบรม').max(EVALUATION_LIMITS.NAME_MAX),
	date: z.iso.date('เลือกวันที่อบรม'),
	venue: z.string().trim().max(EVALUATION_LIMITS.VENUE_MAX),
	expectedAttendees: z.number().int().min(1).max(10_000).optional(),
});

export type CreateTraining = z.infer<typeof createTrainingSchema>;

export const trainingStatusSchema = z.enum(['draft', 'open', 'closed']);
export type TrainingStatus = z.infer<typeof trainingStatusSchema>;

export const trainingSessionSchema = z.object({
	trainingId: z.string(),
	name: z.string(),
	date: z.string(),
	venue: z.string(),
	expectedAttendees: z.number().nullable(),
	status: trainingStatusSchema,
});

export type TrainingSession = z.infer<typeof trainingSessionSchema>;

/** What a participant is allowed to see about a training round. */
export type PublicTraining = Pick<TrainingSession, 'trainingId' | 'name' | 'date' | 'venue' | 'status'>;

/** One row of the Responses tab, keyed by column name. */
export type EvaluationRow = Record<string, string | number>;

export function toEvaluationRow(submission: EvaluationSubmission): EvaluationRow {
	return {
		...submission.ratings,
		// A skipped question stays empty, which differs from choosing "no problem"
		app_issues: submission.appIssues.length > 0 ? JSON.stringify(submission.appIssues) : '',
		app_issue_other: submission.appIssues.includes('other') ? submission.appIssueOther : '',
		improvement_feedback: submission.improvement,
		feature_requests: submission.features,
	};
}

interface DictionaryEntry {
	questionId: string;
	dimension: string;
	text: string;
	answerType: string;
	required: boolean;
	scaleLabels: string;
}

/** Every question as it is written to the Question_Dictionary tab. */
export function questionDictionary(): DictionaryEntry[] {
	const rated = RATING_SECTIONS.flatMap((section) =>
		section.questions.map((question) => ({
			questionId: question.id,
			dimension: section.title,
			text: question.text,
			answerType: section.allowNotApplicable ? `1-5 หรือ ${NOT_APPLICABLE}` : '1-5',
			required: true,
			scaleLabels: section.scale.map((label, index) => `${index + 1}=${label}`).join(', '),
		})),
	);
	const open = [
		{
			questionId: 'app_issues',
			text: APP_ISSUE_QUESTION,
			answerType: 'เลือกได้หลายข้อ',
			scaleLabels: APP_ISSUES.map((issue) => `${issue.code}=${issue.label}`).join(', '),
		},
		{ questionId: 'app_issue_other', text: 'ปัญหาอื่น ๆ (ระบุ)', answerType: 'ข้อความ', scaleLabels: '' },
		{ questionId: 'improvement_feedback', text: IMPROVEMENT_QUESTION, answerType: 'ข้อความ', scaleLabels: '' },
		{ questionId: 'feature_requests', text: FEATURE_QUESTION, answerType: 'ข้อความ', scaleLabels: '' },
	];
	return [...rated, ...open.map((question) => ({ ...question, dimension: 'ความคิดเห็น', required: false }))];
}

interface QuestionSummary {
	id: string;
	text: string;
	average: number | undefined;
	rated: number;
	notApplicable: number;
}

export interface EvaluationSummary {
	responses: number;
	sections: { id: string; title: string; average: number | undefined; questions: QuestionSummary[] }[];
	issues: { code: AppIssueCode; label: string; count: number }[];
	issueOthers: string[];
	improvements: string[];
	features: string[];
}

function mean(values: number[]): number | undefined {
	if (values.length === 0) return undefined;
	return Math.round((values.reduce((sum, value) => sum + value, 0) / values.length) * 100) / 100;
}

function texts(rows: EvaluationRow[], column: string): string[] {
	return rows.map((row) => String(row[column] ?? '').trim()).filter((text) => text !== '');
}

export function summarizeEvaluation(rows: EvaluationRow[]): EvaluationSummary {
	const sections = RATING_SECTIONS.map((section) => {
		const sectionScores: number[] = [];
		const questions = section.questions.map((question) => {
			// Anything that is not a 1-5 score (N/A or an empty cell) never counts toward an average
			const scores = rows.map((row) => row[question.id]).filter((value): value is number => typeof value === 'number');
			sectionScores.push(...scores);
			return {
				id: question.id,
				text: question.text,
				average: mean(scores),
				rated: scores.length,
				notApplicable: rows.filter((row) => row[question.id] === NOT_APPLICABLE).length,
			};
		});
		return { id: section.id, title: section.title, average: mean(sectionScores), questions };
	});
	const issueRows = texts(rows, 'app_issues');
	return {
		responses: rows.length,
		sections,
		issues: APP_ISSUES.map(({ code, label }) => ({
			code,
			label,
			count: issueRows.filter((value) => value.includes(`"${code}"`)).length,
		})),
		issueOthers: texts(rows, 'app_issue_other'),
		improvements: texts(rows, 'improvement_feedback'),
		features: texts(rows, 'feature_requests'),
	};
}
