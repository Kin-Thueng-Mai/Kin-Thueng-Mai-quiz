import { Link } from 'react-router-dom';

import { useGameResults } from '@/hooks/use-api';
import { percent, TEST_TYPE_LABEL } from '@shared/results-report';

const TIME = new Intl.DateTimeFormat('th-TH', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });

/** The last few saved rounds beside the quiz cards, with a link to all results. */
export function RecentRounds({ userId }: { userId: string }) {
	const { data: rounds = [], isLoading } = useGameResults(userId);
	const recent = rounds.slice(0, 4);

	return (
		<aside className="flex flex-col gap-3">
			<h2 className="text-xl font-extrabold">รอบล่าสุด</h2>
			{isLoading && <p className="text-base text-ink-2">กำลังโหลด...</p>}
			{!isLoading && recent.length === 0 && (
				<p
					className="
						rounded-3xl border-2 border-dashed border-line px-5 py-6 text-center
						text-base text-ink-2
					"
				>
					ยังไม่มีรอบที่เล่น ผลจะขึ้นที่นี่หลังจบเกม
				</p>
			)}
			{recent.map((round) => (
				<Link
					key={round.id}
					to={`/results?game=${encodeURIComponent(round.id)}`}
					viewTransition
					className="
						rounded-3xl border-2 border-line bg-white px-5 py-4 raised-sm
						transition-colors [--raised-edge:var(--color-line)]
						hover:bg-cream
					"
				>
					<span className="rounded-full bg-surface-2 px-3 py-0.5 text-sm font-bold">{TEST_TYPE_LABEL[round.testType]}</span>
					<p className="mt-1.5 truncate text-lg font-bold">
						ห้อง {round.roomCode.toUpperCase()} {TIME.format(round.createdAt)}
					</p>
					<p className="text-base text-ink-2">
						{round.playerCount} คน เฉลี่ยถูก {percent(round.averageCorrect, round.questionsDone)}%{round.finished ? '' : ' (ยังไม่จบ)'}
					</p>
				</Link>
			))}
			<Link
				to="/results"
				viewTransition
				className="
					mt-auto flex h-12 raised items-center justify-center rounded-2xl border-2
					border-line bg-white text-base font-bold [--raised-edge:var(--color-line)]
					hover:bg-cream
				"
			>
				ดูผลทั้งหมด
			</Link>
		</aside>
	);
}
