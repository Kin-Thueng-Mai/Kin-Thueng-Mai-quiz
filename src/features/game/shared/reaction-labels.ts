import type { EmojiReaction } from '@shared/types';

const LABELS: Record<EmojiReaction, string> = {
	'❤️': 'ชอบ',
	'😂': 'ฮา',
	'🤔': 'สงสัย',
	'🎉': 'เย้',
};

/** Thai word for a reaction (reactions travel as emoji codes but never show as emoji). */
export function reactionLabel(reaction: EmojiReaction): string {
	return LABELS[reaction];
}
