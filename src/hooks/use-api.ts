import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { InferRequestType, InferResponseType } from 'hono/client';

import { hcWithType, type Client } from '@/lib/clients/api-client';
import { apiQuizSchema } from '@shared/validation';

import type { CreateTraining, EvaluationSubmission, TrainingStatus } from '@shared/evaluation';
import type { GameResult, GameResultSummary } from '@shared/types';

const client: Client = hcWithType('/');

// Query Keys
export const queryKeys = {
	quizzes: {
		all: ['quizzes'] as const,
		predefined: () => [...queryKeys.quizzes.all, 'predefined'] as const,
		custom: (userId: string) => [...queryKeys.quizzes.all, 'custom', userId] as const,
		detail: (userId: string, id: string) => [...queryKeys.quizzes.custom(userId), id] as const,
	},
	images: {
		all: (userId: string) => ['images', userId] as const,
	},
};

// ============ Quizzes ============

export function usePredefinedQuizzes() {
	return useQuery({
		queryKey: queryKeys.quizzes.predefined(),
		queryFn: async () => {
			const response = await client.api.quizzes.$get();
			const result = await response.json();
			if (!result.success) throw new Error('error' in result ? String(result.error) : 'Failed to fetch quizzes');
			return apiQuizSchema.array().parse(result.data);
		},
	});
}

export function useCustomQuizzes(userId: string) {
	return useQuery({
		queryKey: queryKeys.quizzes.custom(userId),
		queryFn: async () => {
			const response = await client.api.quizzes.custom.$get({ header: { 'x-user-id': userId } });
			const result = await response.json();
			if (!result.success) throw new Error('error' in result ? String(result.error) : 'Failed to fetch custom quizzes');
			return apiQuizSchema.array().parse(result.data);
		},
	});
}

export function useQuizDetail(userId: string, quizId: string | undefined) {
	return useQuery({
		queryKey: queryKeys.quizzes.detail(userId, quizId ?? ''),
		queryFn: async () => {
			const response = await client.api.quizzes.custom[':id'].$get({ header: { 'x-user-id': userId }, param: { id: quizId! } });
			const result = await response.json();
			if (!result.success) throw new Error('error' in result ? String(result.error) : 'Failed to fetch quiz');
			return result.data;
		},
		enabled: !!quizId,
	});
}

type CreateGameRequest = InferRequestType<typeof client.api.games.$post>;
type CreateGameResponse = InferResponseType<typeof client.api.games.$post>;

export function useCreateGame() {
	return useMutation<CreateGameResponse, Error, CreateGameRequest>({
		mutationFn: async (request) => {
			const response = await client.api.games.$post(request);
			return await response.json();
		},
	});
}

type CreateQuizRequest = InferRequestType<typeof client.api.quizzes.custom.$post>;

export function useCreateQuiz() {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: async (request: CreateQuizRequest) => {
			const response = await client.api.quizzes.custom.$post(request);
			const result = await response.json();
			if (!result.success) throw new Error('error' in result ? String(result.error) : 'Failed to create quiz');
			return result.data;
		},
		onSuccess: (_, variables) => {
			const userId = variables.header['x-user-id'];
			void queryClient.invalidateQueries({ queryKey: queryKeys.quizzes.custom(userId) });
		},
	});
}

type UpdateQuizRequest = InferRequestType<(typeof client.api.quizzes.custom)[':id']['$put']>;

export function useUpdateQuiz() {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: async (request: UpdateQuizRequest) => {
			const response = await client.api.quizzes.custom[':id'].$put(request);
			const result = await response.json();
			if (!result.success) throw new Error('error' in result ? result.error : 'Failed to update quiz');
			return result.data;
		},
		onSuccess: (_, variables) => {
			const userId = variables.header['x-user-id'];
			void queryClient.invalidateQueries({ queryKey: queryKeys.quizzes.custom(userId) });
		},
	});
}

export function useDeleteQuiz() {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: async ({ userId, quizId }: { userId: string; quizId: string }) => {
			const response = await client.api.quizzes.custom[':id'].$delete({ header: { 'x-user-id': userId }, param: { id: quizId } });
			if (!response.ok) throw new Error('Failed to delete quiz');
			return quizId;
		},
		onSuccess: (_, { userId }) => {
			void queryClient.invalidateQueries({ queryKey: queryKeys.quizzes.custom(userId) });
		},
	});
}

type GenerateQuestionRequest = InferRequestType<(typeof client.api.quizzes)['generate-question']['$post']>;

