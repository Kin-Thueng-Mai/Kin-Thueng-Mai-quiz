import { ArrowRight, Check, CircleCheck, Lightbulb } from 'lucide-react';
import { motion } from 'motion/react';

import { Button } from '@/components/button';
import { useAutoAdvance } from '@/features/game/hooks/use-auto-advance';
import { useHostGameContext } from '@/features/game/host/host-game-context';
import { optionLetters, shapeColors, shapeFills } from '@/features/game/shared/shapes';
import { cn } from '@/lib/utilities';

/** Answer reveal on one screen: a bar per option (right one lit), the tiles, then "did you know". */
export function HostReveal() {
	const { gameState, isAdvancing, onNextState: onNext } = useHostGameContext();
	const { questionText, options, correctAnswerIndex, answerCounts, explanation } = gameState;
	const secondsLeft = useAutoAdvance(onNext, isAdvancing);
	const maxCount = Math.max(1, ...answerCounts);
	const totalAnswers = answerCounts.reduce((a, b) => a + b, 0);
	const correctCount = correctAnswerIndex === undefined ? 0 : (answerCounts[correctAnswerIndex] ?? 0);

	return (
		<div className="flex h-full min-h-0 flex-col gap-[1.8vh] px-[2.6vw] py-[2.6vh]">
			<div className="flex shrink-0 items-center gap-6">
				<h2
					className="
						line-clamp-2 min-w-0 grow text-[clamp(1.5rem,2.6vw,3.2rem)] leading-tight
						font-extrabold
					"
				>
					{questionText}
				</h2>
				<Button
					data-host-next-button
					onClick={onNext}
					disabled={isAdvancing}
					variant="accent"
					size="xl"
					className="
						h-[clamp(3.5rem,8vh,6rem)] shrink-0 px-10
						text-[clamp(1.2rem,1.8vw,2.2rem)]
					"
				>
					ดูอันดับ
					{secondsLeft !== undefined && <span className="font-numeric tabular-nums opacity-70">({secondsLeft})</span>}
					<ArrowRight className="size-[1.2em]" />
				</Button>
			</div>

			{/* Bars */}
			<div
				className="
					relative flex min-h-0 grow items-end justify-center gap-[4vw] px-[4vw]
				"
			>
				<p
					className="
						absolute top-0 left-0 text-[clamp(1rem,1.6vw,1.8rem)] font-bold text-ink-2
					"
				>
					ตอบถูก{' '}
					<span className="font-numeric text-[1.4em] font-extrabold text-green-dark">
						{correctCount}/{totalAnswers}
					</span>{' '}
					คน
				</p>
				{options.map((_, index) => {
					const isCorrect = index === correctAnswerIndex;
					const count = answerCounts[index] ?? 0;
					return (
						<div
							key={index}
							className={cn(
								`
									flex h-full w-[clamp(4.5rem,9vw,9rem)] flex-col items-center
									justify-end gap-1
								`,
								!isCorrect && 'opacity-40',
							)}
						>
							{isCorrect && <CircleCheck className="size-[clamp(1.8rem,4vh,3rem)] text-green-dark" aria-label="คำตอบที่ถูก" />}
							<span
								className="
									font-numeric text-[clamp(1.6rem,4vh,3rem)] leading-none font-extrabold
									tabular-nums
								"
							>
								{count}
							</span>
							<motion.div
								className={cn('w-full rounded-t-2xl', shapeFills[index])}
								initial={{ height: 0 }}
								animate={{ height: `${Math.max(4, (count / maxCount) * 78)}%` }}
								transition={{ type: 'spring', stiffness: 120, damping: 18, delay: 0.15 + index * 0.08 }}
							/>
						</div>
					);
				})}
			</div>

			{/* Tiles: 2 x 2, or one row of 2 */}
			<div
				className={cn(
					'grid shrink-0 grid-cols-2 gap-x-[1.2vw] gap-y-[1.4vh]',
					options.length <= 2 ? 'h-[11vh] grid-rows-1' : 'h-[20vh] grid-rows-2',
				)}
			>
				{options.map((option, index) => {
					const isCorrect = index === correctAnswerIndex;
					return (
						<motion.div
							key={index}
							initial={{ opacity: 0 }}
							animate={{ opacity: isCorrect ? 1 : 0.4, scale: isCorrect ? 1.02 : 1 }}
							transition={{ duration: 0.3, delay: 0.5 }}
							className={cn(
								`
									flex min-h-0 items-center gap-[1.2vw] rounded-[22px] px-[1.6vw]
									text-white
								`,
								shapeColors[index],
								isCorrect &&
									`
										raised outline-[5px] outline-offset-[3px] outline-green-dark
										outline-solid
									`,
							)}
						>
							<span
								className="
									flex w-[1.2em] shrink-0 justify-center text-[clamp(1.4rem,3vh,2.6rem)]
									font-bold
								"
							>
								{isCorrect ? <Check className="size-[1.1em]" strokeWidth={3} aria-hidden="true" /> : optionLetters[index]}
							</span>
							<span
								className="
									line-clamp-2 text-[clamp(1.1rem,1.8vw,2.2rem)] leading-tight font-bold
								"
							>
								{option}
							</span>
						</motion.div>
					);
				})}
			</div>

			{explanation && (
				<motion.div
					initial={{ opacity: 0, y: 10 }}
					animate={{ opacity: 1, y: 0 }}
					transition={{ delay: 0.7 }}
					className="
						flex shrink-0 items-center gap-[1.2vw] rounded-[22px] bg-[#fff4d6]
						px-[1.8vw] py-[1.4vh]
					"
				>
					<Lightbulb className="size-[clamp(1.8rem,3.5vh,3rem)] shrink-0 text-gold-dark" aria-hidden="true" />
					<p className="line-clamp-2 text-[clamp(1.05rem,1.7vw,2.1rem)] leading-snug">
						<span className="font-bold text-gold-dark">รู้ไหม </span>
						{explanation}
					</p>
				</motion.div>
			)}
		</div>
	);
}
