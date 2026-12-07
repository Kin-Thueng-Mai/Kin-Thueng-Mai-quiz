interface HomeFooterProperties {
	onMusicCreditsClick: () => void;
	onSyncDevicesClick: () => void;
}

const LINK = 'text-ink-2 underline-offset-4 transition-colors hover:text-orange-dark hover:underline';

/** One small line of links at the bottom of the host pages. */
export function HomeFooter({ onMusicCreditsClick, onSyncDevicesClick }: HomeFooterProperties) {
	return (
		<footer
			className="
				flex flex-wrap items-center justify-center gap-x-5 gap-y-1 px-4 py-3 text-xs
			"
		>
			<a href="https://github.com/TimoWilhelm/timoot" target="_blank" rel="noopener noreferrer" className={LINK}>
				ต้นฉบับ Timoot (MIT)
			</a>
			<button type="button" onClick={onMusicCreditsClick} className={LINK}>
				เครดิตเพลง
			</button>
			<button type="button" onClick={onSyncDevicesClick} className={LINK}>
				ซิงก์อุปกรณ์
			</button>
		</footer>
	);
}
