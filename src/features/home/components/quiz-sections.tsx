import { use } from 'react';

import { CustomQuizzesSection, FeaturedQuizzesSection } from '@/features/home/components';

import type { Quiz } from '@shared/types';

/** The training uses only the prepared sets; making your own set stays in the code, switched off. */
const SHOW_CUSTOM_QUIZZES = false;

interface QuizSectionsProperties {
	predefinedQuizQuery: { promise: Promise<Quiz[]> };
	customQuizQuery: { promise: Promise<Quiz[]> };
	startingQuizId: string | undefined;
	userId: string;
	turnstileToken: string | null | undefined;
	TurnstileWidget: React.ComponentType<{ className?: string }>;
	onResetTurnstile: () => void;
	onSelectQuiz: (quiz: Quiz) => void;
	onEditQuiz: (quizId: string) => void;
	onDeleteQuiz: (quizId: string) => void;
}

/**
 * Component that consumes quiz data promises with React's use() hook.
 * This component will suspend until both queries resolve.
 */
export function QuizSections({
	predefinedQuizQuery,
	customQuizQuery,
	startingQuizId,
	userId,
	turnstileToken,
	TurnstileWidget,
	onResetTurnstile,
	onSelectQuiz,
	onEditQuiz,
	onDeleteQuiz,
}: QuizSectionsProperties) {
	const predefinedQuizzes = use(predefinedQuizQuery.promise);
	const customQuizzes = use(customQuizQuery.promise);

	return (
		<div className="flex flex-col gap-10">
			<FeaturedQuizzesSection quizzes={predefinedQuizzes} startingQuizId={startingQuizId} onSelectQuiz={onSelectQuiz} />

			{SHOW_CUSTOM_QUIZZES && (
				<CustomQuizzesSection
					quizzes={customQuizzes}
					userId={userId}
					turnstileToken={turnstileToken}
					TurnstileWidget={TurnstileWidget}
					onResetTurnstile={onResetTurnstile}
					onSelectQuiz={onSelectQuiz}
					onEditQuiz={onEditQuiz}
					onDeleteQuiz={onDeleteQuiz}
				/>
			)}
		</div>
	);
}
