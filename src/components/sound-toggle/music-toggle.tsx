import { Music } from 'lucide-react';

import { Button } from '@/components/button';
import { useSoundStore } from '@/lib/stores/sound-store';
import { cn } from '@/lib/utilities';

interface MusicToggleProperties {
	readonly className?: string;
	/** Runs on every press, e.g. to unlock audio in the browser */
	readonly onToggle?: () => void;
}

/** Background music on/off for the big screen; a slash over the note means off. */
export function MusicToggle({ className, onToggle }: MusicToggleProperties) {
	const musicOn = useSoundStore((state) => state.musicOn);
	const setMusicOn = useSoundStore((state) => state.setMusicOn);

	return (
		<Button
			variant="ghost"
			size="icon"
			aria-pressed={musicOn}
			aria-label={musicOn ? 'ปิดดนตรีพื้นหลัง' : 'เปิดดนตรีพื้นหลัง'}
			onClick={() => {
				setMusicOn(!musicOn);
				onToggle?.();
			}}
			className={cn(
				`
					relative rounded-full border border-line bg-muted shadow-md
					backdrop-blur-xs
				`,
				className,
			)}
		>
			<Music className={cn('size-5', musicOn ? 'text-ink' : 'text-ink-2')} aria-hidden="true" />
			{!musicOn && <span className="absolute h-0.5 w-6 rotate-45 rounded-full bg-ink-2" aria-hidden="true" />}
		</Button>
	);
}
