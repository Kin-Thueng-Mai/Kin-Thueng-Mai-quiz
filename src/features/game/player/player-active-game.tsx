import { AnimatePresence, motion } from 'motion/react';

import { AnimatedNumber } from '@/components/animated-number';
import { FoodAvatar } from '@/components/food-avatar';
import { EmojiPicker } from '@/features/game/player/components/emoji-picker';
import { PlayerAnswer } from '@/features/game/player/player-answer';
import { usePlayerGameContext } from '@/features/game/player/player-game-context';
import { PlayerReading } from '@/features/game/player/player-reading';
import { PlayerWaiting } from '@/features/game/player/player-waiting';
import { cn } from '@/lib/utilities';
import { phaseAllowsEmoji } from '@shared/phase-rules';

type Tone = 'plain' | 'orange' | 'deep' | 'blue' | 'green' | 'red' | 'gold';

const TONE_CLASS: Record<Tone, string> = {
	plain: 'bg-cream text-ink',
	orange: 'bg-pattern text-white',
	deep: 'bg-pattern text-white [--pattern-color:var(--color-orange-dark)]',
	blue: 'bg-pattern text-white [--pattern-color:var(--color-blue-dark)]',
	green: 'bg-pattern text-white [--pattern-color:var(--color-green)]',
	red: 'bg-pattern text-white [--pattern-color:var(--color-red)]',
	gold: 'bg-pattern text-white [--pattern-color:var(--color-gold)]',
};

/** The phone's colour tells the player what is happening: cream to answer, blue sent, green right, red wrong. */
function screenTone(phase: string, hasAnswered: boolean, isCorrect: boolean | undefined, isOnPodium: boolean): Tone {
	if (phase === 'QUESTION:READING') return 'plain';
	if (phase === 'QUESTION:ANSWERING') return hasAnswered ? 'blue' : 'plain';
	if (phase === 'REVEAL') return isCorrect ? 'green' : 'red';
	if (phase === 'GET_READY' || phase === 'QUESTION_MODIFIER') return 'deep';
	if (phase === 'END:REVEALED' && isOnPodium) return 'gold';
	return 'orange';
}

/** The phone during a game: full-colour screen for the current step, name and score in a bar at the bottom. */
export function PlayerActiveGame() {
	const { gameState, nickname, avatar, score, hasInitialScoreSync, onSendEmoji, answerResult, submittedAnswer, playerId } =
		usePlayerGameContext();
	const { phase } = gameState;
	const isQuestionPhase = phase === 'QUESTION:READING' || phase === 'QUESTION:ANSWERING';
	const isReading = phase === 'QUESTION:READING' || gameState.options.length === 0;
	const myRank = gameState.leaderboard.find((p) => p.id === playerId)?.rank ?? 0;
	const tone = screenTone(phase, submittedAnswer !== undefined, answerResult?.isCorrect, myRank >= 1 && myRank <= 3);
	const isEnd = phase === 'END:REVEALED';

	const renderMain = () => {
		if (isQuestionPhase && isReading) return <PlayerReading key={`reading-${gameState.questionIndex}`} />;
		if (isQuestionPhase) return <PlayerAnswer key={`answer-${gameState.questionIndex}`} />;
		return <PlayerWaiting key={`${phase}-${answerResult ? 'r' : ''}`} />;
	};

	return (
		<div className={cn('flex size-full flex-col transition-colors duration-500', TONE_CLASS[tone])}>
			<main
				className="
					mx-auto flex min-h-0 w-full max-w-md grow flex-col overflow-y-auto px-4
					pt-4 pb-3
				"
			>
				<AnimatePresence mode="wait">{renderMain()}</AnimatePresence>
			</main>

			<AnimatePresence>
				{phaseAllowsEmoji[phase] && !isQuestionPhase && !isEnd && (
					<motion.div
						initial={{ opacity: 0, y: 12 }}
						animate={{ opacity: 1, y: 0 }}
						exit={{ opacity: 0, y: 12 }}
						transition={{ duration: 0.2 }}
						className="shrink-0 pb-3"
					>
						<EmojiPicker onEmojiSelect={onSendEmoji} />
					</motion.div>
				)}
			</AnimatePresence>

			{!isEnd && (
				<footer
					className="
						flex shrink-0 items-center gap-3 bg-white px-4 pt-2.5
						pb-[max(env(safe-area-inset-bottom),10px)] text-ink
						shadow-[0_-2px_12px_rgba(54,38,30,0.08)]
					"
				>
					<FoodAvatar avatar={avatar} size={36} />
					<p className="min-w-0 grow truncate text-lg font-bold">{nickname}</p>
					<span
						className="
							shrink-0 rounded-xl bg-ink px-3 py-1 font-numeric text-xl font-extrabold
							text-white tabular-nums
						"
					>
						<AnimatedNumber value={score} instant={!hasInitialScoreSync} />
					</span>
				</footer>
			)}
		</div>
	);
}
