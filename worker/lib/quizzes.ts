import { AI_MIX_QUIZ } from './ai-mix-quiz';
import { TRAINING_QUIZ } from './training-quiz';

import type { Question, Quiz } from '@shared/types';

/**
 * Question sets for the กินถึงไหม training.
 * The 20 training questions come from slides/quiz-training.md, and the new mixed set
 * (11 of them plus 9 picture questions on using the app AI wisely) from
 * slides/quiz-training-v2.md; both through scripts/import-quiz-md.py.
 */

/** Default quiz (used when a game is created without a quiz id). */
export const GENERAL_KNOWLEDGE_QUIZ: Question[] = TRAINING_QUIZ;

/** Two questions so the room learns the controls before the real quiz. */
const WARM_UP_QUIZ: Question[] = [
	{
		text: 'ลองตอบดู: แอปกินถึงไหม ดูแลสุขภาพตามเสาหลักกี่ด้าน',
		options: ['2 ด้าน', '4 ด้าน', '6 ด้าน', '10 ด้าน'],
		correctAnswerIndex: 2,
		explanation: 'ดูแล 6 ด้าน ตาม 6 เสาหลักของเวชศาสตร์วิถีชีวิต',
	},
	{
		text: 'มาสคอตกินถึงไหม ถืออะไรอยู่ในมือ',
		options: ['ไมโครโฟน', 'ส้อมกับชามข้าว', 'ดัมเบล', 'โทรศัพท์'],
		correctAnswerIndex: 1,
		explanation: 'ถือส้อมกับชามข้าว พร้อมโชว์กล้าม กินให้ถึง ขยับให้พอ',
	},
];

export const PREDEFINED_QUIZZES: Quiz[] = [
	{ id: 'general', title: 'แบบทดสอบความรู้', questions: GENERAL_KNOWLEDGE_QUIZ, type: 'predefined' },
	{ id: 'ai-mix', title: 'ชุดใหม่ ผสมรู้เท่าทัน AI', questions: AI_MIX_QUIZ, type: 'predefined' },
	{ id: 'part1', title: 'ครึ่งแรก ข้อ 1-10', questions: TRAINING_QUIZ.slice(0, 10), type: 'predefined' },
	{ id: 'part2', title: 'ครึ่งหลัง ข้อ 11-20', questions: TRAINING_QUIZ.slice(10), type: 'predefined' },
	{ id: 'warmup', title: 'อุ่นเครื่อง 2 ข้อ', questions: WARM_UP_QUIZ, type: 'predefined' },
];
