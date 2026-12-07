import { Heart, Laugh, MessageCircleQuestion, PartyPopper } from 'lucide-react';

import { cn } from '@/lib/utilities';

import type { EmojiReaction } from '@shared/types';

/**
 * Reactions travel as emoji codes on the wire; on screen they are plain vector icons
 * (กินถึงไหม UI rule: no emoji, no badge behind icons).
 */
const REACTIONS: Record<EmojiReaction, { Icon: typeof Heart; color: string }> = {
	'❤️': { Icon: Heart, color: 'text-red fill-red' },
	'😂': { Icon: Laugh, color: 'text-gold-dark' },
	'🤔': { Icon: MessageCircleQuestion, color: 'text-blue-dark' },
	'🎉': { Icon: PartyPopper, color: 'text-green-dark' },
};

interface ReactionIconProperties {
	reaction: EmojiReaction;
	size?: number;
	/** white: on the coloured phone screens */
	tone?: 'color' | 'white';
	className?: string;
}

export function ReactionIcon({ reaction, size = 28, tone = 'color', className }: ReactionIconProperties) {
	const { Icon, color } = REACTIONS[reaction];
	return (
		<Icon
			className={cn('drop-shadow-sm', tone === 'white' ? 'text-white' : color, className)}
			style={{ width: size, height: size }}
			strokeWidth={2.25}
			aria-hidden="true"
		/>
	);
}
