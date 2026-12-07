import { useEffect, useState } from 'react';

/** Milliseconds left until `endsAt` (local clock), refreshed about twenty times a second. */
export function useCountdown(endsAt: number): number {
	const [now, setNow] = useState(() => Date.now());

	useEffect(() => {
		const id = setInterval(() => {
			const current = Date.now();
			setNow(current);
			if (current >= endsAt) clearInterval(id);
		}, 50);
		return () => clearInterval(id);
	}, [endsAt]);

	return Math.max(0, endsAt - now);
}
