import { createContext, useContext } from 'react';

import type { WebSocketGameState } from '@/features/game/hooks/use-game-web-socket';
import type { EmojiReaction } from '@shared/types';

export interface PlayerGameContextProperties {
	gameState: WebSocketGameState;
	nickname: string;
	/** Food picture id from the player's profile */
	avatar?: string;
	score: number;
	hasInitialScoreSync: boolean;
	submittedAnswer?: number;
	onAnswer: (index: number) => void;
	onSendEmoji: (emoji: EmojiReaction) => void;
	answerResult?: { isCorrect: boolean; score: number };
	playerId?: string;
	/** Right answers in a row up to the current question (this phone only) */
	streak: number;
	/** Right answers so far (this phone only) */
	correctCount: number;
}

export const PlayerGameContext = createContext<PlayerGameContextProperties | undefined>(undefined);

export function usePlayerGameContext() {
	const context = useContext(PlayerGameContext);
	if (!context) {
		throw new Error('usePlayerGameContext must be used within a PlayerGameProvider');
	}
	return context;
}
