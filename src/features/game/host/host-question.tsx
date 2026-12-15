import { Sparkles } from 'lucide-react';
import { motion } from 'motion/react';
import { useEffect, useRef, useState } from 'react';

import { FoodAvatar } from '@/components/food-avatar';
import { useHostGameContext } from '@/features/game/host/host-game-context';
import { questionArt } from '@/features/game/shared/question-art';
import { optionLetters, shapeColors } from '@/features/game/shared/shapes';
import { getOptimizedImageUrl } from '@/lib/image-optimization';
import { cn } from '@/lib/utilities';

export function HostQuestion() {
	const { gameState, onPlaySound, onPlayCountdownTick } = useHostGameContext();
	const {
		phase,
		questionText,
		options,
		questionIndex,
		totalQuestions,
		timeLimitMs,
		readingDurationMs,
		answeredCount,
		players,
		activePlayers,
		isDoublePoints,
		backgroundImage,
	} = gameState;

	// Out of the phones still in play; dropped phones don't hold the room up.
	const totalPlayers = activePlayers ?? players.length;
	const isReading = phase === 'QUESTION:READING';
	const [msLeft, setMsLeft] = useState(timeLimitMs);
	const [readingProgress, setReadingProgress] = useState(1);
	const [imageError, setImageError] = useState(false);
	const [previousBackgroundImage, setPreviousBackgroundImage] = useState(backgroundImage);
	const [previousPhase, setPreviousPhase] = useState(phase);

	// Reset image error state when backgroundImage changes (adjusting state during render)
	if (backgroundImage !== previousBackgroundImage) {
		setPreviousBackgroundImage(backgroundImage);
		setImageError(false);
	}

	// Reset the countdown when answering opens (adjusting state during render)
	if (phase !== previousPhase) {
		setPreviousPhase(phase);
		if (phase === 'QUESTION:ANSWERING') setMsLeft(timeLimitMs);
	}

	// Use refs for callbacks to prevent effect restart on parent re-renders
	const onCountdownTickReference = useRef(onPlayCountdownTick);
	const onTimeUpReference = useRef(() => onPlaySound('timeUp'));

	useEffect(() => {
		onCountdownTickReference.current = onPlayCountdownTick;
		onTimeUpReference.current = () => onPlaySound('timeUp');
	});

	// Reading bar (local timer only)
	useEffect(() => {
		if (!isReading || readingDurationMs <= 0) return;
		const startedAt = Date.now();
		const timer = setInterval(() => {
			const remaining = Math.max(0, readingDurationMs - (Date.now() - startedAt));
			setReadingProgress(remaining / readingDurationMs);
			if (remaining <= 0) clearInterval(timer);
		}, 50);
		return () => clearInterval(timer);
	}, [isReading, readingDurationMs]);

	// Answer countdown with ticks for the last five seconds; the server alarm is the real deadline
	useEffect(() => {
		if (phase !== 'QUESTION:ANSWERING') return;
		const startedAt = Date.now();
		let lastTickedSecond = -1;
		const timer = setInterval(() => {
			const elapsedMs = Date.now() - startedAt;
			const remainingMs = Math.max(0, timeLimitMs - elapsedMs);
			const remaining = Math.ceil(remainingMs / 1000);
			setMsLeft(remainingMs);
			if (remaining !== lastTickedSecond && remaining <= 5 && remaining > 0) {
				onCountdownTickReference.current?.(remaining);
				lastTickedSecond = remaining;
			}
			if (elapsedMs >= timeLimitMs) {
				clearInterval(timer);
				onTimeUpReference.current?.();
			}
		}, 100);
		return () => clearInterval(timer);
	}, [phase, timeLimitMs]);

	const hasImage = !!backgroundImage && !imageError;
	// Two-option questions (why A or B) fill one row of wide tiles, so the picture gets the room.
	const isTwoOptions = options.length <= 2;
	const timerMs = isReading ? readingProgress * readingDurationMs : msLeft;
	const timerTotal = isReading ? readingDurationMs : timeLimitMs;
	const seconds = Math.ceil(timerMs / 1000);
	const tone = isReading ? 'orange' : seconds <= 5 ? 'red' : seconds <= 10 ? 'gold' : 'green';
	const toneBg = { orange: 'bg-orange', red: 'bg-red', gold: 'bg-gold', green: 'bg-green' }[tone];
	const toneEdge = {
		orange: '[--raised-edge:var(--color-orange-dark)]',
		red: '[--raised-edge:var(--color-red-dark)]',
		gold: '[--raised-edge:var(--color-gold-dark)]',
		green: '[--raised-edge:var(--color-green-dark)]',
	}[tone];

	return (
		<div className="flex h-full min-h-0 flex-col gap-[2vh] px-[2.6vw] py-[2.6vh]">
			{/* Question */}
			<section
				className="
					relative shrink-0 raised overflow-hidden rounded-[28px] bg-white px-[2.5vw]
					py-[2vh] text-center [--raised-edge:rgb(0_0_0/0.07)]
				"
			>
				<p
					className="
						flex items-center justify-center gap-4 text-[clamp(1rem,1.5vw,1.8rem)]
						font-bold text-ink-2
					"
				>
					ข้อที่ {questionIndex + 1} จาก {totalQuestions}
					{isDoublePoints && (
						<span
							className="
								flex items-center gap-1.5 rounded-full bg-gold px-4 py-0.5 text-white
							"
						>
							<Sparkles className="size-[1.1em]" aria-hidden="true" />
							คะแนน 2 เท่า
						</span>
					)}
				</p>
				<h2
					className="
						mt-1 line-clamp-3 text-[clamp(1.8rem,3.4vw,4.2rem)] leading-tight
						font-extrabold
					"
				>
					{questionText}
				</h2>
			</section>

			{/* Timer, picture, answered count */}
			<div
				className="
					flex min-h-0 grow items-center justify-between gap-[2vw] px-[1.5vw]
				"
			>
				<div
					role="timer"
					aria-label={`${isReading ? 'เวลาอ่าน' : 'เหลือเวลา'} ${seconds} วินาที`}
					className={cn(
						`
							relative flex aspect-square h-[clamp(5rem,17vh,10rem)] raised flex-col
							items-center justify-center rounded-full text-white transition-colors
						`,
						toneBg,
						toneEdge,
					)}
				>
					<span
						className="
							font-numeric text-[clamp(2.4rem,8vh,5rem)] leading-none font-extrabold
							tabular-nums
						"
					>
						{seconds}
					</span>
					<span className="text-[clamp(0.8rem,1.6vh,1.2rem)] font-bold opacity-90">{isReading ? 'อ่าน' : 'วินาที'}</span>
					<svg className="absolute inset-[-10px] size-[calc(100%+20px)] -rotate-90" viewBox="0 0 100 100" aria-hidden="true">
						<circle cx="50" cy="50" r="47" fill="none" stroke="currentColor" strokeOpacity="0.15" strokeWidth="4" className="text-ink" />
						<circle
							cx="50"
							cy="50"
							r="47"
							fill="none"
							strokeWidth="4"
							strokeLinecap="round"
							pathLength={100}
							strokeDasharray={`${timerTotal > 0 ? Math.min(1, timerMs / timerTotal) * 100 : 0} 100`}
							className={cn('transition-[stroke-dasharray] duration-100 ease-linear', {
								'stroke-orange': tone === 'orange',
								'stroke-red': tone === 'red',
								'stroke-gold': tone === 'gold',
								'stroke-green': tone === 'green',
							})}
						/>
					</svg>
				</div>

				<div className="flex h-full min-h-0 grow items-center justify-center">
					{hasImage ? (
						<img
							src={getOptimizedImageUrl(backgroundImage, { width: 1280 })}
							alt=""
							className={cn('h-full rounded-3xl object-contain', isTwoOptions ? 'max-h-[44vh]' : 'max-h-[30vh]')}
							onError={() => setImageError(true)}
						/>
					) : (
						<motion.div
							key={questionIndex}
							initial={{ scale: 0, rotate: -20 }}
							animate={{ scale: 1, rotate: 0 }}
							transition={{ type: 'spring', stiffness: 260, damping: 15 }}
						>
							<FoodAvatar avatar={questionArt(questionIndex)} size={170} className="size-[clamp(6rem,22vh,12rem)]! [&>svg]:size-full" />
						</motion.div>
					)}
				</div>

				<div className="w-[clamp(7rem,14vw,14rem)] text-center">
					<p
						className="
							font-numeric text-[clamp(2.6rem,8vh,5rem)] leading-none font-extrabold
							tabular-nums
						"
					>
						{answeredCount}
					</p>
					<p className="mt-1 text-[clamp(1rem,1.5vw,1.6rem)] font-bold text-ink-2">ตอบแล้ว จาก {totalPlayers}</p>
				</div>
			</div>

			{/* Answers: 2 x 2 raised tiles, or one row of 2 */}
			<div
				className={cn(
					'grid shrink-0 grid-cols-2 gap-x-[1.4vw] gap-y-[2.2vh] pb-[0.8vh]',
					isTwoOptions ? 'h-[22vh] grid-rows-1' : 'h-[36vh] grid-rows-2',
				)}
			>
				{options.map((option, index) => (
					<motion.div
						key={index}
						initial={{ opacity: 0, y: 20, scale: 0.95 }}
						animate={{ opacity: isReading ? 0.3 : 1, y: 0, scale: 1 }}
						transition={{ type: 'spring', stiffness: 300, damping: 22, delay: isReading ? 0 : index * 0.07 }}
						className={cn(
							`
								flex min-h-0 raised items-center gap-[1.5vw] rounded-[26px] px-[2vw]
								text-white
							`,
							shapeColors[index],
						)}
					>
						<span
							className="
								w-[1.2em] shrink-0 text-center text-[clamp(2rem,4.5vh,4rem)] font-bold
							"
						>
							{optionLetters[index]}
						</span>
						<span
							className="
								line-clamp-3 text-[clamp(1.3rem,2.3vw,3rem)] leading-tight font-bold
							"
						>
							{isReading ? '' : option}
						</span>
					</motion.div>
				))}
			</div>
		</div>
	);
}
