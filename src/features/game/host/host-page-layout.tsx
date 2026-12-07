import { cn } from '@/lib/utilities';

interface HostPageLayoutProperties {
	children: React.ReactNode;
	variant?: 'center' | 'game';
}

const variantStyles = {
	center: 'flex min-h-dvh items-center justify-center overflow-hidden p-4',
	game: 'flex h-dvh flex-col overflow-hidden',
};

/** Big-screen pages: cream background like the กินถึงไหม app. */
export function HostPageLayout({ children, variant = 'game' }: HostPageLayoutProperties) {
	return <div className={cn('relative isolate min-h-screen w-full bg-cream text-ink', variantStyles[variant])}>{children}</div>;
}
