import { motion } from 'motion/react';

import { ReactionIcon } from '@/features/game/shared/reaction-icon';
import { reactionLabel } from '@/features/game/shared/reaction-labels';
import { EMOJI_REACTIONS, type EmojiReaction } from '@shared/types';

interface EmojiPickerProperties {
	onEmojiSelect: (emoji: EmojiReaction) => void;
	disabled?: boolean;
}

/** Reaction buttons on the phone; they pop up on the big screen. */
export function EmojiPicker({ onEmojiSelect, disabled }: EmojiPickerProperties) {
	return (
		<div className="flex justify-center gap-6">
			{EMOJI_REACTIONS.map((emoji) => (
				<motion.button
					key={emoji}
					type="button"
					whileTap={{ scale: 0.75, rotate: -8 }}
					onClick={() => onEmojiSelect(emoji)}
					disabled={disabled}
					className="
						flex cursor-pointer flex-col items-center gap-1 text-white
						transition-opacity
						disabled:opacity-50
					"
					aria-label={`ส่ง ${reactionLabel(emoji)}`}
				>
					<ReactionIcon reaction={emoji} size={30} tone="white" />
					<span className="text-xs font-semibold">{reactionLabel(emoji)}</span>
				</motion.button>
			))}
		</div>
	);
}
