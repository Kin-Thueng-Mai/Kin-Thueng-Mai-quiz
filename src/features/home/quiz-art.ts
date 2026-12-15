/** Food picture for each prepared quiz set (host cards, settings dialog). */
const QUIZ_ART: Record<string, string> = { general: 'salad', 'ai-mix': 'carrot', part1: 'mango', part2: 'papaya', warmup: 'coconut' };
const FALLBACK_ART = ['carrot', 'watermelon', 'tofu', 'pumpkin'];

export function quizArt(quizId: string, index = 0): string {
	return QUIZ_ART[quizId] ?? FALLBACK_ART[index % FALLBACK_ART.length];
}
