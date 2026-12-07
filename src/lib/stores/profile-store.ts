import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { randomAvatar } from '@shared/avatars';

interface ProfileState {
	/** Food picture id from shared/avatars.ts */
	readonly avatar: string;
	/** Real first and last name, offered again next game (pre-test, then post-test) */
	readonly firstName: string;
	readonly lastName: string;
	readonly setAvatar: (avatar: string) => void;
	readonly setName: (firstName: string, lastName: string) => void;
	/** New random picture */
	readonly shuffleAvatar: () => void;
}

/** "ชื่อ นามสกุล" with single spaces. */
export function fullName(firstName: string, lastName: string): string {
	return `${firstName.trim()} ${lastName.trim()}`.replaceAll(/\s+/g, ' ').trim();
}

/** The player's profile on this phone, kept between games. */
export const useProfileStore = create<ProfileState>()(
	persist(
		(set, get) => ({
			avatar: randomAvatar(),
			firstName: '',
			lastName: '',
			setAvatar: (avatar) => set({ avatar }),
			setName: (firstName, lastName) => set({ firstName: firstName.trim(), lastName: lastName.trim() }),
			shuffleAvatar: () => set({ avatar: randomAvatar(get().avatar) }),
		}),
		{
			name: 'kin-quiz-profile-v2',
			storage: createJSONStorage(() => localStorage),
		},
	),
);
