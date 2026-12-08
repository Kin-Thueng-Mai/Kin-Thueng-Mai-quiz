import { useQueryClient } from '@tanstack/react-query';
import { Loader2, Pencil, Plus, Sparkles, Trash2, Wand2 } from 'lucide-react';
import { LayoutGroup, motion } from 'motion/react';
import { useRef, useState } from 'react';
import { z } from 'zod';

import { Button } from '@/components/button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/dialog';
import { FoodAvatar } from '@/components/food-avatar';
import { Input } from '@/components/input';
import { Label } from '@/components/label';
import { toast } from '@/components/toast';
import { useViewTransitionNavigate } from '@/hooks/ui/use-view-transition-navigate';
import { queryKeys } from '@/hooks/use-api';
import { hcWithType } from '@/lib/clients/api-client';
import { consumeSSEStream } from '@/lib/clients/sse-client';
import { aiPromptSchema, LIMITS, quizGenerateSSEEventSchema } from '@shared/validation';

import { MagicQuizStatus } from './magic-quiz-status';

import type { GenerationStatus, Quiz } from '@shared/types';

interface CustomQuizzesSectionProperties {
	quizzes: Quiz[];
	userId: string;
	turnstileToken: string | null | undefined;
	TurnstileWidget: React.ComponentType<{ className?: string }>;
	onResetTurnstile: () => void;
	onSelectQuiz: (quiz: Quiz) => void;
	onEditQuiz: (quizId: string) => void;
	onDeleteQuiz: (quizId: string) => void;
}

/** Off for the training: AI-written health questions are not checked by the health team. */
const SHOW_MAGIC_QUIZ = false;

