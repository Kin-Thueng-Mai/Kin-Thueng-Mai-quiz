import { Smartphone, Sparkles, Zap } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useEffect, useRef, useState } from 'react';

import { useHostGameContext } from '@/features/game/host/host-game-context';

export function HostGetReady() {
	const { gameState, onPlaySound } = useHostGameContext();
	const { getReadyCountdownMs: countdownMs, totalQuestions } = gameState;
	const onCountdownBeep = () => onPlaySound('countdown321');

	const [countdown, setCountdown] = useState(Math.ceil(countdownMs / 1000));
	const onCountdownBeepReference = useRef(onCountdownBeep);

	useEffect(() => {
		onCountdownBeepReference.current = onCountdownBeep;
	});

	useEffect(() => {
		// Play initial beep
		onCountdownBeepReference.current?.();

		// Count here, not inside a state updater: the beep sets state in the host page,
		// and React refuses a setState that runs while another component renders.
		let remaining = Math.ceil(countdownMs / 1000);
		const interval = setInterval(() => {
			remaining -= 1;
			if (remaining <= 0) {
				clearInterval(interval);
				setCountdown(0);
				return;
			}
			onCountdownBeepReference.current?.();
			setCountdown(remaining);
		}, 1000);

		return () => clearInterval(interval);
	}, [countdownMs]);

	const tips = [
		{ Icon: Zap, label: 'ตอบเร็วได้คะแนนมาก' },
		{ Icon: Smartphone, label: 'ตอบในมือถือ' },
		{ Icon: Sparkles, label: 'ข้อสีทอง 2 เท่า' },
	];
	const shown = Math.max(countdown - 1, 1);

	return (
		<div
			className="
				flex size-full flex-col items-center justify-center gap-[2.5vh] p-6
				text-white bg-pattern
			"
		>
			<motion.p
				initial={{ opacity: 0, y: -12 }}
				animate={{ opacity: 1, y: 0 }}
				className="
					rounded-full bg-white/20 px-6 py-2 text-[clamp(1.1rem,1.8vw,2rem)]
					font-bold
				"
			>
				{totalQuestions} ข้อ เวลาข้อละ {Math.round(gameState.timeLimitMs / 1000)} วินาที
			</motion.p>
			<h1 className="text-[clamp(2.4rem,4.5vw,5rem)] font-extrabold">ข้อ 1 จาก {totalQuestions}</h1>
			<div className="flex items-center gap-[4vw]">
				<motion.img
					src="/images/mascot.png"
					alt=""
					initial={{ scale: 0, rotate: -15 }}
					animate={{ scale: 1, rotate: 0 }}
					transition={{ type: 'spring', stiffness: 260, damping: 16 }}
					className="size-[clamp(10rem,30vh,18rem)] drop-shadow-xl"
				/>
				<div
					className="
						flex size-[clamp(11rem,33vh,20rem)] raised items-center justify-center
						rounded-full bg-white text-orange [--raised-edge:rgb(0_0_0/0.18)]
					"
				>
					<AnimatePresence mode="wait">
						<motion.span
							key={shown}
							initial={{ scale: 1.8, opacity: 0 }}
							animate={{ scale: 1, opacity: 1 }}
							exit={{ scale: 0.5, opacity: 0 }}
							transition={{ type: 'spring', stiffness: 400, damping: 20 }}
							className="
								font-numeric text-[clamp(7rem,22vh,14rem)] leading-none font-extrabold
								tabular-nums
							"
						>
							{shown}
						</motion.span>
					</AnimatePresence>
				</div>
			</div>
			<ul
				className="
					mt-[1vh] flex flex-wrap justify-center gap-x-[3vw] gap-y-2
					text-[clamp(1.1rem,1.8vw,2rem)] font-semibold
				"
			>
				{tips.map(({ Icon, label }) => (
					<li key={label} className="flex items-center gap-2.5">
						<Icon className="size-[1.3em]" aria-hidden="true" />
						{label}
					</li>
				))}
			</ul>
		</div>
	);
}
