import { ArrowRight, ChevronDown, ChevronUp } from 'lucide-react';
import { AnimatePresence, LayoutGroup, motion } from 'motion/react';
import { useEffect, useMemo, useState } from 'react';

import { Button } from '@/components/button';
import { FoodAvatar } from '@/components/food-avatar';
import { useAutoAdvance } from '@/features/game/hooks/use-auto-advance';
import { useHostGameContext } from '@/features/game/host/host-game-context';
import { cn } from '@/lib/utilities';

import type { LeaderboardEntry } from '@/features/game/hooks/use-game-web-socket';

export function HostLeaderboard() {
	const { gameState, isAdvancing, onNextState: onNext } = useHostGameContext();
	const { leaderboard, isLastQuestion } = gameState;
	const secondsLeft = useAutoAdvance(onNext, isAdvancing);
	const top5 = leaderboard.slice(0, 5);
	const [animationPhase, setAnimationPhase] = useState<'intro' | 'reorder' | 'done'>('intro');

	// Check if any player has rank changes to animate
	const hasRankChanges = useMemo(() => top5.some((p) => p.previousRank !== undefined && p.previousRank !== p.rank), [top5]);

	// Sort by previous rank for initial display, then switch to current rank
	const sortedPlayers = useMemo(() => {
		if (animationPhase === 'intro' && hasRankChanges) {
			// Sort by previous rank, new entries go to end
			return [...top5].toSorted((a, b) => {
				const aPrevious = a.previousRank ?? 999;
				const bPrevious = b.previousRank ?? 999;
				return aPrevious - bPrevious;
			});
		}
		return top5;
	}, [top5, animationPhase, hasRankChanges]);

	// Phase timing: intro -> reorder -> done
	useEffect(() => {
		// Wait for intro animation to complete (5 items * 150ms delay + 300ms animation)
		const introDelay = setTimeout(() => {
			if (hasRankChanges) {
				setAnimationPhase('reorder');
			} else {
				setAnimationPhase('done');
			}
		}, 1200);

		return () => clearTimeout(introDelay);
	}, [hasRankChanges]);

	// Mark reorder animation as done
	useEffect(() => {
		if (animationPhase === 'reorder') {
			const reorderDelay = setTimeout(() => {
				setAnimationPhase('done');
			}, 800);
			return () => clearTimeout(reorderDelay);
		}
	}, [animationPhase]);

	const getRankChangeIndicator = (player: LeaderboardEntry) => {
		if (player.previousRank === undefined) {
			return (
				<motion.span
					initial={{ opacity: 0, scale: 0 }}
					animate={{ opacity: 1, scale: 1 }}
					className="
						rounded-full bg-green px-2.5 py-0.5 text-[0.6em] font-bold text-white
					"
				>
					ใหม่
				</motion.span>
			);
		}
		const diff = player.previousRank - player.rank;
		if (diff === 0) return;
		return (
			<motion.span
				initial={{ opacity: 0, y: diff > 0 ? 10 : -10 }}
				animate={{ opacity: 1, y: 0 }}
				className={cn('flex items-center text-[0.75em] font-bold', diff > 0 ? 'text-green-dark' : 'text-red')}
			>
				{diff > 0 ? <ChevronUp className="size-[1.4em]" aria-hidden="true" /> : <ChevronDown className="size-[1.4em]" aria-hidden="true" />}
				{Math.abs(diff)}
			</motion.span>
		);
	};

	return (
		<div
			className="
				flex size-full flex-col gap-[1.8vh] px-[9vw] py-[3.5vh] text-white
				bg-pattern
			"
		>
			<div className="flex shrink-0 items-center gap-6">
				<motion.h1
					initial={{ opacity: 0, y: -20 }}
					animate={{ opacity: 1, y: 0 }}
					className="grow text-[clamp(2rem,3.4vw,4rem)] font-extrabold"
				>
					5 อันดับแรก
				</motion.h1>
				<motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.8 }}>
					<Button
						data-host-next-button
						onClick={onNext}
						disabled={isAdvancing}
						variant="white"
						size="xl"
						className="
							h-[clamp(3.5rem,8vh,5.5rem)] px-10 text-[clamp(1.2rem,1.8vw,2.2rem)]
						"
					>
						{isLastQuestion ? 'ดูผลสุดท้าย' : 'ข้อถัดไป'}
						{secondsLeft !== undefined && <span className="font-numeric tabular-nums opacity-70">({secondsLeft})</span>}
						<ArrowRight className="size-[1.1em]" />
					</Button>
				</motion.div>
			</div>
			<LayoutGroup>
				<ul className="flex min-h-0 grow flex-col justify-center gap-[1.6vh]">
					<AnimatePresence mode="popLayout">
						{sortedPlayers.map((player, index) => {
							const isMovingUp = player.previousRank !== undefined && player.previousRank > player.rank;
							const isMovingDown = player.previousRank !== undefined && player.previousRank < player.rank;
							const isReordering = animationPhase === 'reorder';
							const isFirst = player.rank === 1;
							return (
								<motion.li
									key={player.id}
									layout
									className={cn(
										`
											flex raised items-center gap-[1.4vw] rounded-[24px] px-[2vw]
											py-[1.4vh] text-[clamp(1.4rem,2.4vw,3rem)] text-ink
										`,
										isFirst ? 'bg-[#ffe08a] [--raised-edge:var(--color-gold-dark)]' : 'bg-white [--raised-edge:rgb(0_0_0/0.14)]',
									)}
									initial={{ opacity: 0, x: -100 }}
									animate={{ opacity: 1, x: 0, scale: isReordering && (isMovingUp || isMovingDown) ? [1, 1.03, 1] : 1 }}
									exit={{ opacity: 0, x: 100 }}
									transition={{
										layout: { type: 'spring', stiffness: 300, damping: 30 },
										opacity: { duration: 0.3, delay: index * 0.15 },
										x: { duration: 0.3, delay: index * 0.15 },
										scale: { duration: 0.5 },
									}}
								>
									<span className="w-[1.5em] shrink-0 text-center font-numeric font-extrabold">{player.rank}</span>
									<FoodAvatar avatar={player.avatar} size={56} className="size-[1.9em]! [&>svg]:size-full" />
									<span className="min-w-0 grow truncate font-bold whitespace-nowrap">{player.name}</span>
									{animationPhase === 'done' && getRankChangeIndicator(player)}
									<span className="shrink-0 font-numeric font-extrabold tabular-nums">{player.score.toLocaleString('th-TH')}</span>
								</motion.li>
							);
						})}
					</AnimatePresence>
				</ul>
			</LayoutGroup>
		</div>
	);
}
