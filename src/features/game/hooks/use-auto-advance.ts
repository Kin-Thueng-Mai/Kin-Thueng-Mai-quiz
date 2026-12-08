import { useEffect, useRef, useState } from 'react';

import { useHostStore } from '@/lib/stores/host-store';

const AUTO_ADVANCE_SECONDS = 5;

/**
 * When the host chose automatic mode, presses "next" after a short delay and returns the seconds left,
 * for the button label. Returns undefined in manual mode.
 * Pressing the button earlier cancels the countdown (`isAdvancing` turns true).
 */
export function useAutoAdvance(onNext: () => void, isAdvancing: boolean): number | undefined {
	const autoAdvance = useHostStore((s) => s.autoAdvance);
	const [secondsLeft, setSecondsLeft] = useState(AUTO_ADVANCE_SECONDS);
	const onNextReference = useRef(onNext);

	// The callback changes on every game update; keep the latest one without restarting the countdown
	useEffect(() => {
		onNextReference.current = onNext;
	}, [onNext]);

	useEffect(() => {
		if (!autoAdvance || isAdvancing) return;

		const deadline = Date.now() + AUTO_ADVANCE_SECONDS * 1000;
		const tick = setInterval(() => setSecondsLeft(Math.max(0, Math.ceil((deadline - Date.now()) / 1000))), 250);
		const advance = setTimeout(() => onNextReference.current(), AUTO_ADVANCE_SECONDS * 1000);

		return () => {
			clearInterval(tick);
			clearTimeout(advance);
		};
	}, [autoAdvance, isAdvancing]);

	return autoAdvance ? secondsLeft : undefined;
}
