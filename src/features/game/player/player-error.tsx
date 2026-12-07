import type { LucideIcon } from 'lucide-react';

interface PlayerErrorProperties {
	icon: LucideIcon;
	title: string;
	description: string;
	children: React.ReactNode;
}

export function PlayerError({ icon: Icon, title, description, children }: PlayerErrorProperties) {
	return (
		<div
			className="
				flex w-full max-w-md flex-col items-center rounded-3xl border border-line
				bg-white p-6 text-center shadow-card
			"
		>
			<span className="flex size-16 items-center justify-center text-orange">
				<Icon className="size-8" aria-hidden="true" />
			</span>
			<h1 className="mt-4 text-2xl font-bold">{title}</h1>
			<p className="mt-2 mb-6 text-base text-ink-2">{description}</p>
			{children}
		</div>
	);
}
