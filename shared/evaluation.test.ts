import { describe, expect, it } from 'vitest';

import {
	EVALUATION_FORM_VERSION,
	RATING_SECTIONS,
	evaluationSubmissionSchema,
	questionDictionary,
	summarizeEvaluation,
	toEvaluationRow,
} from './evaluation';

const ratings = Object.fromEntries(RATING_SECTIONS.flatMap((section) => section.questions.map((question) => [question.id, 4])));

const submission = {
	responseId: '3f0c8a5e-1b2d-4c3e-9f4a-5b6c7d8e9f00',
	formVersion: EVALUATION_FORM_VERSION,
	ratings,
	appIssues: [],
	appIssueOther: '',
	improvement: '',
	features: '',
};

describe('evaluationSubmissionSchema', () => {
	it('accepts a complete answer with the optional parts skipped', () => {
		expect(evaluationSubmissionSchema.safeParse(submission).success).toBe(true);
	});

	it('allows N/A only for the app questions', () => {
		const app = { ...submission, ratings: { ...ratings, app_01: 'N/A' } };
		const speaker = { ...submission, ratings: { ...ratings, speaker_01: 'N/A' } };
		expect(evaluationSubmissionSchema.safeParse(app).success).toBe(true);
		expect(evaluationSubmissionSchema.safeParse(speaker).success).toBe(false);
	});

	it('rejects a missing question and a score outside 1-5', () => {
		const { overall_01: _, ...missing } = ratings;
		expect(evaluationSubmissionSchema.safeParse({ ...submission, ratings: missing }).success).toBe(false);
		expect(evaluationSubmissionSchema.safeParse({ ...submission, ratings: { ...ratings, venue_01: 0 } }).success).toBe(false);
	});

	it('does not let "no problem" be combined with a problem', () => {
		expect(evaluationSubmissionSchema.safeParse({ ...submission, appIssues: ['none', 'slow'] }).success).toBe(false);
		expect(evaluationSubmissionSchema.safeParse({ ...submission, appIssues: ['none'] }).success).toBe(true);
	});
});

describe('summarizeEvaluation', () => {
	it('leaves N/A out of averages and counts it separately', () => {
		const rows = [
			toEvaluationRow(evaluationSubmissionSchema.parse({ ...submission, appIssues: ['slow', 'login'], features: 'แจ้งเตือน' })),
			toEvaluationRow(evaluationSubmissionSchema.parse({ ...submission, ratings: { ...ratings, app_01: 'N/A' } })),
		];
		const summary = summarizeEvaluation(rows);
		const app = summary.sections.find((section) => section.id === 'app');

		expect(summary.responses).toBe(2);
		expect(app?.questions[0]).toMatchObject({ average: 4, rated: 1, notApplicable: 1 });
		expect(summary.issues.find((issue) => issue.code === 'slow')?.count).toBe(1);
		expect(summary.issues.find((issue) => issue.code === 'none')?.count).toBe(0);
		expect(summary.features).toEqual(['แจ้งเตือน']);
	});

	it('has no average when nobody answered', () => {
		expect(summarizeEvaluation([]).sections[0]?.average).toBeUndefined();
	});
});

describe('questionDictionary', () => {
	it('describes every stored answer column', () => {
		const columns = Object.keys(toEvaluationRow(evaluationSubmissionSchema.parse(submission)));
		expect(questionDictionary().map((question) => question.questionId)).toEqual(columns);
	});
});
