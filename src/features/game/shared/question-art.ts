import type { AvatarId } from '@shared/avatars';

/** Healthy foods shown beside each question on the big screen and phones, one per question in turn. */
const QUESTION_FOODS: readonly AvatarId[] = [
	'salad',
	'boiledEgg',
	'friedFish',
	'tofu',
	'sweetPotato',
	'guava',
	'cabbage',
	'carrot',
	'mushroom',
	'papaya',
	'tomato',
	'pumpkin',
	'cornCob',
	'mango',
	'avocado',
	'watermelon',
	'onigiri',
	'greenTea',
	'coconut',
	'orange',
];

export function questionArt(questionIndex: number): AvatarId {
	return QUESTION_FOODS[((questionIndex % QUESTION_FOODS.length) + QUESTION_FOODS.length) % QUESTION_FOODS.length];
}
