export type SoundType =
	| 'tick' // Countdown tick (5-4 seconds)
	| 'tickUrgent' // Critical countdown (3-2-1 seconds)
	| 'timeUp' // Time ran out
	| 'playerJoin' // Player joined lobby
	| 'gameStart' // Game starting
	| 'questionStart' // New question appearing
	| 'doublePoints' // 2x points fanfare
	| 'reveal' // Answer reveal
	| 'correct' // Correct answer celebration
	| 'leaderboard' // Leaderboard shown
	| 'rankUp' // Player moved up in rank
	| 'gameEnd' // Game finished fanfare
	| 'countdown321'; // Get ready countdown beeps

// Sound definitions using Web Audio API synthesis
export interface SoundDefinition {
	play: (context: AudioContext, gainNode: GainNode) => void;
}

export type MusicTrack = 'lobby' | 'getReady' | 'questionModifier' | 'question' | 'reveal' | 'leaderboard' | 'celebration';

export const MUSIC_TRACKS: Record<MusicTrack, string> = {
	lobby: '/music/Your Call.mp3',
	getReady: '/music/Funky Chunk.mp3',
	questionModifier: '/music/Hustle.mp3',
	question: '/music/Hustle.mp3',
	reveal: '/music/Private Eye.mp3',
	leaderboard: '/music/Private Eye.mp3',
	celebration: '/music/Beachfront Celebration.mp3',
};

export const BACKGROUND_MUSIC_VOLUME = 0.3; // Lower volume for background music

const createOscillator = (
	context: AudioContext,
	type: OscillatorType,
	frequency: number,
	duration: number,
	gain: GainNode,
	startTime = 0,
) => {
	const osc = context.createOscillator();
	const oscGain = context.createGain();
	osc.type = type;
	osc.frequency.value = frequency;
	osc.connect(oscGain);
	oscGain.connect(gain);

	const now = context.currentTime + startTime;
	oscGain.gain.setValueAtTime(0.3, now);
	oscGain.gain.exponentialRampToValueAtTime(0.01, now + duration);

	osc.start(now);
	osc.stop(now + duration);
};

/** One pitch sliding up or down: a pop, a thump or a swoosh, never a tune. */
const createGlide = (
	context: AudioContext,
	gain: GainNode,
	{
		type = 'sine',
		from,
		to,
		duration,
		level = 0.3,
		startTime = 0,
	}: { type?: OscillatorType; from: number; to: number; duration: number; level?: number; startTime?: number },
) => {
	const osc = context.createOscillator();
	const oscGain = context.createGain();
	const now = context.currentTime + startTime;
	osc.type = type;
	osc.frequency.setValueAtTime(from, now);
	osc.frequency.exponentialRampToValueAtTime(to, now + duration);
	osc.connect(oscGain);
	oscGain.connect(gain);
	oscGain.gain.setValueAtTime(level, now);
	oscGain.gain.exponentialRampToValueAtTime(0.001, now + duration);
	osc.start(now);
	osc.stop(now + duration);
};

const noiseBuffers = new WeakMap<AudioContext, AudioBuffer>();

/** A burst of filtered noise (whoosh, clap, shimmer). The filter can sweep for a rising or falling feel. */
const createNoise = (
	context: AudioContext,
	gain: GainNode,
	{
		duration,
		filter = 'bandpass',
		from = 1000,
		to = from,
		level = 0.3,
		startTime = 0,
		attack = 0.005,
	}: { duration: number; filter?: BiquadFilterType; from?: number; to?: number; level?: number; startTime?: number; attack?: number },
) => {
	let buffer = noiseBuffers.get(context);
	if (!buffer) {
		buffer = context.createBuffer(1, context.sampleRate, context.sampleRate);
		const data = buffer.getChannelData(0);
		for (let index = 0; index < data.length; index++) data[index] = Math.random() * 2 - 1;
		noiseBuffers.set(context, buffer);
	}
	const source = context.createBufferSource();
	const biquad = context.createBiquadFilter();
	const noiseGain = context.createGain();
	const now = context.currentTime + startTime;
	source.buffer = buffer;
	biquad.type = filter;
	biquad.frequency.setValueAtTime(from, now);
	biquad.frequency.exponentialRampToValueAtTime(to, now + duration);
	source.connect(biquad);
	biquad.connect(noiseGain);
	noiseGain.connect(gain);
	noiseGain.gain.setValueAtTime(0.001, now);
	noiseGain.gain.exponentialRampToValueAtTime(level, now + attack);
	noiseGain.gain.exponentialRampToValueAtTime(0.001, now + duration);
	source.start(now, Math.random() * 0.5);
	source.stop(now + duration);
};