export function CustomQuizzesSection({
	quizzes,
	userId,
	turnstileToken,
	TurnstileWidget,
	onResetTurnstile,
	onSelectQuiz,
	onEditQuiz,
	onDeleteQuiz,
}: CustomQuizzesSectionProperties) {
	const navigate = useViewTransitionNavigate();
	const queryClient = useQueryClient();

	// AI generation state - all managed internally
	const [aiPrompt, setAiPrompt] = useState('');
	const [isAiDialogOpen, setIsAiDialogOpen] = useState(false);
	const [isGenerating, setIsGenerating] = useState(false);
	const [generationStatus, setGenerationStatus] = useState<GenerationStatus | undefined>();
	const [generatingPrompt, setGeneratingPrompt] = useState<string | undefined>();
	const generatingCardReference = useRef<HTMLDivElement | null>(null);

	const isLimitReached = quizzes.length >= LIMITS.MAX_QUIZZES_PER_USER;

	const handleCreateClick = () => {
		if (isLimitReached) {
			toast.error(`สร้างได้สูงสุด ${LIMITS.MAX_QUIZZES_PER_USER} ชุด ลบชุดเก่าก่อน`);
			return;
		}
		navigate('/edit');
	};

	const handleMagicQuizClick = () => {
		if (isLimitReached) {
			toast.error(`สร้างได้สูงสุด ${LIMITS.MAX_QUIZZES_PER_USER} ชุด ลบชุดเก่าก่อน`);
			return;
		}
		setIsAiDialogOpen(true);
	};

	const handleGenerateAiQuiz = async () => {
		if (quizzes.length >= LIMITS.MAX_QUIZZES_PER_USER) {
			toast.error(`สร้างได้สูงสุด ${LIMITS.MAX_QUIZZES_PER_USER} ชุด`);
			return;
		}

		const result = aiPromptSchema.safeParse(aiPrompt);
		if (!result.success) {
			toast.error(z.prettifyError(result.error));
			return;
		}

		if (!turnstileToken) {
			toast.error('รอระบบตรวจสอบสักครู่');
			return;
		}

		const prompt = aiPrompt.trim();
		setGeneratingPrompt(prompt);
		setIsGenerating(true);
		setGenerationStatus(undefined);
		setAiPrompt('');
		setIsAiDialogOpen(false);

		// Scroll to generating card after state updates
		globalThis.setTimeout(() => {
			generatingCardReference.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
		}, 100);

		const client = hcWithType('/');
		try {
			const response = await client.api.quizzes.generate.$post({
				header: { 'x-user-id': userId, 'x-turnstile-token': turnstileToken },
				json: { prompt, numQuestions: 5 },
			});

			await consumeSSEStream(response, quizGenerateSSEEventSchema, {
				onEvent: (event) => {
					switch (event.event) {
						case 'status': {
							setGenerationStatus(event.data);
							break;
						}
						case 'complete': {
							if (event.data.success && event.data.data) {
								const generatedQuiz = event.data.data;
								toast.success(`สร้างชุด "${generatedQuiz.title}" แล้ว`, {
									action: { label: 'Play', onClick: () => onSelectQuiz(generatedQuiz) },
								});
								void queryClient.invalidateQueries({ queryKey: queryKeys.quizzes.custom(userId) });
							}
							break;
						}
						case 'error': {
							toast.error(event.data.error || 'สร้างไม่สำเร็จ');
							break;
						}
					}
				},
				onError: (error) => {
					console.error(error);
					toast.error(error.message);
				},
			});
		} catch (error) {
			console.error(error);
			toast.error(error instanceof Error ? error.message : 'สร้างไม่สำเร็จ ลองอีกครั้ง');
			onResetTurnstile();
		} finally {
			setIsGenerating(false);
			setGenerationStatus(undefined);
			setGeneratingPrompt(undefined);
		}
	};

	return (
		<section>
			<div className="mb-4">
				<h2 className="text-2xl font-bold">ชุดคำถามของคุณ</h2>
				<p className="text-base text-ink-2">แก้ข้อ เพิ่มข้อ ตั้งข้อโบนัสเองได้ ใช้เครื่องอื่นกดซิงก์อุปกรณ์ด้านล่าง</p>
			</div>
			<LayoutGroup id="custom-quizzes">
				<div
					className="
						grid gap-3
						sm:grid-cols-2
					"
				>
					<button
						type="button"
						onClick={handleCreateClick}
						className={`
							flex min-h-24 items-center gap-4 rounded-3xl border-2 border-dashed
							border-line bg-white/60 p-4 text-left transition-colors
							hover:border-orange/60 hover:bg-white
							${isLimitReached ? 'opacity-50' : ''}
						`}
					>
						<span className="flex size-14 shrink-0 items-center justify-center text-orange">
							<Plus className="size-7" strokeWidth={2.5} aria-hidden="true" />
						</span>
						<span>
							<span className="block text-lg font-bold">สร้างชุดใหม่</span>
							<span className="block text-sm text-ink-2">พิมพ์คำถามและเฉลยเอง</span>
						</span>
					</button>
					{/* AI quiz generation is off: health facts must come from the team's own question sets */}
					{SHOW_MAGIC_QUIZ ? (
						isGenerating ? (
							<motion.div
								ref={generatingCardReference}
								initial={{ opacity: 0, scale: 0.95 }}
								animate={{ opacity: 1, scale: 1 }}
								className="h-56"
							>
								<div
									className={`
										relative flex size-full flex-col items-start justify-between
										overflow-hidden rounded-xl border border-line bg-white p-6 text-left
										shadow-card transition-all duration-75
									`}
								>
									<motion.div
										aria-hidden="true"
										className="pointer-events-none absolute inset-0 opacity-25"
										style={{
											backgroundImage:
												'repeating-linear-gradient(45deg, rgba(0,0,0,0.18) 0, rgba(0,0,0,0.18) 6px, transparent 6px, transparent 14px)',
											backgroundSize: '40px 40px',
										}}
										animate={{ backgroundPosition: ['0px 0px', '80px 0px'] }}
										transition={{ duration: 1.2, ease: 'linear', repeat: Infinity }}
									/>
									<div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-white/20" />

									<div className="relative z-10 mb-4 flex w-full items-start justify-between">
										<div className="rounded-lg border border-line bg-purple p-3 shadow-card">
											<Loader2 className="size-6 animate-spin" />
										</div>
									</div>
									<div className="relative z-10 w-full">
										<h3 className="line-clamp-2 font-display text-xl/tight font-bold">Generating: {generatingPrompt ?? '...'}</h3>
										<MagicQuizStatus prompt={generatingPrompt ?? ''} status={generationStatus} className="mt-1 font-mono text-sm" />
									</div>
								</div>
							</motion.div>
						) : (
							<motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="h-56 bg-white">
								<Button
									type="button"
									onClick={handleMagicQuizClick}
									className={`
										group relative size-full flex-col items-center justify-center gap-4
										rounded-xl p-6 text-center transition-all duration-75
										hover:bg-purple/10
										${isLimitReached ? 'opacity-50 grayscale' : ''}
									`}
								>
									<div
										className="
											flex size-16 items-center justify-center rounded-full border-2
											border-line bg-purple shadow-card transition-all duration-75
											group-hover:scale-110 group-hover:-rotate-12
											group-active:translate-y-0.5 group-active:scale-95
											group-active:rotate-0
										"
									>
										<Wand2 className="size-8" strokeWidth={2.5} />
									</div>
									<h3 className="font-display text-2xl font-bold">Magic Quiz</h3>
								</Button>

								<Dialog open={isAiDialogOpen} onOpenChange={setIsAiDialogOpen}>
									<DialogContent className="overflow-hidden border border-line p-0 sm:max-w-106.25">
										<div className="bg-purple p-6">
											<DialogHeader>
												<DialogTitle
													className="
														flex items-center justify-center gap-3 font-display text-3xl
														font-bold whitespace-nowrap text-ink
														sm:justify-start
													"
												>
													<Wand2 className="size-8" />
													Magic Quiz
												</DialogTitle>
												<DialogDescription className="text-black/70">Generate a quiz from any topic.</DialogDescription>
											</DialogHeader>
										</div>
										<div className="space-y-6 p-6">
											<div className="space-y-2">
												<Label htmlFor="ai-prompt" className="font-bold">
													Topic or Theme
												</Label>
												<Input
													id="ai-prompt"
													placeholder="e.g. 90s Pop Music, Quantum Physics, Cat Breeds..."
													value={aiPrompt}
													onChange={(event) => setAiPrompt(event.target.value)}
													onKeyDown={(event) => {
														if (event.key === 'Enter') {
															void handleGenerateAiQuiz();
														}
													}}
													className={`
														rounded-lg border border-line bg-white px-4 py-2 font-medium
														focus:ring-2 focus:ring-orange/40 focus:ring-offset-2
														focus:outline-hidden
													`}
													maxLength={LIMITS.AI_PROMPT_MAX}
												/>
												<p className="text-right text-xs font-bold text-muted-foreground">
													{aiPrompt.length}/{LIMITS.AI_PROMPT_MAX}
												</p>
											</div>
											<TurnstileWidget className="flex justify-center" />
											<Button
												onClick={() => void handleGenerateAiQuiz()}
												disabled={aiPrompt.trim().length < LIMITS.AI_PROMPT_MIN || !turnstileToken}
												variant="accent"
												className="w-full rounded-xl py-6 text-lg"
											>
												{aiPrompt.trim().length < LIMITS.AI_PROMPT_MIN ? (
													'Add Topic...'
												) : (
													<>
														<Sparkles className="mr-2 size-5" /> Generate Magic Quiz
													</>
												)}
											</Button>
										</div>
									</DialogContent>
								</Dialog>
							</motion.div>
						)
					) : undefined}

					{quizzes.map((quiz) => (
						<div
							key={quiz.id}
							className="
								group flex items-center gap-3 rounded-3xl border border-line bg-white
								p-4 shadow-card transition-colors
								hover:border-orange/50
							"
						>
							<button type="button" onClick={() => onSelectQuiz(quiz)} className="flex min-w-0 grow items-center gap-4 text-left">
								<FoodAvatar avatar="riceEgg" size={56} />
								<span className="min-w-0">
									<span className="line-clamp-2 block text-lg/snug font-bold">{quiz.title}</span>
									<span className="block text-sm text-ink-2">{quiz.questions.length} ข้อ</span>
								</span>
							</button>
							<div className="flex shrink-0 flex-col gap-1">
								<Button type="button" variant="ghost" size="sm" onClick={() => onEditQuiz(quiz.id)} aria-label={`แก้ไข ${quiz.title}`}>
									<Pencil className="size-4" />
								</Button>
								<Button
									type="button"
									variant="ghost"
									size="sm"
									onClick={() => onDeleteQuiz(quiz.id)}
									className="
										text-red
										hover:text-red
									"
									aria-label={`ลบ ${quiz.title}`}
								>
									<Trash2 className="size-4" />
								</Button>
							</div>
						</div>
					))}
				</div>
			</LayoutGroup>
		</section>
	);
}
