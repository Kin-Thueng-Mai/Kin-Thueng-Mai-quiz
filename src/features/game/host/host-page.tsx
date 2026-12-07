import { ShieldAlert } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { lazy, Suspense, useCallback, useEffect, useRef } from 'react';
import { Helmet } from 'react-helmet-async';
import { Link, useBlocker, useParams } from 'react-router-dom';

import {
	AlertDialog,
	AlertDialogAction,
	AlertDialogCancel,
	AlertDialogContent,
	AlertDialogDescription,
	AlertDialogFooter,
	AlertDialogHeader,
	AlertDialogTitle,
} from '@/components/alert-dialog';
import { Button } from '@/components/button';
import { MusicToggle, SoundToggle } from '@/components/sound-toggle';
import { Spinner } from '@/components/spinner/spinner';
import { toast } from '@/components/toast';
import { useGameWebSocket } from '@/features/game/hooks/use-game-web-socket';
import { type MusicTrack, useHostSound } from '@/features/game/hooks/use-host-sound';
import { FloatingEmojis, type FloatingEmojisHandle } from '@/features/game/host/components/floating-emojis';
import { HostGameProvider } from '@/features/game/host/host-game-provider';
import { HostPageLayout } from '@/features/game/host/host-page-layout';
import { getOptimizedImageUrl } from '@/lib/image-optimization';
import { useHostStore } from '@/lib/stores/host-store';
import { isGamePhaseActive, phaseAllowsManualAdvance } from '@shared/phase-rules';
import { phaseGroup } from '@shared/types';

import type { EmojiReaction, GamePhase } from '@shared/types';

// Lazy load the heavy game content component
const HostGameContent = lazy(() => import('@/features/game/host/host-game-content').then((m) => ({ default: m.HostGameContent })));

const phaseToMusicTrack: Record<GamePhase, MusicTrack | null> = {
	LOBBY: 'lobby',
	GET_READY: 'getReady',
	QUESTION_MODIFIER: 'questionModifier',
	'QUESTION:READING': 'question',
	'QUESTION:ANSWERING': 'question',
	REVEAL: 'reveal',
	LEADERBOARD: 'leaderboard',
	'END:INTRO': 'celebration',
	'END:REVEALED': 'celebration',
};

const getMusicTrackForPhase = (phase: GamePhase): MusicTrack | null => {
	return phaseToMusicTrack[phase];
};

