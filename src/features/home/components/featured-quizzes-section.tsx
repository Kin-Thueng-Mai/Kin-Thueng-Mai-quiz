import { Play } from 'lucide-react';
import { motion } from 'motion/react';

import { FoodAvatar } from '@/components/food-avatar';
import { quizArt } from '@/features/home/quiz-art';
import { cn } from '@/lib/utilities';

import type { Quiz } from '@shared/types';

interface FeaturedQuizzesSectionProperties {
	quizzes: Quiz[];
	startingQuizId?: string;
	onSelectQuiz: (quiz: Quiz) => void;
}

/** The full set is the one used for the before/after test. */
const MAIN_QUIZ_ID = 'general';
/** Rough minutes per question: reading, answering, reveal and ranking. */
const MINUTES_PER_QUESTION = 0.75;

/** Prepared quiz sets as big raised cards; the whole card opens the room settings. */
export function FeaturedQuizzesSection({ quizzes, startingQuizId, onSelectQuiz }: FeaturedQuizzesSectionProperties) {
	return (
		<div
			className="
				grid gap-4
				sm:grid-cols-2
			"
		>
			{quizzes.map((quiz, index) => {
				const isMain = quiz.id === MAIN_QUIZ_ID;
				const minutes = Math.max(1, Math.round(quiz.questions.length * MINUTES_PER_QUESTION));
				return (
					<motion.button
						key={quiz.id}
						type="button"
						disabled={!!startingQuizId}
						onClick={() => onSelectQuiz(quiz)}
						initial={{ opacity: 0, y: 16 }}
						animate={{ opacity: 1, y: 0 }}
						transition={{ type: 'spring', stiffness: 300, damping: 24, delay: index * 0.06 }}
						className={cn(
							`
								group flex raised flex-col gap-3 rounded-[26px] bg-white p-5 text-left
								disabled:opacity-50
							`,
							isMain
								? 'border-[3px] border-orange [--raised-edge:var(--color-orange-dark)]'
								: 'border-2 border-line [--raised-edge:var(--color-line)]',
						)}
					>
						<div className="flex items-center gap-3">
							<FoodAvatar avatar={quizArt(quiz.id, index)} size={60} />
							{isMain && (
								<span
									className="
										rounded-full bg-orange px-3 py-1 text-sm font-bold text-white
									"
								>
									ใช้สอบก่อนและหลัง
								</span>
							)}
						</div>
						<div className="min-w-0">
							<h3 className="truncate text-2xl font-extrabold">{quiz.title}</h3>
							<p className="text-base text-ink-2">
								{quiz.questions.length} ข้อ ประมาณ {minutes} นาที
							</p>
						</div>
						<span
							className={cn(
								`
									mt-auto flex h-12 items-center justify-center gap-2 rounded-2xl text-lg
									font-bold transition-colors
								`,
								isMain
									? `
										bg-orange text-white
										group-hover:brightness-105
									`
									: `
										bg-surface-2 text-ink
										group-hover:bg-line
									`,
							)}
						>
							เปิดห้อง
							<Play className="size-5" aria-hidden="true" />
						</span>
					</motion.button>
				);
			})}
		</div>
	);
}
