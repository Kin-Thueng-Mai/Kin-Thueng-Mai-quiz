import { cn } from '@/lib/utilities';
import { isAvatarId } from '@shared/avatars';

import { FOOD_ART } from './food-art';

const FALLBACK = 'riceEgg';

interface FoodAvatarProperties {
	avatar: string | undefined;
	/** Pixel size of the round badge */
	size?: number;
	className?: string;
}

/** A player's food picture, drawn on its own (no badge or frame). */
export function FoodAvatar({ avatar, size = 48, className }: FoodAvatarProperties) {
	const key: keyof typeof FOOD_ART = isAvatarId(avatar) ? avatar : FALLBACK;
	return (
		<span className={cn('inline-flex shrink-0 items-center justify-center', className)} style={{ width: size, height: size }}>
			<svg width={size} height={size} viewBox="0 0 48 48" aria-hidden="true">
				{FOOD_ART[key]}
			</svg>
		</span>
	);
}
