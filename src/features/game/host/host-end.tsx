import confetti from 'canvas-confetti';
import { ChevronDown, Trophy } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useEffect } from 'react';
import { Link } from 'react-router-dom';

import { Button } from '@/components/button';
import { FoodAvatar } from '@/components/food-avatar';
import { useHostGameContext } from '@/features/game/host/host-game-context';
import { cn, getThemeColor } from '@/lib/utilities';

import type { LeaderboardEntry } from '@/features/game/hooks/use-game-web-socket';

interface PodiumEntry {
	players: LeaderboardEntry[];
	rank: number;
}

// Group players by score and assign ranks (handles ties)
function getPodiumEntries(leaderboard: LeaderboardEntry[]): Map<number, PodiumEntry> {
	const podiumMap = new Map<number, PodiumEntry>();
	if (leaderboard.length === 0) return podiumMap;

	let currentRank = 1;
	let index = 0;

	while (index < leaderboard.length && currentRank <= 3) {
		const currentScore = leaderboard[index].score;
		const playersWithSameScore: LeaderboardEntry[] = [];

		// Collect all players with the same score
		while (index < leaderboard.length && leaderboard[index].score === currentScore) {
			playersWithSameScore.push(leaderboard[index]);
			index++;
		}

		podiumMap.set(currentRank, { players: playersWithSameScore, rank: currentRank });

		// Skip ranks equal to number of tied players (e.g., if 2 players tie for 1st, next is 3rd)
		currentRank += playersWithSameScore.length;
	}

	return podiumMap;
}

interface RankedEntry {
	player: LeaderboardEntry;
	rank: number;
}

// Everyone below the podium, with tied scores sharing a rank (1, 2, 2, 4 ...)
function getRestEntries(leaderboard: LeaderboardEntry[], podium: Map<number, PodiumEntry>): RankedEntry[] {
	const onPodium = new Set([...podium.values()].flatMap((entry) => entry.players.map((player) => player.id)));
	const rest: RankedEntry[] = [];
	let rank = 1;
	for (const [index, player] of leaderboard.entries()) {
		if (index > 0 && player.score !== leaderboard[index - 1].score) rank = index + 1;
		if (!onPodium.has(player.id)) rest.push({ player, rank });
	}
	return rest;
}

function RankList({ entries, total }: { entries: RankedEntry[]; total: number }) {
	return (
		<motion.section
			initial={{ opacity: 0 }}
			animate={{ opacity: 1 }}
			transition={{ delay: 3 }}
			aria-label="อันดับอื่น"
			className="rounded-t-[32px] bg-white px-[3vw] pt-4 pb-10 text-ink"
		>
			{/* Centred so the sound buttons in the bottom-left corner never cover the title */}
			<div className="grid h-10 grid-cols-[1fr_auto_1fr] items-center gap-4">
				<h2 className="col-start-2 flex items-center gap-2 text-2xl font-extrabold">
					<ChevronDown className="size-[1.2em] text-ink-2" aria-hidden="true" />
					อันดับอื่น
				</h2>
				<p className="text-right font-bold text-ink-2">ทั้งหมด {total.toLocaleString('th-TH')} คน</p>
			</div>
			<ol className="mt-4 grid grid-cols-[repeat(auto-fill,minmax(19rem,1fr))] gap-2">
				{entries.map(({ player, rank }) => (
					<li key={player.id} className="flex items-center gap-3 rounded-2xl bg-surface-2 px-3 py-2">
						<span className={cn('w-10 shrink-0 text-right', 'font-numeric text-lg font-extrabold text-ink-2')}>{rank}</span>
						<FoodAvatar avatar={player.avatar} size={36} />
						<span className="min-w-0 grow truncate font-bold whitespace-nowrap">{player.name}</span>
						<span className="shrink-0 font-numeric font-bold">{player.score.toLocaleString('th-TH')}</span>
					</li>
				))}
			</ol>
		</motion.section>
	);
}

