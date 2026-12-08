import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

// ============================================================================
// Types
// ============================================================================

interface HostStoreState {
	readonly secrets: Record<string, string>;
	readonly addSecret: (gameId: string, secret: string) => void;
	readonly getSecret: (gameId: string) => string | undefined;
	/** Move from the answer and leaderboard screens by itself instead of waiting for the host. */
	readonly autoAdvance: boolean;
	readonly setAutoAdvance: (autoAdvance: boolean) => void;
}

// ============================================================================
// Store
// ============================================================================

/** Persisted store for host secrets (gameId -> hostSecret mapping) and host preferences. */
export const useHostStore = create<HostStoreState>()(
	persist(
		(set, get) => ({
			secrets: {},

			addSecret: (gameId, secret) =>
				set((state) => ({
					secrets: { ...state.secrets, [gameId]: secret },
				})),

			getSecret: (gameId) => get().secrets[gameId],

			autoAdvance: false,

			setAutoAdvance: (autoAdvance) => set({ autoAdvance }),
		}),
		{
			name: 'timoot-host-storage',
			storage: createJSONStorage(() => localStorage),
		},
	),
);
