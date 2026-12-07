import { Sparkles } from 'lucide-react';
import { motion } from 'motion/react';

import { useHostGameContext } from '@/features/game/host/host-game-context';

/** Shown for a moment before a double-points question: gold screen, big 2×. */
function DoublePointsAnimation({ questionNumber }: { questionNumber: number }) {
	return (
		<motion.div
			className="
				fixed inset-0 z-50 flex flex-col items-center justify-center gap-[2vh]
				text-white [--pattern-color:var(--color-gold)] bg-pattern
			"
			initial={{ opacity: 0 }}
			animate={{ opacity: 1 }}
			exit={{ opacity: 0 }}
			transition={{ duration: 0.25 }}
		>
			<motion.div
				initial={{ scale: 0, rotate: -30 }}
				animate={{ scale: 1, rotate: 0 }}
				transition={{ type: 'spring', stiffness: 260, damping: 14 }}
			>
				<Sparkles className="size-[clamp(4rem,12vh,8rem)] text-[#ffe08a]" aria-hidden="true" />
			</motion.div>
			<p className="text-[clamp(1.4rem,2.4vw,2.8rem)] font-bold text-white/90">ข้อที่ {questionNumber}</p>
			<motion.p
				initial={{ scale: 2.6, opacity: 0 }}
				animate={{ scale: 1, opacity: 1 }}
				transition={{ type: 'spring', stiffness: 260, damping: 16, delay: 0.1 }}
				className="
					font-numeric text-[clamp(8rem,30vh,16rem)] leading-none font-extrabold
					drop-shadow-md
				"
			>
				2×
			</motion.p>
			<p className="text-[clamp(2rem,4vw,4.5rem)] font-extrabold">ข้อนี้คะแนน 2 เท่า</p>
		</motion.div>
	);
}

export function HostQuestionModifier() {
	const { gameState } = useHostGameContext();
	const { questionIndex, totalQuestions, modifiers } = gameState;

	if (modifiers.includes('doublePoints')) {
		return <DoublePointsAnimation questionNumber={questionIndex + 1} />;
	}

	return (
		<div className="flex h-full items-center justify-center text-white bg-pattern">
			<p className="text-[clamp(2rem,4vw,4.5rem)] font-extrabold">
				ข้อที่ {questionIndex + 1} จาก {totalQuestions}
			</p>
		</div>
	);
}
