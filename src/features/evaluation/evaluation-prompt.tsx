import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';

import { Button } from '@/components/button';
import { useViewTransitionNavigate } from '@/hooks/ui/use-view-transition-navigate';
import { useOpenEvaluation } from '@/hooks/use-api';
import { useCountdown } from '@/hooks/use-countdown';

import { loadResponse } from './response-memory';

/** Long enough to read the final rank before the phone moves on. */
const OPEN_AFTER_MS = 8000;

function CountdownToForm({ trainingId }: { trainingId: string }) {
	const navigate = useViewTransitionNavigate();
	const [endsAt] = useState(() => Date.now() + OPEN_AFTER_MS);
	const remaining = useCountdown(endsAt);
	const path = `/evaluate/${trainingId}`;

	useEffect(() => {
		if (remaining === 0) navigate(path);
	}, [remaining, navigate, path]);

	return (
		<div className="mb-3 text-center">
			<Button variant="dark" size="xl" className="h-16 w-full text-xl" asChild>
				<Link to={path} viewTransition>
					ทำแบบประเมินเลย
				</Link>
			</Button>
			<p className="mt-2 text-base font-bold" role="status">
				จะเปิดแบบประเมินใน {Math.ceil(remaining / 1000)} วินาที
			</p>
		</div>
	);
}

/** On the final screen of a game: takes the player to the evaluation while the organizer has a round open. */
export function EvaluationPrompt() {
	const { data } = useOpenEvaluation();
	const trainingId = data?.trainingId;
	if (!trainingId || loadResponse(trainingId).sent) return;
	return <CountdownToForm key={trainingId} trainingId={trainingId} />;
}