/** Sound effects carry no tune (no note patterns): pops, whooshes, thumps and claps. Ticks and beeps are single tones. */
export const sounds: Record<SoundType, SoundDefinition> = {
	tick: {
		play: (context, gain) => {
			// Soft tick - low pitch click
			createOscillator(context, 'sine', 800, 0.08, gain);
		},
	},
	tickUrgent: {
		play: (context, gain) => {
			// Urgent tick - higher pitch, sharper
			createOscillator(context, 'square', 1200, 0.1, gain);
			createOscillator(context, 'sine', 600, 0.05, gain, 0.05);
		},
	},
	timeUp: {
		play: (context, gain) => {
			// Buzzer sound - descending tone
			const osc = context.createOscillator();
			const oscGain = context.createGain();
			osc.type = 'sawtooth';
			osc.frequency.setValueAtTime(400, context.currentTime);
			osc.frequency.exponentialRampToValueAtTime(150, context.currentTime + 0.3);
			osc.connect(oscGain);
			oscGain.connect(gain);
			oscGain.gain.setValueAtTime(0.2, context.currentTime);
			oscGain.gain.exponentialRampToValueAtTime(0.01, context.currentTime + 0.3);
			osc.start();
			osc.stop(context.currentTime + 0.3);
		},
	},
	playerJoin: {
		play: (context, gain) => {
			// Bubble pop
			createGlide(context, gain, { from: 400, to: 1100, duration: 0.09, level: 0.35 });
		},
	},
	gameStart: {
		play: (context, gain) => {
			// Rising whoosh that lands on a thump
			createNoise(context, gain, { duration: 0.55, from: 300, to: 3000, level: 0.25, attack: 0.3 });
			createGlide(context, gain, { from: 160, to: 45, duration: 0.3, level: 0.5, startTime: 0.5 });
		},
	},
	questionStart: {
		play: (context, gain) => {
			// Quick attention-getting swoosh
			const osc = context.createOscillator();
			const oscGain = context.createGain();
			osc.type = 'sine';
			osc.frequency.setValueAtTime(300, context.currentTime);
			osc.frequency.exponentialRampToValueAtTime(800, context.currentTime + 0.15);
			osc.connect(oscGain);
			oscGain.connect(gain);
			oscGain.gain.setValueAtTime(0.25, context.currentTime);
			oscGain.gain.exponentialRampToValueAtTime(0.01, context.currentTime + 0.2);
			osc.start();
			osc.stop(context.currentTime + 0.2);
		},
	},
	doublePoints: {
		play: (context, gain) => {
			// Power-up: a fast rising sweep with sparkles on top
			createNoise(context, gain, { duration: 0.7, from: 400, to: 6000, level: 0.25, attack: 0.4 });
			createGlide(context, gain, { type: 'triangle', from: 200, to: 1600, duration: 0.6, level: 0.18 });
			for (let index = 0; index < 4; index++) {
				createNoise(context, gain, { duration: 0.06, filter: 'highpass', from: 7000, level: 0.2, startTime: 0.45 + index * 0.07 });
			}
		},
	},
	reveal: {
		play: (context, gain) => {
			// Drum-like hit: low thump plus a short burst
			createGlide(context, gain, { from: 140, to: 40, duration: 0.35, level: 0.55 });
			createNoise(context, gain, { duration: 0.18, filter: 'lowpass', from: 2500, to: 400, level: 0.3 });
		},
	},
	correct: {
		play: (context, gain) => {
			// Bright pop and a short shimmer
			createGlide(context, gain, { from: 600, to: 1500, duration: 0.12, level: 0.35 });
			createNoise(context, gain, { duration: 0.35, filter: 'highpass', from: 5000, to: 9000, level: 0.18, startTime: 0.06, attack: 0.03 });
		},
	},
	leaderboard: {
		play: (context, gain) => {
			// Sideways swoosh as the rows slide in
			createNoise(context, gain, { duration: 0.45, from: 600, to: 2400, level: 0.7, attack: 0.15 });
		},
	},
	rankUp: {
		play: (context, gain) => {
			// Two quick pops at the same pitch
			createGlide(context, gain, { from: 500, to: 1200, duration: 0.07, level: 0.3 });
			createGlide(context, gain, { from: 500, to: 1200, duration: 0.07, level: 0.3, startTime: 0.1 });
		},
	},
	gameEnd: {
		play: (context, gain) => {
			// Applause: a thump, then many short claps that fade out
			createGlide(context, gain, { from: 160, to: 45, duration: 0.4, level: 0.55 });
			for (let index = 0; index < 40; index++) {
				const startTime = 0.15 + Math.random() * 1.8;
				createNoise(context, gain, {
					duration: 0.05 + Math.random() * 0.04,
					from: 1200 + Math.random() * 1500,
					level: 0.25 * (1 - startTime / 2.2),
					startTime,
					attack: 0.002,
				});
			}
		},
	},
	countdown321: {
		play: (context, gain) => {
			// Single countdown beep
			createOscillator(context, 'sine', 880, 0.15, gain); // A5
		},
	},
};
