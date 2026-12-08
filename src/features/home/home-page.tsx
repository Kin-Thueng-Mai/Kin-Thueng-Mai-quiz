import { Helmet } from 'react-helmet-async';

import { BrandScreen } from '@/components/brand-screen';
import { PlayerJoinGame } from '@/features/game/player/player-join-game';

/** Entry page for players: type the room code from the big screen. Hosts open /host directly. */
export function HomePage() {
	return (
		<BrandScreen className="h-dvh min-h-0">
			<Helmet>
				<title>กินถึงไหม ควิซ</title>
			</Helmet>
			<PlayerJoinGame />
		</BrandScreen>
	);
}
