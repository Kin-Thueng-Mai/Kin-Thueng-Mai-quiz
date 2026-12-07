import { Sparkles } from 'lucide-react';
import { motion } from 'motion/react';

import { FoodAvatar } from '@/components/food-avatar';
import { usePlayerGameContext } from '@/features/game/player/player-game-context';
import { questionArt } from '@/features/game/shared/question-art';
import { useCountdown } from '@/hooks/use-countdown';

/** Reading time: orange bar runs down, the question pops in big with its food picture. */
export function PlayerReading() {
	const { gameState } = usePlayerGameContext();
	const msLeft = useCountdown(gameState.readingEndsAt);
	const total = gameState.readingDurationMs;
	const progress = total > 0 ? Math.min(1, msLeft / total) : 0;

	if (!gameState.questionText) {
		return (
			<div className="flex grow flex-col items-center justify-center gap-3 text-center">
				<img src="/images/mascot.png" alt="" className="size-28" />
				<p className="text-lg font-semibold text-ink-2">ดูที่จอใหญ่</p>
			</div>
		);
	}

	return (
		<motion.div
			initial={{ opacity: 0 }}
			animate={{ opacity: 1 }}
			exit={{ opacity: 0 }}
			transition={{ duration: 0.2 }}
			className="flex grow flex-col gap-3"
		>
			<div role="timer" aria-label={`เริ่มตอบใน ${Math.ceil(msLeft / 1000)} วินาที`}>
				<div className="flex justify-between text-sm font-bold text-ink-2">
					<span>อ่านคำถาม</span>
					<span>เริ่มตอบใน {Math.ceil(msLeft / 1000)}</span>
				</div>
				<div className="mt-2 h-3 overflow-hidden rounded-full bg-surface-2">
					<div
						className="
							h-full rounded-full bg-orange transition-[width] duration-100 ease-linear
						"
						style={{ width: `${progress * 100}%` }}
					/>
				</div>
			</div>

			<div className="flex grow flex-col items-center justify-center gap-4">
				<motion.div
					initial={{ scale: 0, rotate: -20 }}
					animate={{ scale: 1, rotate: 0 }}
					transition={{ type: 'spring', stiffness: 300, damping: 15 }}
				>
					<FoodAvatar avatar={questionArt(gameState.questionIndex)} size={96} />
				</motion.div>
				<motion.section
					initial={{ scale: 0.85, opacity: 0 }}
					animate={{ scale: 1, opacity: 1 }}
					transition={{ type: 'spring', stiffness: 300, damping: 20, delay: 0.05 }}
					className="
						w-full raised rounded-[26px] bg-white p-5 [--raised-edge:rgb(0_0_0/0.08)]
					"
				>
					<p className="flex items-center gap-3 text-sm font-bold text-ink-2">
						ข้อที่ {gameState.questionIndex + 1} จาก {gameState.totalQuestions}
						{gameState.isDoublePoints && (
							<span className="flex items-center gap-1 text-gold-dark">
								<Sparkles className="size-4" aria-hidden="true" />
								คะแนน 2 เท่า
							</span>
						)}
					</p>
					<h2 className="mt-2 text-2xl/snug font-extrabold">{gameState.questionText}</h2>
				</motion.section>
			</div>
		</motion.div>
	);
}
