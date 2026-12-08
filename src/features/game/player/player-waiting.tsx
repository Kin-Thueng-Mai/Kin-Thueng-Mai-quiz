import confetti from 'canvas-confetti';
import { CircleCheck, CircleX, Flame, Lightbulb, Medal, Sparkles, TrendingDown, TrendingUp, Trophy, Users, Zap } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';

import { AnimatedNumber } from '@/components/animated-number';
import { Button } from '@/components/button';
import { FoodAvatar } from '@/components/food-avatar';
import { EvaluationPrompt } from '@/features/evaluation/evaluation-prompt';
import { usePlayerGameContext } from '@/features/game/player/player-game-context';
import { optionLetters, optionTextColors } from '@/features/game/shared/shapes';
import { useCountdown } from '@/hooks/use-countdown';
import { cn, getThemeColor } from '@/lib/utilities';

const pop = { type: 'spring', stiffness: 320, damping: 16 } as const;
const number = (value: number) => value.toLocaleString('th-TH');

function Center({ children, className }: { children: React.ReactNode; className?: string }) {
	return <div className={cn('flex grow flex-col items-center justify-center gap-1.5 py-2 text-center', className)}>{children}</div>;
}

function Title({ children, delay = 0.1 }: { children: React.ReactNode; delay?: number }) {
	return (
		<motion.h2
			initial={{ y: 14, opacity: 0 }}
			animate={{ y: 0, opacity: 1 }}
			transition={{ ...pop, delay }}
			className="text-4xl/tight font-extrabold"
		>
			{children}
		</motion.h2>
	);
}

function Note({ children, delay = 0.2, className }: { children: React.ReactNode; delay?: number; className?: string }) {
	return (
		<motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay }} className={cn('text-lg text-white/85', className)}>
			{children}
		</motion.p>
	);
}

function Pop({ children, delay = 0, from = 0 }: { children: React.ReactNode; delay?: number; from?: number }) {
	return (
		<motion.div
			initial={{ scale: from, rotate: from === 0 ? -30 : 0, opacity: 0 }}
			animate={{ scale: 1, rotate: 0, opacity: 1 }}
			transition={{ ...pop, delay }}
		>
			{children}
		</motion.div>
	);
}

function Chip({ children, className, delay = 0.3 }: { children: React.ReactNode; className?: string; delay?: number }) {
	return (
		<motion.span
			initial={{ scale: 0.6, opacity: 0 }}
			animate={{ scale: 1, opacity: 1 }}
			transition={{ ...pop, delay }}
			className={cn(
				`
					mt-2 inline-flex items-center gap-1.5 rounded-full bg-white/20 px-3.5
					py-1.5 text-base font-bold
				`,
				className,
			)}
		>
			{children}
		</motion.span>
	);
}

function WhiteCard({ children, delay = 0.35, className }: { children: React.ReactNode; delay?: number; className?: string }) {
	return (
		<motion.div
			initial={{ y: 20, opacity: 0 }}
			animate={{ y: 0, opacity: 1 }}
			transition={{ ...pop, delay }}
			className={cn(
				`
					w-full raised rounded-3xl bg-white p-4 text-left text-ink
					[--raised-edge:rgb(0_0_0/0.12)]
				`,
				className,
			)}
		>
			{children}
		</motion.div>
	);
}

function DidYouKnow({ text, delay }: { text: string; delay: number }) {
	return (
		<WhiteCard delay={delay} className="flex items-start gap-3">
			<Lightbulb className="mt-0.5 size-6 shrink-0 text-gold-dark" aria-hidden="true" />
			<p className="text-base/relaxed">
				<b className="text-gold-dark">รู้ไหม </b>
				{text}
			</p>
		</WhiteCard>
	);
}

function burst(big: boolean) {
	const colors = ['#ffffff', getThemeColor('--color-gold'), '#ffe08a', getThemeColor('--color-orange')];
	void confetti({ particleCount: big ? 160 : 70, spread: big ? 110 : 70, startVelocity: big ? 50 : 38, origin: { y: 0.45 }, colors });
}

