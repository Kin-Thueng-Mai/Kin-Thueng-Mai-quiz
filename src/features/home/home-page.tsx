import { Helmet } from 'react-helmet-async';
import { Link } from 'react-router-dom';

import { BrandScreen } from '@/components/brand-screen';
import { PlayerJoinGame } from '@/features/game/player/player-join-game';

/** Entry page for everyone: type the room code from the big screen. */
export function HomePage() {
	return (
		<BrandScreen
			className="h-dvh min-h-0"
			footer={
				<Link
					to="/host"
					viewTransition
					className="
						rounded-full px-4 py-2 text-base font-semibold text-white/85
						underline-offset-4
						hover:text-white hover:underline
					"
				>
					สำหรับผู้จัดเกม
				</Link>
			}
		>
			<Helmet>
				<title>กินถึงไหม ควิซ</title>
			</Helmet>
			<PlayerJoinGame />
		</BrandScreen>
	);
}