export function useGenerateQuestion() {
	return useMutation({
		mutationFn: async (request: GenerateQuestionRequest) => {
			const response = await client.api.quizzes['generate-question'].$post(request);
			const result = await response.json();
			if (!response.ok || !result.success || !result.data) {
				throw new Error('error' in result ? result.error : 'Failed to generate question');
			}
			return result.data;
		},
	});
}

// ============ Images ============

export function useImages(userId: string) {
	return useQuery({
		queryKey: queryKeys.images.all(userId),
		queryFn: async () => {
			const response = await client.api.images.$get({ header: { 'x-user-id': userId }, query: {} });
			if (!response.ok) throw new Error('Failed to fetch images');
			const result = await response.json();
			if (!result.success) throw new Error('error' in result ? String(result.error) : 'Failed to fetch images');
			return result.data;
		},
	});
}

export function useLoadMoreImages() {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: async ({ userId, cursor }: { userId: string; cursor: string }) => {
			const response = await client.api.images.$get({ header: { 'x-user-id': userId }, query: { cursor } });
			if (!response.ok) throw new Error('Failed to load more images');
			const result = await response.json();
			if (!result.success || !result.data) throw new Error('error' in result ? String(result.error) : 'Failed to load images');
			return result.data;
		},
		onSuccess: (data, { userId }) => {
			queryClient.setQueryData(queryKeys.images.all(userId), (old: typeof data | undefined) => {
				if (!old) return data;
				return {
					images: [...old.images, ...data.images],
					nextCursor: data.nextCursor,
				};
			});
		},
	});
}

type GenerateImageRequest = InferRequestType<typeof client.api.images.generate.$post>;

export function useGenerateImage() {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: async (request: GenerateImageRequest) => {
			const response = await client.api.images.generate.$post(request);
			const result = await response.json();
			if (!response.ok || !result.success || !result.data) {
				throw new Error('error' in result ? result.error : 'Failed to generate image');
			}
			return result.data;
		},
		onSuccess: (data, variables) => {
			const userId = variables.header['x-user-id'];
			queryClient.setQueryData(queryKeys.images.all(userId), (old: { images: (typeof data)[]; nextCursor?: string } | undefined) => {
				if (!old) return { images: [data], nextCursor: undefined };
				return { ...old, images: [data, ...old.images] };
			});
		},
	});
}

export function useDeleteImage() {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: async ({ userId, imageId }: { userId: string; imageId: string }) => {
			const response = await client.api.images[':userId'][':imageId'].$delete({
				header: { 'x-user-id': userId },
				param: { userId, imageId },
			});
			const result = await response.json();
			if (!response.ok || !result.success) {
				throw new Error('error' in result ? result.error : 'Failed to delete image');
			}
			return imageId;
		},
		onSuccess: (imageId, { userId }) => {
			queryClient.setQueryData(queryKeys.images.all(userId), (old: { images: { id: string }[]; nextCursor?: string } | undefined) => {
				if (!old) return old;
				return { ...old, images: old.images.filter((img) => img.id !== imageId) };
			});
		},
	});
}

// ============ Sync ============

type GenerateSyncCodeRequest = InferRequestType<typeof client.api.sync.generate.$post>;

export function useGenerateSyncCode() {
	return useMutation({
		mutationFn: async (request: GenerateSyncCodeRequest) => {
			const response = await client.api.sync.generate.$post(request);
			const result = await response.json();
			if (!result.success || !result.data) {
				throw new Error('error' in result ? result.error : 'Failed to generate sync code');
			}
			return result.data;
		},
	});
}

type RedeemSyncCodeRequest = InferRequestType<typeof client.api.sync.redeem.$post>;

export function useRedeemSyncCode() {
	return useMutation({
		mutationFn: async (request: RedeemSyncCodeRequest) => {
			const response = await client.api.sync.redeem.$post(request);
			const result = await response.json();
			if (!result.success || !result.data) {
				throw new Error('error' in result ? result.error : 'Invalid or expired sync code');
			}
			return result.data;
		},
	});
}

// ============ Game results (pre-test / post-test) ============

async function fetchResults<T>(path: string, userId: string, init?: RequestInit): Promise<T> {
	const response = await fetch(path, { ...init, headers: { 'x-user-id': userId, ...init?.headers } });
	// eslint-disable-next-line @typescript-eslint/consistent-type-assertions -- the results API always answers { success, data, error }
	const result = (await response.json()) as { success: boolean; data?: T; error?: string };
	if (!result.success) throw new Error(result.error ?? 'โหลดผลไม่สำเร็จ');
	// eslint-disable-next-line @typescript-eslint/consistent-type-assertions -- data is set whenever success is true
	return result.data as T;
}