/** 3 2 1 before the first question, one pop per second. */
function GetReady({ countdownMs, total }: { countdownMs: number; total: number }) {
	const [endsAt] = useState(() => Date.now() + countdownMs);
	// Same numbers as the big screen: the last second is the jump to question 1
	const seconds = Math.max(1, Math.ceil(useCountdown(endsAt) / 1000) - 1);
	return (
		<Center>
			<Chip delay={0}>ข้อ 1 จาก {total}</Chip>
			<div
				className="
					relative my-6 flex size-44 raised items-center justify-center rounded-full
					bg-white text-orange [--raised-edge:rgb(0_0_0/0.18)]
				"
			>
				<AnimatePresence mode="popLayout">
					<motion.span
						key={seconds}
						initial={{ scale: 2, opacity: 0 }}
						animate={{ scale: 1, opacity: 1 }}
						exit={{ scale: 0.4, opacity: 0 }}
						transition={pop}
						className="
							font-numeric text-[7rem] leading-none font-extrabold tabular-nums
						"
					>
						{seconds}
					</motion.span>
				</AnimatePresence>
			</div>
			<Title>เตรียมตัว</Title>
			<Note>ดูคำถามที่จอใหญ่หรือในมือถือก็ได้</Note>
		</Center>
	);
}

export function PlayerWaiting() {
	const { gameState, answerResult, score, playerId, nickname, avatar, streak, correctCount } = usePlayerGameContext();
	const { phase, leaderboard, modifiers, correctAnswerIndex, options, explanation, playerCount, totalQuestions } = gameState;
	const myIndex = leaderboard.findIndex((p) => p.id === playerId);
	const myEntry = myIndex === -1 ? undefined : leaderboard[myIndex];
	const myRank = myEntry?.rank ?? 0;
	const ahead = myIndex > 0 ? leaderboard[myIndex - 1] : undefined;
	const isOnPodium = myRank >= 1 && myRank <= 3;

	useEffect(() => {
		if (phase === 'REVEAL' && answerResult?.isCorrect) burst(false);
		if (phase === 'END:REVEALED' && isOnPodium) burst(true);
	}, [phase, answerResult, isOnPodium]);

	switch (phase) {
		case 'LOBBY': {
			return (
				<Center>
					<Pop>
						<FoodAvatar avatar={avatar} size={150} className="drop-shadow-xl" />
					</Pop>
					<Note delay={0.15} className="mt-1 text-base">
						เข้าห้องแล้ว
					</Note>
					<Title delay={0.2}>
						<span className="block max-w-[88vw] truncate whitespace-nowrap">{nickname}</span>
					</Title>
					{playerCount > 0 && (
						<Chip>
							<Users className="size-4" aria-hidden="true" />
							ในห้อง <span className="font-numeric">{number(playerCount)}</span> คน
						</Chip>
					)}
					<motion.ul
						initial={{ opacity: 0, y: 10 }}
						animate={{ opacity: 1, y: 0 }}
						transition={{ delay: 0.45 }}
						className="mt-7 flex flex-col items-start gap-2.5 text-base font-semibold"
					>
						<li className="flex items-center gap-2.5">
							<Zap className="size-6" aria-hidden="true" />
							ตอบเร็ว ได้คะแนนมาก
						</li>
						<li className="flex items-center gap-2.5">
							<Flame className="size-6" aria-hidden="true" />
							ถูกติดกัน มีป้ายโชว์
						</li>
						<li className="flex items-center gap-2.5">
							<Sparkles className="size-6" aria-hidden="true" />
							ข้อสีทอง คะแนน 2 เท่า
						</li>
					</motion.ul>
					<p className="mt-auto pt-6 text-base font-bold">รอผู้จัดเริ่มเกม</p>
				</Center>
			);
		}
		case 'GET_READY': {
			return <GetReady countdownMs={gameState.getReadyCountdownMs} total={totalQuestions} />;
		}
		case 'QUESTION_MODIFIER': {
			const isDouble = modifiers.includes('doublePoints');
			return (
				<Center>
					<Pop>
						<Sparkles className="size-20 text-[#ffe08a]" aria-hidden="true" />
					</Pop>
					{isDouble && (
						<motion.p
							initial={{ scale: 2.4, opacity: 0 }}
							animate={{ scale: 1, opacity: 1 }}
							transition={{ ...pop, delay: 0.1 }}
							className="font-numeric text-8xl font-extrabold"
						>
							2×
						</motion.p>
					)}
					<Title delay={0.25}>{isDouble ? 'ข้อนี้คะแนน 2 เท่า' : 'รอบพิเศษ'}</Title>
				</Center>
			);
		}
		case 'REVEAL': {
			const correctText = correctAnswerIndex === undefined ? undefined : options[correctAnswerIndex];
			if (answerResult?.isCorrect) {
				return (
					<div className="flex grow flex-col gap-3">
						<Center className="gap-1">
							<Pop>
								<CircleCheck className="size-24 drop-shadow-md" strokeWidth={2.2} aria-hidden="true" />
							</Pop>
							<Title>ถูกต้อง</Title>
							<motion.p
								initial={{ scale: 0.5, opacity: 0 }}
								animate={{ scale: 1, opacity: 1 }}
								transition={{ ...pop, delay: 0.2 }}
								className="
									rounded-2xl bg-black/15 px-5 py-1 font-numeric text-4xl font-extrabold
								"
							>
								+{number(answerResult.score)}
							</motion.p>
							{streak >= 2 && (
								<Chip className="bg-[#ffe08a] text-ink" delay={0.4}>
									<Flame className="size-4" aria-hidden="true" />
									ถูก {streak} ข้อติด
								</Chip>
							)}
						</Center>
						{explanation && <DidYouKnow text={explanation} delay={0.5} />}
					</div>
				);
			}
			return (
				<div className="flex grow flex-col gap-3">
					<Center className="gap-1">
						<Pop>
							<CircleX className="size-24 drop-shadow-md" strokeWidth={2.2} aria-hidden="true" />
						</Pop>
						<Title>{answerResult ? 'ยังไม่ถูก' : 'หมดเวลา'}</Title>
						<Note>ข้อหน้าเอาใหม่</Note>
					</Center>
					{correctAnswerIndex !== undefined && correctText && (
						<WhiteCard delay={0.3} className="flex items-center gap-3">
							<span className={cn('w-8 shrink-0 text-center text-3xl font-extrabold', optionTextColors[correctAnswerIndex])}>
								{optionLetters[correctAnswerIndex]}
							</span>
							<div className="min-w-0">
								<p className="text-sm font-bold text-ink-2">คำตอบที่ถูก</p>
								<p className="text-lg/snug font-bold">{correctText}</p>
							</div>
						</WhiteCard>
					)}
					{explanation && <DidYouKnow text={explanation} delay={0.45} />}
				</div>
			);
		}
		case 'LEADERBOARD': {
			const moved = myEntry?.lastRank === undefined ? 0 : myEntry.lastRank - myRank;
			const gap = ahead && myEntry ? ahead.score - myEntry.score : 0;
			return (
				<Center className="gap-0.5">
					<Note delay={0} className="text-lg">
						อันดับของคุณ
					</Note>
					<motion.p
						initial={{ scale: 3, opacity: 0 }}
						animate={{ scale: 1, opacity: 1 }}
						transition={pop}
						className="font-numeric text-[8rem] leading-none font-extrabold"
					>
						{myRank || '-'}
					</motion.p>
					<Note delay={0.15}>จาก {number(leaderboard.length)} คน</Note>
					{moved !== 0 && (
						<Chip className={cn('bg-white', moved > 0 ? 'text-green-dark' : 'text-red')}>
							{moved > 0 ? <TrendingUp className="size-5" aria-hidden="true" /> : <TrendingDown className="size-5" aria-hidden="true" />}
							{moved > 0 ? `ขึ้นมา ${moved} อันดับ` : `ลงไป ${-moved} อันดับ`}
						</Chip>
					)}
					<WhiteCard delay={0.45} className="mt-6">
						{ahead && myEntry ? (
							<>
								<div className="flex justify-between text-base font-bold">
									<span>ตามอันดับ {ahead.rank}</span>
									<span className="font-numeric text-orange-dark">อีก {number(gap)} คะแนน</span>
								</div>
								<div className="mt-2.5 h-3 overflow-hidden rounded-full bg-surface-2">
									<motion.div
										className="h-full rounded-full bg-orange"
										initial={{ width: 0 }}
										animate={{ width: `${ahead.score > 0 ? Math.min(100, (myEntry.score / ahead.score) * 100) : 0}%` }}
										transition={{ duration: 0.8, delay: 0.6 }}
									/>
								</div>
							</>
						) : (
							<p className="text-center text-lg font-bold">{myRank === 1 ? 'นำอยู่ รักษาไว้ให้ได้' : 'ข้อหน้าเอาใหม่'}</p>
						)}
					</WhiteCard>
					<p className="mt-3 text-base font-semibold text-white/85">
						<AnimatedNumber value={score} /> คะแนน
					</p>
				</Center>
			);
		}
		case 'END:INTRO': {
			return (
				<Center>
					<motion.img
						src="/images/mascot.png"
						alt=""
						initial={{ scale: 0, rotate: -15 }}
						animate={{ scale: 1, rotate: 0 }}
						transition={pop}
						className="size-36 drop-shadow-lg"
					/>
					<Title>สรุปผล</Title>
					<Note>ดูผู้ชนะที่จอใหญ่</Note>
				</Center>
			);
		}
		case 'END:REVEALED': {
			return (
				<div className="flex grow flex-col pb-[max(env(safe-area-inset-bottom),8px)]">
					<Center className="gap-0.5">
						<Pop>
							{isOnPodium ? (
								<Medal className="size-20 drop-shadow-md" aria-hidden="true" />
							) : (
								<Trophy className="size-20 drop-shadow-md" aria-hidden="true" />
							)}
						</Pop>
						<Note delay={0.1} className="mt-1">
							อันดับสุดท้าย
						</Note>
						<motion.p
							initial={{ scale: 2.5, opacity: 0 }}
							animate={{ scale: 1, opacity: 1 }}
							transition={{ ...pop, delay: 0.15 }}
							className="font-numeric text-[7rem] leading-none font-extrabold"
						>
							{myRank || '-'}
						</motion.p>
						<Title delay={0.3}>
							<span className="text-2xl">{isOnPodium ? 'ติด 3 อันดับแรก' : 'ขอบคุณที่ร่วมเล่น'}</span>
						</Title>
						<div className="mt-6 flex w-full gap-3">
							<WhiteCard delay={0.45} className="flex-1 text-center">
								<p className="font-numeric text-3xl font-extrabold">
									{correctCount}/{totalQuestions}
								</p>
								<p className="text-sm text-ink-2">ตอบถูก</p>
							</WhiteCard>
							<WhiteCard delay={0.55} className="flex-1 text-center">
								<p className="font-numeric text-3xl font-extrabold">{number(score)}</p>
								<p className="text-sm text-ink-2">คะแนน</p>
							</WhiteCard>
						</div>
					</Center>
					<EvaluationPrompt />
					<motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.8 }}>
						<Button variant="white" size="xl" className="h-16 w-full text-xl" asChild>
							<Link to="/" viewTransition>
								กลับหน้าแรก
							</Link>
						</Button>
					</motion.div>
				</div>
			);
		}
		default: {
			return (
				<Center>
					<img src="/images/mascot.png" alt="" className="size-28" />
					<Note>ดูที่จอใหญ่</Note>
				</Center>
			);
		}
	}
}
