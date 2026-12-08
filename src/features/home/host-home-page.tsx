import { Suspense, useState } from 'react';
import { Helmet } from 'react-helmet-async';

import { LoadingFallback } from '@/components/loading-fallback';
import { toast } from '@/components/toast';
import {
	DeleteQuizDialog,
	HomeFooter,
	MusicCreditsDialog,
	QuizSections,
	StartGameDialog,
	SyncDevicesDialog,
} from '@/features/home/components';
import { HostTopBar } from '@/features/home/components/host-top-bar';
import { RecentRounds } from '@/features/home/components/recent-rounds';
import { useViewTransitionNavigate } from '@/hooks/ui/use-view-transition-navigate';
import { useCustomQuizzes, useDeleteQuiz, usePredefinedQuizzes } from '@/hooks/use-api';
import { useUserId } from '@/hooks/use-user-id';
import { useTurnstile } from '@/hooks/utils/use-turnstile';

import type { Quiz } from '@shared/types';

export function HostHomePage() {
	const navigate = useViewTransitionNavigate();

	const { token: turnstileToken, resetToken, TurnstileWidget } = useTurnstile();
	const { userId, setUserId } = useUserId();

	// React Query hooks - queries are consumed with use() in QuizSections
	const predefinedQuizQuery = usePredefinedQuizzes();
	const customQuizQuery = useCustomQuizzes(userId);

	const deleteQuizMutation = useDeleteQuiz();

	// Dialog states
	const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
	const [quizToDelete, setQuizToDelete] = useState<string | undefined>();

	const [startGameOpen, setStartGameOpen] = useState(false);
	const [selectedQuizForGame, setSelectedQuizForGame] = useState<Quiz | undefined>();

	const [musicCreditsOpen, setMusicCreditsOpen] = useState(false);
	const [syncDevicesOpen, setSyncDevicesOpen] = useState(false);

	const handleDeleteQuiz = (quizId: string) => {
		deleteQuizMutation.mutate(
			{ userId, quizId },
			{
				onSuccess: () => {
					toast.success('ลบชุดคำถามแล้ว');
				},
				onError: () => {
					toast.error('ลบไม่สำเร็จ ลองอีกครั้ง');
				},
			},
		);
	};

	const handleOpenDeleteDialog = (quizId: string) => {
		setQuizToDelete(quizId);
		setDeleteDialogOpen(true);
	};

	const handleConfirmDelete = () => {
		if (quizToDelete) {
			handleDeleteQuiz(quizToDelete);
			setQuizToDelete(undefined);
		}
	};

	const handleSelectQuiz = (quiz: Quiz) => {
		setSelectedQuizForGame(quiz);
		setStartGameOpen(true);
	};

	return (
		<div
			className="
				relative isolate min-h-screen w-full overflow-x-hidden bg-cream font-sans
				text-ink
			"
		>
			<Helmet>
				<title>ผู้จัดเกม - กินถึงไหม ควิซ</title>
			</Helmet>
			<HostTopBar active="quizzes" />
			<main
				className="
					relative mx-auto grid max-w-6xl gap-6 px-4 py-6
					md:py-8
					lg:grid-cols-[1fr_320px]
				"
			>
				<section className="flex min-w-0 flex-col gap-5">
					<div>
						<h1
							className="
								text-3xl font-extrabold
								sm:text-4xl
							"
						>
							เลือกชุดคำถาม แล้วเปิดห้อง
						</h1>
						<p className="mt-1 text-lg text-ink-2">ผู้เล่นใส่รหัสห้องจากมือถือ ผลเก็บไว้ทุกรอบ</p>
					</div>
					<Suspense fallback={<LoadingFallback />}>
						<QuizSections
							predefinedQuizQuery={predefinedQuizQuery}
							customQuizQuery={customQuizQuery}
							startingQuizId={undefined}
							userId={userId}
							turnstileToken={turnstileToken}
							TurnstileWidget={TurnstileWidget}
							onResetTurnstile={resetToken}
							onSelectQuiz={handleSelectQuiz}
							onEditQuiz={(quizId) => navigate(`/edit/${quizId}`)}
							onCopyQuiz={(quizId) => navigate(`/edit?from=${encodeURIComponent(quizId)}`)}
							onDeleteQuiz={handleOpenDeleteDialog}
						/>
					</Suspense>
				</section>
				<RecentRounds userId={userId} />
			</main>

			<HomeFooter onMusicCreditsClick={() => setMusicCreditsOpen(true)} onSyncDevicesClick={() => setSyncDevicesOpen(true)} />

			<DeleteQuizDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen} onConfirm={handleConfirmDelete} />
			<StartGameDialog
				key={selectedQuizForGame?.id}
				open={startGameOpen}
				onOpenChange={setStartGameOpen}
				selectedQuiz={selectedQuizForGame}
			/>
			<MusicCreditsDialog open={musicCreditsOpen} onOpenChange={setMusicCreditsOpen} />
			<SyncDevicesDialog
				open={syncDevicesOpen}
				onOpenChange={setSyncDevicesOpen}
				userId={userId}
				customQuizCount={customQuizQuery.data?.length ?? 0}
				onSyncSuccess={setUserId}
			/>
		</div>
	);
}
