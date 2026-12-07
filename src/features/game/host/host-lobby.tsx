import { Check, Copy, Play, WifiOff, X } from 'lucide-react';
import { motion } from 'motion/react';
import { useLayoutEffect, useRef, useState } from 'react';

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
import { FoodAvatar } from '@/components/food-avatar';
import { QRCode } from '@/features/game/host/components/qr-code';
import { useHostGameContext } from '@/features/game/host/host-game-context';
import { cn } from '@/lib/utilities';

interface LobbyPlayer {
	id: string;
	name: string;
	avatar?: string;
	offline?: boolean;
}

/** One player in the lobby grid; grey while their phone is not connected. A click asks to remove them. */
function PlayerChip({ player, onRemove }: { player: LobbyPlayer; onRemove: () => void }) {
	return (
		<motion.button
			type="button"
			onClick={onRemove}
			aria-label={player.offline ? `นำ ${player.name} ออก (หลุดอยู่)` : `นำ ${player.name} ออก`}
			initial={{ scale: 0.6, opacity: 0 }}
			animate={{ scale: 1, opacity: 1 }}
			transition={{ type: 'spring', stiffness: 400, damping: 22 }}
			className={cn(
				`
					group flex h-14 min-w-0 items-center gap-2 rounded-2xl pr-3 pl-2 text-left
					transition-colors
					hover:bg-red-light
				`,
				player.offline ? 'bg-surface-2 text-ink-2' : 'bg-white raised-sm',
			)}
		>
			<span className={cn('shrink-0', player.offline && 'opacity-40 grayscale')}>
				<FoodAvatar avatar={player.avatar} size={38} />
			</span>
			<span className="min-w-0 grow truncate text-lg font-bold">{player.name}</span>
			{player.offline && (
				<WifiOff
					className="
						size-4 shrink-0
						group-hover:hidden
					"
					aria-hidden="true"
				/>
			)}
			<X
				className="
					size-4 shrink-0 text-red opacity-0 transition-opacity
					group-hover:opacity-100
				"
				aria-hidden="true"
			/>
		</motion.button>
	);
}

const CHIP_HEIGHT = 56;
const CHIP_MIN_WIDTH = 220;
const CHIP_GAP = 10;

/** How many chips fit in the box without scrolling. */
function useChipCapacity() {
	const reference = useRef<HTMLDivElement>(null);
	const [capacity, setCapacity] = useState(24);
	useLayoutEffect(() => {
		const element = reference.current;
		if (!element) return;
		const observer = new ResizeObserver(([entry]) => {
			const { width, height } = entry.contentRect;
			const columns = Math.max(1, Math.floor((width + CHIP_GAP) / (CHIP_MIN_WIDTH + CHIP_GAP)));
			const rows = Math.max(1, Math.floor((height + CHIP_GAP) / (CHIP_HEIGHT + CHIP_GAP)));
			setCapacity(columns * rows);
		});
		observer.observe(element);
		return () => observer.disconnect();
	}, []);
	return { reference, capacity };
}