const PODIUM_CONFIG = {
	1: { height: 'h-[34vh]', color: 'bg-[#ffe08a] text-gold-dark', avatar: 110, delay: 2 },
	2: { height: 'h-[25vh]', color: 'bg-white text-ink-2', avatar: 88, delay: 1 },
	3: { height: 'h-[18vh]', color: 'bg-[#ffd9bf] text-orange-dark', avatar: 80, delay: 0 },
} as const;

function PodiumPlace({ entry, position }: { entry: PodiumEntry | undefined; position: 1 | 2 | 3 }) {
	const { height, color, avatar, delay } = PODIUM_CONFIG[position];
	const isFirstPlace = position === 1;

	return (
		<div
			className="
				flex w-[clamp(12rem,24vw,22rem)] flex-col items-center text-center
			"
		>
			{entry ? (
				<motion.div
					className="flex w-full flex-col items-center"
					initial={{ opacity: 0, scale: 0.8 }}
					animate={{ opacity: 1, scale: 1 }}
					transition={{ type: 'spring', stiffness: 80, damping: 12, delay }}
				>
					{isFirstPlace && (
						<motion.div
							initial={{ scale: 0, rotate: -30 }}
							animate={{ scale: 1, rotate: 0 }}
							transition={{ type: 'spring', stiffness: 200, damping: 12, delay: delay + 0.4 }}
						>
							<Trophy className="size-[clamp(3rem,8vh,5rem)] text-[#ffe08a] drop-shadow-md" aria-hidden="true" />
						</motion.div>
					)}
					<div className="mb-1 flex w-full flex-col items-center gap-1">
						{entry.players.map((player, index) => (
							<motion.div
								key={player.id}
								className="flex w-full flex-col items-center"
								initial={isFirstPlace ? { opacity: 0, scale: 0.6, y: 20 } : { opacity: 0, x: -20 }}
								animate={{ opacity: 1, scale: 1, x: 0, y: 0 }}
								transition={{ delay: delay + 0.3 + index * 0.15, type: 'spring', stiffness: isFirstPlace ? 140 : 80, damping: 12 }}
							>
								<FoodAvatar avatar={player.avatar} size={entry.players.length > 1 ? Math.round(avatar * 0.6) : avatar} />
								<p
									className={cn(
										'w-full truncate leading-tight font-extrabold whitespace-nowrap',
										isFirstPlace ? 'text-[clamp(1.5rem,2.6vw,2.8rem)]' : 'text-[clamp(1.2rem,2vw,2.2rem)]',
									)}
								>
									{player.name}
								</p>
							</motion.div>
						))}
					</div>
					<motion.p
						className="
							font-numeric text-[clamp(1rem,1.6vw,1.8rem)] font-bold text-white/90
						"
						initial={{ opacity: 0 }}
						animate={{ opacity: 1 }}
						transition={{ delay: delay + 0.3 }}
					>
						{entry.players[0].score.toLocaleString('th-TH')}
					</motion.p>
					<motion.div
						className={cn(height, color, 'mt-2 flex w-full justify-center rounded-t-[28px] pt-[2vh]')}
						initial={{ scaleY: 0 }}
						animate={{ scaleY: 1 }}
						transition={{ type: 'spring', stiffness: 100, damping: 15, delay: delay - 0.1 }}
						style={{ originY: 1 }}
					>
						<motion.span
							initial={{ opacity: 0, scale: 0 }}
							animate={{ opacity: 1, scale: 1 }}
							transition={{ delay: delay + 0.2, type: 'spring' }}
							className="
								font-numeric text-[clamp(3.5rem,10vh,7rem)] leading-none font-extrabold
							"
						>
							{position}
						</motion.span>
					</motion.div>
				</motion.div>
			) : (
				<div className={cn(height, 'w-full opacity-0')} />
			)}
		</div>
	);
}

