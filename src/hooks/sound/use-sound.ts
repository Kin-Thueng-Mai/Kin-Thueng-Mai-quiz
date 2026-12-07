import { useCallback, useEffect } from 'react';

import { sounds, type SoundType } from '@/lib/sound-definitions';
import { useSoundStore } from '@/lib/stores/sound-store';

/** Phone sounds, made with the Web Audio API (no files to download). */
const PHONE_SOUNDS = {
	join: 'playerJoin',
	correct: 'correct',
	incorrect: 'timeUp',
	tick: 'tick',
	tickUrgent: 'tickUrgent',
	timeUp: 'timeUp',
	questionStart: 'questionStart',
	gameStart: 'gameStart',
} as const satisfies Record<string, SoundType>;

type PhoneSound = keyof typeof PHONE_SOUNDS;

let sharedContext: AudioContext | undefined;
let sharedGain: GainNode | undefined;

function getAudio(): { context: AudioContext; gain: GainNode } | undefined {
	if (globalThis.window === undefined || !('AudioContext' in globalThis)) return undefined;
	if (!sharedContext) {
		sharedContext = new AudioContext();
		sharedGain = sharedContext.createGain();
		sharedGain.gain.value = 0.6;
		sharedGain.connect(sharedContext.destination);
	}
	if (sharedContext.state === 'suspended') void sharedContext.resume();
	return { context: sharedContext, gain: sharedGain! };
}

export function useSound() {
	const isMuted = useSoundStore((state) => state.isMuted);

	// Phones only allow sound after a tap: open the audio on the first touch.
	useEffect(() => {
		const unlock = () => {
			getAudio();
			globalThis.removeEventListener('pointerdown', unlock);
		};
		globalThis.addEventListener('pointerdown', unlock);
		return () => globalThis.removeEventListener('pointerdown', unlock);
	}, []);

	const playSound = useCallback(
		(sound: PhoneSound) => {
			if (isMuted) return;
			const audio = getAudio();
			if (!audio) return;
			try {
				sounds[PHONE_SOUNDS[sound]].play(audio.context, audio.gain);
			} catch {
				// Sound is a nice-to-have; never break the game for it.
			}
		},
		[isMuted],
	);

	return { playSound };
}