export function HostPage() {
	const { gameId } = useParams<{ gameId: string }>();
	const getSecret = useHostStore((s) => s.getSecret);
	const hostSecret = getSecret(gameId!);

	// Early check for missing host secret - don't even try to connect
	const hasMissingSecret = !hostSecret;

	const { playSound, playCountdownTick, initAudio, startBackgroundMusic, stopBackgroundMusic } = useHostSound();
	const previousPhaseReference = useRef<GamePhase | null>(null);
	const wasConnectedReference = useRef<boolean>(false);
	const previousPlayersCountReference = useRef<number | null>(null);
	const floatingEmojisReference = useRef<FloatingEmojisHandle>(null);
	const keyboardNavEnabledAtReference = useRef<number>(0);

	// Handle emoji received from players
	const handleEmojiReceived = useCallback((emoji: EmojiReaction) => {
		floatingEmojisReference.current?.addEmoji(emoji);
	}, []);

	const { connectionState, error, gameState, startGame, nextState, removePlayer, isAdvancing } = useGameWebSocket({
		gameId: hasMissingSecret ? '' : gameId!, // Skip connection if no secret
		role: 'host',
		hostSecret,
		onError: (_code, message) => toast.error(message),
		onEmojiReceived: handleEmojiReceived,
	});
	const preloadBackgroundImage = gameState.preloadBackgroundImage
		? getOptimizedImageUrl(gameState.preloadBackgroundImage, { width: 1920 })
		: undefined;

	// Clear floating emojis when question starts
	useEffect(() => {
		if (gameState.phase === 'QUESTION:READING') {
			floatingEmojisReference.current?.clearAll();
		}
	}, [gameState.phase]);

	// Initialize audio and start music for current phase
	const handleAudioInit = () => {
		initAudio();
		const track = getMusicTrackForPhase(gameState.phase);
		if (track) {
			startBackgroundMusic(track);
		}
	};

	// Track if game is in an active phase
	const isGameActive = connectionState === 'connected' && isGamePhaseActive[gameState.phase];

	// Block navigation when game is active (not in LOBBY or END)
	const blocker = useBlocker(isGameActive);

	// Set delay before keyboard navigation is allowed after phase change
	useEffect(() => {
		const KEYBOARD_NAV_DELAY_MS = 1000;
		keyboardNavEnabledAtReference.current = Date.now() + KEYBOARD_NAV_DELAY_MS;
	}, [gameState.phase]);

	// Allow host to advance with common presenter keys (right arrow, page down, space, enter)
	useEffect(() => {
		const handleKeyDown = (event: KeyboardEvent) => {
			const { repeat, key } = event;

			if (repeat) return;

			if (key !== 'ArrowRight' && key !== 'PageDown' && key !== ' ' && key !== 'Enter') return;

			// Only allow advancing when connected and in phases that have a manual Next button
			if (connectionState !== 'connected') return;
			if (!phaseAllowsManualAdvance[gameState.phase]) return;

			// Prevent advancing if already waiting for the server to respond
			if (isAdvancing) return;

			// Prevent advancing too quickly after phase change
			if (Date.now() < keyboardNavEnabledAtReference.current) return;

			// Only allow advancing when a visible Next button is rendered and enabled
			const nextButton = document.querySelector<HTMLButtonElement>('[data-host-next-button]');
			if (!nextButton || nextButton.disabled) return;

			// Prevent default scrolling behavior for these keys
			event.preventDefault();
			nextState();
		};

		globalThis.addEventListener('keydown', handleKeyDown);
		return () => globalThis.removeEventListener('keydown', handleKeyDown);
	}, [connectionState, gameState.phase, isAdvancing, nextState]);

	// Play sounds on game phase changes or reconnection
	useEffect(() => {
		if (connectionState !== 'connected') {
			wasConnectedReference.current = false;
			return;
		}

		const currentPhase = gameState.phase;
		const previousPhase = previousPhaseReference.current;
		const isReconnecting = !wasConnectedReference.current;
		wasConnectedReference.current = true;

		// Play music on phase change OR on reconnection (to resume music)
		if (previousPhase !== currentPhase || isReconnecting) {
			const track = phaseToMusicTrack[currentPhase];
			if (track) {
				startBackgroundMusic(track);
			}
		}

		// Play sound effects only on actual phase changes (not reconnection)
		if (previousPhase !== currentPhase) {
			// Play sound effects
			switch (currentPhase) {
				case 'LOBBY': {
					// No specific sound when entering lobby from another phase
					break;
				}
				case 'GET_READY': {
					playSound('gameStart');
					break;
				}
				case 'QUESTION_MODIFIER': {
					// Play double points sound when entering modifier phase
					if (gameState.modifiers.includes('doublePoints')) {
						playSound('doublePoints');
					}
					break;
				}
				case 'QUESTION:READING': {
					// Only play question start sound if coming from non-modifier phase
					if (previousPhase !== 'QUESTION_MODIFIER') {
						playSound('questionStart');
					}
					break;
				}
				case 'QUESTION:ANSWERING': {
					// No specific sound — reading bar already set the mood
					break;
				}
				case 'REVEAL': {
					playSound('reveal');
					break;
				}
				case 'LEADERBOARD': {
					playSound('leaderboard');
					break;
				}
				case 'END:INTRO': {
					playSound('gameEnd');
					break;
				}
				case 'END:REVEALED': {
					// No sound for reveal transition
					break;
				}
				default: {
					const _exhaustiveCheck: never = currentPhase;
					return _exhaustiveCheck;
				}
			}
			previousPhaseReference.current = currentPhase;
		}
	}, [connectionState, gameState.phase, gameState.modifiers, playSound, startBackgroundMusic, stopBackgroundMusic]);

	// Play sound when new player joins lobby
	useEffect(() => {
		if (connectionState !== 'connected' || gameState.phase !== 'LOBBY') return;

		const currentCount = gameState.players.length;
		// Only play sound if we have a previous count to compare against (not initial render)
		if (previousPlayersCountReference.current !== null && currentCount > previousPlayersCountReference.current) {
			playSound('playerJoin');
		}
		previousPlayersCountReference.current = currentCount;
	}, [connectionState, gameState.phase, gameState.players.length, playSound]);

	// Warn before browser/tab close when game is active
	useEffect(() => {
		const handleBeforeUnload = (event: BeforeUnloadEvent) => {
			if (isGameActive) {
				event.preventDefault();
			}
		};
		window.addEventListener('beforeunload', handleBeforeUnload);
		return () => window.removeEventListener('beforeunload', handleBeforeUnload);
	}, [isGameActive]);

	// Show error immediately for missing secret (before loading check)
	if (hasMissingSecret || (error && connectionState !== 'connected')) {
		const errorTitle = hasMissingSecret ? 'หมดเวลาเชื่อมต่อ' : 'เข้าไม่ได้';
		const errorMessage = hasMissingSecret ? 'ไม่พบสิทธิ์ผู้จัดของเกมนี้ ลองเปิดจากเครื่องและเบราว์เซอร์เดิม' : 'เชื่อมต่อในฐานะผู้จัดไม่ได้ เกมอาจจบไปแล้ว';

		return (
			<HostPageLayout variant="center">
				<div
					className="
						relative flex flex-col items-center rounded-3xl border border-line
						bg-white p-8 shadow-float
					"
				>
					<ShieldAlert className="mb-4 size-16 text-red" aria-hidden="true" />
					<h1 className="mb-2 text-3xl font-bold text-ink">{errorTitle}</h1>
					<p className="mb-6 max-w-md text-center text-lg text-ink-2">{errorMessage}</p>
					<Button asChild variant="link">
						<Link to="/host" viewTransition>
							กลับหน้าแรก
						</Link>
					</Button>
				</div>
			</HostPageLayout>
		);
	}

	if (connectionState === 'connecting') {
		return (
			<HostPageLayout variant="center">
				<div className="relative flex items-center justify-center">
					<Spinner />
				</div>
			</HostPageLayout>
		);
	}

	return (
		<HostPageLayout>
			<Helmet>
				<title>ผู้จัดเกม - กินถึงไหม ควิซ</title>
				{preloadBackgroundImage && <link rel="preload" as="image" href={preloadBackgroundImage} fetchPriority="low" />}
			</Helmet>
			{/* Sound toggle button - fixed position, responsive spacing */}
			<div className="fixed bottom-3 left-3 z-40 flex gap-2">
				<SoundToggle onToggle={handleAudioInit} />
				<MusicToggle onToggle={initAudio} />
			</div>

			<AnimatePresence mode="wait">
				<motion.main
					key={phaseGroup(gameState.phase)}
					initial={{ opacity: 0, scale: 0.9 }}
					animate={{ opacity: 1, scale: 1 }}
					exit={{ opacity: 0, scale: 0.95 }}
					transition={{ duration: 0.15, ease: 'easeOut' }}
					className="relative flex min-h-0 grow flex-col"
				>
					<HostGameProvider
						gameState={gameState}
						isAdvancing={isAdvancing}
						onStartGame={() => {
							handleAudioInit();
							startGame();
						}}
						onNextState={nextState}
						onRemovePlayer={removePlayer}
						onPlaySound={playSound}
						onPlayCountdownTick={playCountdownTick}
					>
						<Suspense
							fallback={
								<div className="flex grow items-center justify-center">
									<Spinner />
								</div>
							}
						>
							<HostGameContent />
						</Suspense>
					</HostGameProvider>
				</motion.main>
			</AnimatePresence>

			{/* Floating emojis from players */}
			<FloatingEmojis ref={floatingEmojisReference} />

			{/* Leave game confirmation dialog */}
			<AlertDialog open={blocker.state === 'blocked'}>
				<AlertDialogContent>
					<AlertDialogHeader>
						<AlertDialogTitle className="whitespace-nowrap text-red">ออกจากเกม?</AlertDialogTitle>
						<AlertDialogDescription>ต้องการออกจากเกมใช่ไหม</AlertDialogDescription>
					</AlertDialogHeader>
					<AlertDialogFooter>
						<AlertDialogCancel onClick={() => blocker.reset?.()}>อยู่ต่อ</AlertDialogCancel>
						<AlertDialogAction onClick={() => blocker.proceed?.()} variant="danger">
							ออกจากเกม
						</AlertDialogAction>
					</AlertDialogFooter>
				</AlertDialogContent>
			</AlertDialog>
		</HostPageLayout>
	);
}
