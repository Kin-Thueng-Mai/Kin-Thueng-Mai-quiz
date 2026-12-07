import { BrandScreen } from '@/components/brand-screen';

interface PlayerPageLayoutProperties {
	children: React.ReactNode;
	/** brand: orange entry screens (code, notices); plain: cream form page (name); game: full screen while playing */
	variant?: 'brand' | 'plain' | 'game';
}

export function PlayerPageLayout({ children, variant = 'brand' }: PlayerPageLayoutProperties) {
	if (variant === 'brand') {
		return (
			<div className="fixed inset-0 overflow-y-auto overscroll-none" data-player-mode="true">
				<BrandScreen>{children}</BrandScreen>
			</div>
		);
	}
	if (variant === 'plain') {
		return (
			<div className="fixed inset-0 overflow-y-auto overscroll-none bg-cream text-ink" data-player-mode="true">
				{children}
			</div>
		);
	}
	return (
		<div
			className="
				fixed inset-0 isolate flex w-full flex-col overflow-hidden overscroll-none
				bg-cream text-ink
			"
			data-player-mode="true"
		>
			{children}
		</div>
	);
}