export function useGameResults(userId: string) {
	return useQuery({
		queryKey: ['results', userId],
		queryFn: () => fetchResults<GameResultSummary[]>('/api/results', userId),
		refetchInterval: 15_000,
	});
}

export function useGameResult(userId: string, id: string | undefined) {
	return useQuery({
		queryKey: ['results', userId, id],
		queryFn: () => fetchResults<GameResult>(`/api/results/${encodeURIComponent(id!)}`, userId),
		enabled: !!id,
	});
}

export function useDeleteGameResult(userId: string) {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: (id: string) => fetchResults<unknown>(`/api/results/${encodeURIComponent(id)}`, userId, { method: 'DELETE' }),
		onSuccess: () => void queryClient.invalidateQueries({ queryKey: ['results', userId] }),
	});
}

// ============ Post-training evaluation ============

/** Failed API call with its HTTP status, so callers can tell a retry-able failure from a final one. */
class ApiError extends Error {
	constructor(
		message: string,
		readonly status: number,
	) {
		super(message);
	}
}

async function unwrap<T>(response: { status: number; json: () => Promise<{ success: boolean; data?: T; error?: unknown }> }): Promise<T> {
	const result: { success: boolean; data?: T; error?: unknown } = await response.json().catch(() => ({ success: false }));
	if (!result.success) {
		const message = typeof result.error === 'string' ? result.error : 'ส่งข้อมูลไม่สำเร็จ ลองอีกครั้ง';
		throw new ApiError(message, response.status);
	}
	// Routes without data (submit) resolve to undefined, which callers ignore
	// eslint-disable-next-line @typescript-eslint/consistent-type-assertions -- data matches the route type on success
	return result.data as T;
}

/** Busy or unreachable is worth another try; a closed round or bad input is not. */
function isRetryable(error: Error): boolean {
	return !(error instanceof ApiError) || error.status === 429 || error.status >= 500;
}

const evaluationKeys = {
	training: (trainingId: string) => ['evaluation', trainingId] as const,
	sessions: ['evaluation-admin'] as const,
	summary: (trainingId: string) => ['evaluation-admin', trainingId] as const,
};

export function useEvaluationTraining(trainingId: string) {
	return useQuery({
		queryKey: evaluationKeys.training(trainingId),
		queryFn: async () => unwrap(await client.api.evaluations[':trainingId'].$get({ param: { trainingId } })),
		retry: (count, error) => count < 2 && isRetryable(error),
	});
}

/** The round open right now, if any. Keeps checking so opening it late still reaches finished players. */
export function useOpenEvaluation() {
	return useQuery({
		queryKey: ['evaluation', 'current'],
		queryFn: async () => unwrap(await client.api.evaluations.current.$get()),
		refetchInterval: (query) => (query.state.data?.trainingId ? false : 10_000),
		staleTime: 0,
		retry: false,
	});
}

export function useSubmitEvaluation(trainingId: string) {
	return useMutation({
		// The same responseId is sent on every retry, so the sheet never gets a second row
		mutationFn: async (submission: EvaluationSubmission) =>
			unwrap(await client.api.evaluations[':trainingId'].responses.$post({ param: { trainingId }, json: submission })),
		retry: (count, error) => count < 3 && isRetryable(error),
		// Spread retries out when a whole room submits at the same moment
		retryDelay: (attempt) => 1500 * (attempt + 1) + Math.random() * 2000,
	});
}

export function useTrainingSessions() {
	return useQuery({
		queryKey: evaluationKeys.sessions,
		queryFn: async () => unwrap(await client.api['evaluation-admin'].sessions.$get()),
		retry: false,
	});
}

export function useCreateTraining() {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: async (training: CreateTraining) => unwrap(await client.api['evaluation-admin'].sessions.$post({ json: training })),
		onSuccess: () => queryClient.invalidateQueries({ queryKey: evaluationKeys.sessions }),
	});
}

export function useSetTrainingStatus() {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: async ({ trainingId, status }: { trainingId: string; status: TrainingStatus }) =>
			unwrap(
				await client.api['evaluation-admin'].sessions[':trainingId'].status.$put({
					param: { trainingId },
					json: { status },
				}),
			),
		onSuccess: () => queryClient.invalidateQueries({ queryKey: evaluationKeys.sessions }),
	});
}

export function useEvaluationSummary(trainingId: string) {
	return useQuery({
		queryKey: evaluationKeys.summary(trainingId),
		queryFn: async () =>
			unwrap(
				await client.api['evaluation-admin'].sessions[':trainingId'].summary.$get({
					param: { trainingId },
				}),
			),
		retry: false,
	});
}
