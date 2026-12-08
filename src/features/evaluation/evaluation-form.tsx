import { AlertCircle, ArrowLeft, ArrowRight, Send } from 'lucide-react';
import { motion } from 'motion/react';
import { useState } from 'react';

import { Button } from '@/components/button';
import { useSubmitEvaluation } from '@/hooks/use-api';
import { cn } from '@/lib/utilities';
import {
	APP_ISSUES,
	APP_ISSUE_QUESTION,
	EVALUATION_FORM_VERSION,
	EVALUATION_LIMITS,
	FEATURE_QUESTION,
	IMPROVEMENT_QUESTION,
	NOT_APPLICABLE,
	NOT_APPLICABLE_LABEL,
	RATING_SECTIONS,
	evaluationSubmissionSchema,
} from '@shared/evaluation';

import type { AppIssueCode, Rating, RatingQuestionId } from '@shared/evaluation';

const pop = { type: 'spring', stiffness: 320, damping: 22 } as const;

/** Same white raised card as the room code box and the end-of-game cards. */
const CARD = 'raised rounded-[28px] bg-white p-4 text-ink [--raised-edge:rgb(0_0_0/0.12)]';
/** A raised tile that turns orange when picked; the real radio or checkbox is inside for keyboard users. */
const CHOICE = `
	flex cursor-pointer raised-sm items-center justify-center rounded-2xl border-2
	border-line bg-white font-bold transition-colors
	[--raised-edge:var(--color-line)]
	has-checked:border-orange has-checked:bg-orange has-checked:text-white
	has-checked:[--raised-edge:var(--color-orange-dark)]
	has-focus-visible:ring-4 has-focus-visible:ring-orange/30
`;
const FIELD = `
	w-full rounded-2xl border-2 border-line bg-cream px-4 text-lg text-ink
	placeholder:text-ink-2/50
	focus:border-orange focus:bg-white focus:ring-4 focus:ring-orange/20 focus:outline-none
`;

const QUESTION_IDS: RatingQuestionId[] = RATING_SECTIONS.flatMap((section) => section.questions.map((question) => question.id));

function RatingQuestion({
	id,
	text,
	scale,
	allowNotApplicable,
	value,
	isMissing,
	onChange,
}: {
	id: RatingQuestionId;
	text: string;
	scale: readonly string[];
	allowNotApplicable: boolean;
	value: Rating | undefined;
	isMissing: boolean;
	onChange: (value: Rating) => void;
}) {
	return (
		<fieldset id={`question-${id}`} className={cn(CARD, 'scroll-mt-4', isMissing && 'bg-red-light')}>
			{/* A floated legend stays inside the card instead of sitting on its border */}
			<legend className="float-left mb-3 w-full text-lg/snug font-bold">
				{QUESTION_IDS.indexOf(id) + 1}. {text}
			</legend>
			<div className="clear-both grid grid-cols-5 gap-1.5">
				{scale.map((label, index) => (
					<label key={label} className={cn(CHOICE, 'min-h-18 flex-col px-0.5 py-1.5 text-center')}>
						<input type="radio" name={id} className="sr-only" checked={value === index + 1} onChange={() => onChange(index + 1)} />
						<span className="font-numeric text-2xl font-extrabold">{index + 1}</span>
						<span className="text-[0.7rem] leading-tight font-semibold">{label}</span>
					</label>
				))}
			</div>
			{allowNotApplicable && (
				<label className={cn(CHOICE, 'mt-3 min-h-11 px-3 text-sm')}>
					<input type="radio" name={id} className="sr-only" checked={value === NOT_APPLICABLE} onChange={() => onChange(NOT_APPLICABLE)} />
					{NOT_APPLICABLE_LABEL}
				</label>
			)}
			{isMissing && (
				<p
					className="
						mt-3 flex items-center gap-1.5 text-base font-semibold text-red-dark
					"
				>
					<AlertCircle className="size-5" aria-hidden="true" />
					ยังไม่ได้ตอบข้อนี้
				</p>
			)}
		</fieldset>
	);
}

