import { motion } from 'motion/react';
import { useEffect, useRef } from 'react';

import { usePlayerGameContext } from '@/features/game/player/player-game-context';
import { optionLetters, shapeColors } from '@/features/game/shared/shapes';
import { useSound } from '@/hooks/sound/use-sound';
import { useCountdown } from '@/hooks/use-countdown';
import { cn } from '@/lib/utilities';

const pop = { type: 'spring', stiffness: 320, damping: 16 } as const;

/** After tapping: blue screen, the mascot waits, the picked answer is shown. */
function AnswerSent({ index, text }: { index: number; text: string }) {
	return (
		<motion.div
			initial={{ opacity: 0 }}
			animate={{ opacity: 1 }}
			exit={{ opacity: 0 }}
			className="flex grow flex-col items-center justify-center gap-1 text-center"
		>
			<motion.img
				src="/images/mascot.png"
				alt=""
				initial={{ scale: 0, rotate: -15 }}
				animate={{ scale: 1, rotate: 0 }}
				transition={pop}
				className="size-36 drop-shadow-lg"
			/>
			<motion.h2
				initial={{ y: 14, opacity: 0 }}
				animate={{ y: 0, opacity: 1 }}
				transition={{ ...pop, delay: 0.1 }}
				className="mt-2 text-4xl font-extrabold"
			>
				ส่งแล้ว
			</motion.h2>
			<p className="text-lg text-white/85">รอเฉลยที่จอใหญ่</p>
			<motion.div
				initial={{ y: 20, opacity: 0 }}
				animate={{ y: 0, opacity: 1 }}
				transition={{ ...pop, delay: 0.25 }}
				className={cn(
					`
						mt-6 flex min-h-16 w-full raised items-center gap-3 rounded-[20px] px-4
						py-3 text-left font-bold
					`,
					shapeColors[index],
				)}
			>
				<span className="w-8 shrink-0 text-center text-3xl">{optionLetters[index]}</span>
				<span className="text-lg/snug">{text}</span>
			</motion.div>
			<p className="mt-3 text-sm text-white/85">คุณเลือกข้อนี้</p>
		</motion.div>
	);
}

/** Answer screen: short question and round timer on top, then four raised tiles filling the phone. */
export function PlayerAnswer() {
	const { onAnswer, submittedAnswer, gameState } = usePlayerGameContext();
	const { options, questionText, answerEndsAt, timeLimitMs } = gameState;
	const msLeft = useCountdown(answerEndsAt);
	const isTimeUp = answerEndsAt > 0 && msLeft <= 0;
	const canAnswer = submittedAnswer === undefined && !isTimeUp;
	const { playSound } = useSound();
	const lastTick = useRef<number | undefined>(undefined);

	// Tick for the last five seconds while the player still has to answer
	const secondsLeft = Math.ceil(msLeft / 1000);
	useEffect(() => {
		if (submittedAnswer !== undefined || answerEndsAt === 0) return;
		if (secondsLeft === lastTick.current) return;
		lastTick.current = secondsLeft;
		if (secondsLeft === 0) playSound('timeUp');
		else if (secondsLeft <= 3) playSound('tickUrgent');
		else if (secondsLeft <= 5) playSound('tick');
	}, [secondsLeft, submittedAnswer, answerEndsAt, playSound]);

	if (submittedAnswer !== undefined) return <AnswerSent index={submittedAnswer} text={options[submittedAnswer] ?? ''} />;

	const progress = timeLimitMs > 0 ? Math.min(1, msLeft / timeLimitMs) : 0;
	const timerTone = secondsLeft <= 5 ? 'bg-red' : secondsLeft <= 10 ? 'bg-gold' : 'bg-green';

	return (
		<motion.div
			initial={{ opacity: 0 }}
			animate={{ opacity: 1 }}
			exit={{ opacity: 0 }}
			transition={{ duration: 0.15 }}
			className="flex grow flex-col gap-3"
		>
			<div className="flex items-center gap-3">
				<p className="line-clamp-3 grow text-base/snug font-bold">{questionText}</p>
				<div
					role="timer"
					aria-label={`เหลือเวลา ${secondsLeft} วินาที`}
					className={cn(
						`
							flex size-14 shrink-0 items-center justify-center rounded-full
							font-numeric text-2xl font-extrabold text-white tabular-nums
							transition-colors
						`,
						timerTone,
					)}
				>
					{secondsLeft}
				</div>
			</div>
			<div className="h-2.5 overflow-hidden rounded-full bg-surface-2">
				<div
					className={cn('h-full rounded-full transition-[width] duration-100 ease-linear', timerTone)}
					style={{ width: `${progress * 100}%` }}
				/>
			</div>

			<div className="flex min-h-[58dvh] grow flex-col gap-3.5 pb-1.5" role="group" aria-label="ตัวเลือกคำตอบ">
				{options.map((option, index) => (
					<motion.button
						key={index}
						type="button"
						onClick={() => canAnswer && onAnswer(index)}
						disabled={!canAnswer}
						initial={{ opacity: 0, scale: 0.9, y: 14 }}
						animate={{ opacity: isTimeUp ? 0.4 : 1, scale: 1, y: 0 }}
						transition={{ type: 'spring', stiffness: 380, damping: 24, delay: index * 0.06 }}
						className={cn(
							`
								flex min-h-16 w-full grow raised items-center gap-3 rounded-[20px] px-4
								py-3 text-left text-white
								focus-visible:ring-4 focus-visible:ring-ink/30
								focus-visible:outline-none
							`,
							shapeColors[index],
						)}
					>
						<span className="w-8 shrink-0 text-center text-3xl font-bold" aria-hidden="true">
							{optionLetters[index]}
						</span>
						<span className="text-lg/snug font-bold">{option}</span>
					</motion.button>
				))}
			</div>

			{isTimeUp && <p className="text-center text-lg font-bold text-red-dark">หมดเวลา</p>}
		</motion.div>
	);
}