export function HostEnd() {
	const { gameState } = useHostGameContext();
	const { leaderboard, endRevealed: revealed } = gameState;
	const podiumEntries = getPodiumEntries(leaderboard);

	// Get entries for each position (may be undefined if not enough players or skipped due to ties)
	const firstPlace = podiumEntries.get(1);
	const secondPlace = podiumEntries.get(2);
	const thirdPlace = podiumEntries.get(3);
	const restEntries = getRestEntries(leaderboard, podiumEntries);

	// Fire confetti when revealed
	useEffect(() => {
		if (!revealed || !firstPlace) return;

		// One confetti burst after the podium has risen (no endless confetti)
		const timeout = setTimeout(() => {
			const colors = ['#ffffff', '#ffe08a', getThemeColor('--color-gold'), getThemeColor('--color-green')];
			const count = 220;
			const defaults = { origin: { y: 0.6 }, colors };

			const fire = (particleRatio: number, options: confetti.Options) => {
				void confetti({
					...defaults,
					...options,
					particleCount: Math.floor(count * particleRatio),
				});
			};

			fire(0.25, {
				spread: 26,
				startVelocity: 55,
			});
			fire(0.2, {
				spread: 60,
			});
			fire(0.35, {
				spread: 100,
				decay: 0.91,
				scalar: 0.8,
			});
			fire(0.1, {
				spread: 120,
				startVelocity: 25,
				decay: 0.92,
				scalar: 1.2,
			});
			fire(0.1, {
				spread: 120,
				startVelocity: 45,
			});
		}, 800);

		return () => globalThis.clearTimeout(timeout);
	}, [revealed, firstPlace]);

	return (
		<div className="relative size-full overflow-y-auto text-white bg-pattern">
			<AnimatePresence mode="wait">
				{revealed ? (
					<motion.div
						key="podium"
						initial={{ opacity: 0, y: 10 }}
						animate={{ opacity: 1, y: 0 }}
						transition={{ duration: 0.5, ease: 'easeOut' }}
					>
						{/* The podium fills the screen; the top of the list peeks out below to show there is more */}
						<div
							className={cn(
								'relative flex flex-col items-center px-[3vw] pt-[3vh]',
								restEntries.length > 0 ? 'h-[calc(100dvh-3.5rem)]' : 'h-dvh',
							)}
						>
							<motion.h1
								initial={{ opacity: 0, y: -10 }}
								animate={{ opacity: 1, y: 0 }}
								className="text-[clamp(2rem,3.6vw,4.4rem)] font-extrabold"
							>
								ผู้ชนะ
							</motion.h1>

							{/* Podium: 2nd | 1st | 3rd */}
							<div className="mt-auto flex items-end justify-center gap-[1.6vw]">
								<PodiumPlace entry={secondPlace} position={2} />
								<PodiumPlace entry={firstPlace} position={1} />
								<PodiumPlace entry={thirdPlace} position={3} />
							</div>

							<motion.div
								initial={{ opacity: 0 }}
								animate={{ opacity: 1 }}
								transition={{ delay: 3 }}
								className="absolute top-[3vh] right-[2.5vw] flex gap-3"
							>
								<Button asChild variant="white" size="lg">
									<Link to="/results" viewTransition>
										ดูผลรอบนี้
									</Link>
								</Button>
								<Button onClick={() => (globalThis.location.href = '/host')} variant="dark" size="lg">
									กลับหน้าผู้จัด
								</Button>
							</motion.div>
						</div>
						{restEntries.length > 0 && <RankList entries={restEntries} total={leaderboard.length} />}
					</motion.div>
				) : (
					<motion.div
						key="intro"
						initial={{ opacity: 0, scale: 0.9 }}
						animate={{ opacity: 1, scale: 1 }}
						exit={{ opacity: 0, scale: 1.05 }}
						transition={{ duration: 0.5, ease: 'easeOut' }}
						className="flex h-full flex-col items-center justify-center gap-6"
					>
						<img src="/images/mascot.png" alt="" className="size-[clamp(10rem,28vh,16rem)] drop-shadow-xl" />
						<h1 className="text-center text-[clamp(2.4rem,4.5vw,5.5rem)] font-extrabold">และผู้ชนะคือ</h1>
						<p
							className="
								flex items-center gap-2 rounded-full bg-white/20 px-6 py-2
								text-[clamp(1.1rem,1.8vw,2rem)] font-bold
							"
						>
							<Trophy className="size-[1.2em]" aria-hidden="true" />
							กำลังรวมคะแนน
						</p>
					</motion.div>
				)}
			</AnimatePresence>
		</div>
	);
}