/** The scored questions, one area per screen, then the written feedback on the last one. */
export function EvaluationForm({ trainingId, responseId, onSent }: { trainingId: string; responseId: string; onSent: () => void }) {
	const [step, setStep] = useState(0);
	const [ratings, setRatings] = useState<Partial<Record<RatingQuestionId, Rating>>>({});
	const [issues, setIssues] = useState<AppIssueCode[]>([]);
	const [issueOther, setIssueOther] = useState('');
	const [improvement, setImprovement] = useState('');
	const [features, setFeatures] = useState('');
	const [showMissing, setShowMissing] = useState(false);
	const submit = useSubmitEvaluation(trainingId);

	const section = RATING_SECTIONS[step] ?? RATING_SECTIONS[0];
	const isLast = step === RATING_SECTIONS.length - 1;
	const answered = Object.keys(ratings).length;

	const goTo = (next: number) => {
		setStep(next);
		setShowMissing(false);
		globalThis.scrollTo({ top: 0 });
	};

	const toggleIssue = (code: AppIssueCode) => {
		setIssues((current) => {
			if (current.includes(code)) return current.filter((item) => item !== code);
			// "No problem" cannot be combined with a problem
			if (code === 'none') return ['none'];
			return [...current.filter((item) => item !== 'none'), code];
		});
	};

	const handleSubmit = (event: React.FormEvent) => {
		event.preventDefault();
		const missing = section.questions.find((question) => ratings[question.id] === undefined);
		if (missing) {
			setShowMissing(true);
			document.querySelector(`#question-${missing.id}`)?.scrollIntoView({ behavior: 'smooth' });
			return;
		}
		if (!isLast) {
			goTo(step + 1);
			return;
		}
		const submission = evaluationSubmissionSchema.safeParse({
			responseId,
			formVersion: EVALUATION_FORM_VERSION,
			ratings,
			appIssues: issues,
			appIssueOther: issueOther,
			improvement,
			features,
		});
		if (submission.success) submit.mutate(submission.data, { onSuccess: onSent });
	};

	return (
		<form onSubmit={handleSubmit} className="flex flex-col gap-5" noValidate>
			<div>
				<div className="flex justify-between text-base font-bold">
					<span>
						หมวด {step + 1} จาก {RATING_SECTIONS.length}
					</span>
					<span aria-live="polite">
						ตอบแล้ว {answered}/{QUESTION_IDS.length} ข้อ
					</span>
				</div>
				<div className="mt-2 h-3 overflow-hidden rounded-full bg-black/15" aria-hidden="true">
					<div
						className="
							h-full rounded-full bg-[#ffe08a] transition-[width] duration-300
						"
						style={{ width: `${(answered / QUESTION_IDS.length) * 100}%` }}
					/>
				</div>
			</div>

			<motion.section
				key={section.id}
				initial={{ x: 24, opacity: 0 }}
				animate={{ x: 0, opacity: 1 }}
				transition={pop}
				className="flex flex-col gap-5"
				aria-labelledby={`section-${section.id}`}
			>
				<h2 id={`section-${section.id}`} className="text-center text-3xl font-extrabold">
					{section.title}
				</h2>

				{section.questions.map((question) => (
					<RatingQuestion
						key={question.id}
						id={question.id}
						text={question.text}
						scale={section.scale}
						allowNotApplicable={section.allowNotApplicable}
						value={ratings[question.id]}
						isMissing={showMissing && ratings[question.id] === undefined}
						onChange={(value) => setRatings((current) => ({ ...current, [question.id]: value }))}
					/>
				))}

				{section.id === 'app' && (
					<fieldset className={CARD}>
						<legend className="float-left w-full text-lg/snug font-bold">{APP_ISSUE_QUESTION}</legend>
						<p className="clear-both text-sm text-ink-2">เลือกได้หลายข้อ หรือข้ามได้</p>
						<div className="mt-3 flex flex-col gap-2.5">
							{APP_ISSUES.map((issue) => (
								<label key={issue.code} className={cn(CHOICE, 'min-h-12 justify-start px-4 py-2')}>
									<input
										type="checkbox"
										className="sr-only"
										checked={issues.includes(issue.code)}
										onChange={() => toggleIssue(issue.code)}
									/>
									{issue.label}
								</label>
							))}
						</div>
						{issues.includes('other') && (
							<input
								aria-label="ระบุปัญหาอื่น ๆ"
								placeholder="ระบุปัญหาที่พบ"
								maxLength={EVALUATION_LIMITS.ISSUE_OTHER_MAX}
								value={issueOther}
								onChange={(event) => setIssueOther(event.target.value)}
								className={cn(FIELD, 'mt-3 h-14')}
							/>
						)}
					</fieldset>
				)}

				{isLast && (
					<div className={cn(CARD, 'flex flex-col gap-4')}>
						<p className="text-sm font-bold text-ink-2">สองข้อนี้ข้ามได้</p>
						<label className="flex flex-col gap-2 text-lg/snug font-bold">
							{IMPROVEMENT_QUESTION}
							<textarea
								className={cn(FIELD, 'min-h-28 py-3 font-normal')}
								maxLength={EVALUATION_LIMITS.COMMENT_MAX}
								value={improvement}
								onChange={(event) => setImprovement(event.target.value)}
							/>
						</label>
						<label className="flex flex-col gap-2 text-lg/snug font-bold">
							{FEATURE_QUESTION}
							<textarea
								className={cn(FIELD, 'min-h-28 py-3 font-normal')}
								maxLength={EVALUATION_LIMITS.COMMENT_MAX}
								value={features}
								onChange={(event) => setFeatures(event.target.value)}
							/>
						</label>
					</div>
				)}
			</motion.section>

			{submit.isError && (
				<p
					role="alert"
					className="
						rounded-2xl bg-white px-4 py-3 text-center font-bold text-red-dark
					"
				>
					{submit.error.message} คำตอบยังอยู่ กดส่งอีกครั้งได้
				</p>
			)}

			<div className="flex gap-3">
				{step > 0 && (
					<Button type="button" variant="white" size="xl" className="h-16 text-xl" onClick={() => goTo(step - 1)}>
						<ArrowLeft className="size-6" aria-hidden="true" />
						กลับ
					</Button>
				)}
				{/* Different keys: without them React reuses the button and "next" submits twice */}
				<Button
					key={isLast ? 'send' : 'next'}
					type="submit"
					variant="dark"
					size="xl"
					className="h-16 grow text-xl"
					disabled={submit.isPending}
				>
					{isLast ? (submit.isPending ? 'กำลังบันทึก...' : 'ส่งแบบประเมิน') : 'ถัดไป'}
					{isLast ? <Send className="size-6" aria-hidden="true" /> : <ArrowRight className="size-6" aria-hidden="true" />}
				</Button>
			</div>
		</form>
	);
}