export function HostLobby() {
	const { gameState, onStartGame, onRemovePlayer } = useHostGameContext();
	const { players, gameId } = gameState;
	const offlineCount = players.filter((player) => player.offline).length;
	const joinUrl = `${globalThis.location.origin}/play?gameId=${gameId}`;
	const site = globalThis.location.host;
	const [copied, setCopied] = useState(false);
	const [playerToRemove, setPlayerToRemove] = useState<LobbyPlayer | undefined>();
	const { reference: gridReference, capacity } = useChipCapacity();
	const newestFirst = players.toReversed();
	const hasMore = newestFirst.length > capacity;
	const shown = hasMore ? newestFirst.slice(0, capacity - 1) : newestFirst;

	const copyToClipboard = async () => {
		await navigator.clipboard.writeText(joinUrl);
		setCopied(true);
		setTimeout(() => setCopied(false), 2000);
	};

	return (
		<div className="flex h-full min-h-0">
			{/* Join panel: site, big room code, QR */}
			<section
				className="
					flex w-[36%] max-w-[680px] shrink-0 flex-col items-center justify-center
					gap-[1.6vh] px-[2.5vw] py-[3vh] text-white bg-pattern
				"
			>
				<p
					className="
						wordmark text-[clamp(1.8rem,3vw,3.4rem)] leading-none whitespace-nowrap
					"
				>
					กินถึงไหม <span className="text-[#ffe08a]">ควิซ</span>
				</p>
				{/* Sized from the panel width and the text length, so a long address or a 6-digit code never wraps or spills. */}
				<div className="@container w-full text-center">
					<p className="text-[clamp(0.95rem,1.3vw,1.5rem)] text-white/85">เข้าที่</p>
					<p
						className="leading-tight font-bold whitespace-nowrap"
						style={{ fontSize: `min(2rem, calc(100cqw / ${Math.max(site.length, 10) * 0.56}))` }}
					>
						{site}
					</p>
				</div>
				<div
					className="
						@container w-full raised rounded-[28px] bg-white px-4 py-[1.6vh]
						text-center text-ink [--raised-edge:rgb(0_0_0/0.14)]
					"
				>
					<p className="text-[clamp(1rem,1.4vw,1.6rem)] font-bold text-ink-2">รหัสห้อง</p>
					<p
						className="
							font-numeric leading-none font-extrabold tracking-[0.04em]
							whitespace-nowrap uppercase
						"
						style={{ fontSize: `min(8.5rem, 14vh, calc(100cqw / ${Math.max(gameId.length, 4) * 0.74}))` }}
					>
						{gameId}
					</p>
				</div>
				{/* The QR takes all the height left, as a square that fits both ways, so the back rows can scan it. */}
				<div
					className="
						@container-size flex min-h-[120px] w-full grow items-center justify-center
					"
				>
					<div
						className="
							size-[min(100cqw,calc(100cqh-8px))] raised rounded-3xl bg-white p-[3%]
							[--raised-edge:rgb(0_0_0/0.14)]
						"
					>
						<QRCode value={joinUrl} size={512} fill />
					</div>
				</div>
				<button
					type="button"
					onClick={copyToClipboard}
					className="
						flex items-center gap-2 text-base font-semibold text-white/90
						hover:text-white
					"
				>
					{copied ? <Check className="size-4" aria-hidden="true" /> : <Copy className="size-4" aria-hidden="true" />}
					{copied ? 'คัดลอกลิงก์แล้ว' : 'สแกน หรือคัดลอกลิงก์'}
				</button>
			</section>

			{/* Count, start and players */}
			<section className="flex min-w-0 grow flex-col gap-[2.5vh] px-[2.5vw] py-[3vh]" aria-label="รายชื่อผู้เล่น">
				<div className="flex shrink-0 items-center gap-4">
					<p className="flex items-baseline gap-3">
						<span
							className="
								font-numeric text-[clamp(3rem,5vw,6rem)] leading-none font-extrabold
								text-orange tabular-nums
							"
						>
							{players.length}
						</span>
						<span className="text-[clamp(1.3rem,2vw,2.4rem)] font-bold">คนในห้อง</span>
					</p>
					{offlineCount > 0 && (
						<p
							className="
								flex items-center gap-2 text-[clamp(1rem,1.5vw,1.7rem)] font-bold
								text-ink-2
							"
						>
							<WifiOff className="size-[1.1em] shrink-0" aria-hidden="true" />
							ออนไลน์ {players.length - offlineCount} จาก {players.length} คน
						</p>
					)}
					<Button
						onClick={onStartGame}
						variant="dark"
						size="xl"
						className="
							ml-auto h-[clamp(3.5rem,8vh,6rem)] px-12 text-[clamp(1.3rem,2vw,2.4rem)]
						"
						disabled={players.length === 0}
					>
						{players.length === 0 ? 'รอผู้เล่น' : 'เริ่มเกม'}
						<Play className="size-[1.1em]" />
					</Button>
				</div>

				<div ref={gridReference} className="min-h-0 grow overflow-hidden">
					{players.length === 0 ? (
						<div
							className="
								flex h-full flex-col items-center justify-center gap-4 text-center
							"
						>
							<img src="/images/mascot.png" alt="" className="size-[clamp(8rem,22vh,14rem)]" />
							<p className="text-[clamp(1.4rem,2.4vw,2.6rem)] font-bold text-ink-2">รอผู้เล่นกรอกรหัสห้อง</p>
						</div>
					) : (
						<div
							className="
								grid grid-cols-[repeat(auto-fill,minmax(220px,1fr))] content-start
								gap-2.5
							"
						>
							{shown.map((player) => (
								<PlayerChip key={player.id} player={player} onRemove={() => setPlayerToRemove(player)} />
							))}
							{hasMore && (
								<div
									className="
										flex h-14 items-center rounded-2xl bg-surface-2 px-4 text-lg font-bold
										text-ink-2
									"
								>
									และอีก {newestFirst.length - shown.length} คน
								</div>
							)}
						</div>
					)}
				</div>
			</section>

			<AlertDialog open={playerToRemove !== undefined} onOpenChange={(open) => !open && setPlayerToRemove(undefined)}>
				<AlertDialogContent>
					<AlertDialogHeader>
						<AlertDialogTitle className="text-xl font-bold text-red">นำผู้เล่นออก?</AlertDialogTitle>
						<AlertDialogDescription className="text-base text-ink">
							ต้องการนำ <span className="font-bold">{playerToRemove?.name}</span> ออกจากเกมใช่ไหม
						</AlertDialogDescription>
					</AlertDialogHeader>
					<AlertDialogFooter>
						<AlertDialogCancel>ยกเลิก</AlertDialogCancel>
						<AlertDialogAction
							variant="danger"
							onClick={() => {
								if (playerToRemove) onRemovePlayer(playerToRemove.id);
								setPlayerToRemove(undefined);
							}}
						>
							นำออก
						</AlertDialogAction>
					</AlertDialogFooter>
				</AlertDialogContent>
			</AlertDialog>
		</div>
	);
}
