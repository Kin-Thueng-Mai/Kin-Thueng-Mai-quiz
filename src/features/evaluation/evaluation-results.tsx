import { RefreshCw } from 'lucide-react';

import { Button } from '@/components/button';
import { useEvaluationSummary } from '@/hooks/use-api';
import { cn } from '@/lib/utilities';

const CARD = 'rounded-3xl border-2 border-line bg-white p-5 raised-sm [--raised-edge:var(--color-line)]';

function Comments({ title, items }: { title: string; items: string[] }) {
	if (items.length === 0) return;
	return (
		<div className={CARD}>
			<h3 className="text-lg font-extrabold">
				{title} ({items.length})
			</h3>
			<ul className="mt-2 flex max-h-72 flex-col gap-2 overflow-y-auto">
				{items.map((item, index) => (
					<li key={`${index}-${item}`} className="rounded-2xl bg-surface-2 px-4 py-2 whitespace-pre-wrap">
						{item}
					</li>
				))}
			</ul>
		</div>
	);
}

/** Scores per area, app problems and written feedback of one training round. */
export function EvaluationResults({ trainingId, onRefresh }: { trainingId: string; onRefresh: () => void }) {
	const summary = useEvaluationSummary(trainingId);

	if (summary.isPending) return <p className="text-ink-2">กำลังโหลดผล...</p>;
	if (summary.isError) return <p className="font-bold text-red-dark">{summary.error.message}</p>;

	const { responses, sections, issues, issueOthers, improvements, features } = summary.data;

	return (
		<>
			<div className="flex flex-wrap items-center justify-between gap-2">
				<h2 className="text-xl font-extrabold">ผลประเมินจาก {responses} คำตอบ</h2>
				<Button
					size="sm"
					onClick={() => {
						void summary.refetch();
						onRefresh();
					}}
					disabled={summary.isFetching}
				>
					<RefreshCw className="size-4" aria-hidden="true" />
					อัปเดตผล
				</Button>
			</div>
			{responses === 0 && <p className="text-ink-2">ยังไม่มีคำตอบ</p>}
			{responses > 0 && (
				<>
					{sections.map((section) => (
						<div key={section.id} className={CARD}>
							<div className="flex items-baseline justify-between gap-3">
								<h3 className="text-lg font-extrabold">{section.title}</h3>
								<p className="font-numeric text-2xl font-extrabold text-orange-dark">{section.average?.toFixed(2) ?? '-'}</p>
							</div>
							<ul className="mt-2 flex flex-col gap-3">
								{section.questions.map((question) => (
									<li key={question.id}>
										<div className="flex justify-between gap-3">
											<span>{question.text}</span>
											<span className="font-numeric font-bold">{question.average?.toFixed(2) ?? '-'}</span>
										</div>
										<div className="mt-1 h-2 rounded-full bg-surface-2" aria-hidden="true">
											<div className="h-full rounded-full bg-orange" style={{ width: `${((question.average ?? 0) / 5) * 100}%` }} />
										</div>
										<p className="text-sm text-ink-2">
											ให้คะแนน {question.rated} คน
											{question.notApplicable > 0 && ` · ประเมินไม่ได้ ${question.notApplicable} คน`}
										</p>
									</li>
								))}
							</ul>
						</div>
					))}
					<div className={cn(CARD)}>
						<h3 className="text-lg font-extrabold">ปัญหาการใช้แอป</h3>
						<ul className="mt-2 flex flex-col gap-1">
							{issues.map((issue) => (
								<li key={issue.code} className="flex justify-between gap-3">
									<span>{issue.label}</span>
									<span className="font-numeric font-bold">{issue.count} คน</span>
								</li>
							))}
						</ul>
					</div>
					<Comments title="ปัญหาอื่น ๆ ที่พบ" items={issueOthers} />
					<Comments title="อยากให้ปรับปรุง" items={improvements} />
					<Comments title="ฟังก์ชันที่อยากได้" items={features} />
				</>
			)}
		</>
	);
}
