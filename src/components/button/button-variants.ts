import { cva } from 'class-variance-authority';

/** Buttons in the กินถึงไหม ควิซ style: raised with a solid bottom edge, pressed down on tap. */
export const buttonVariants = cva(
	`
		inline-flex cursor-pointer items-center justify-center gap-2 rounded-2xl
		text-sm font-bold whitespace-nowrap outline-hidden select-none
		focus-visible:ring-2 focus-visible:ring-orange/40 focus-visible:ring-offset-2
		focus-visible:ring-offset-cream
		disabled:pointer-events-none disabled:opacity-45
	`,
	{
		variants: {
			variant: {
				default: `
					raised border-2 border-line bg-white text-ink
					[--raised-edge:var(--color-line)]
					hover:bg-cream
				`,
				white: `
					raised bg-white text-ink [--raised-edge:rgb(0_0_0/0.18)]
					hover:bg-cream
				`,
				accent: `
					raised bg-orange text-white [--raised-edge:var(--color-orange-dark)]
					hover:brightness-105
				`,
				danger: `
					raised bg-red text-white [--raised-edge:var(--color-red-dark)]
					hover:brightness-105
				`,
				dark: `
					raised bg-ink text-white [--raised-edge:#1d140f]
					hover:bg-zinc
				`,
				subtle: `
					bg-surface-2 text-ink
					hover:bg-line
				`,
				ghost: `
					text-ink-2
					hover:bg-surface-2 hover:text-ink
				`,
				link: `
					text-orange underline-offset-4
					hover:underline
				`,
				'dark-default': `
					raised border-2 border-line bg-white text-ink
					[--raised-edge:var(--color-line)]
					hover:bg-cream
				`,
				'dark-accent': `
					raised bg-orange text-white [--raised-edge:var(--color-orange-dark)]
					hover:brightness-105
				`,
				'dark-subtle': `
					bg-surface-2 text-ink
					hover:bg-line
				`,
				'dark-ghost': `
					text-ink-2
					hover:bg-surface-2 hover:text-ink
				`,
			},
			size: {
				default: 'h-11 px-4',
				sm: 'h-9 rounded-xl px-3 text-xs',
				lg: 'h-12 px-6 text-base',
				xl: 'h-14 px-8 text-lg',
				icon: 'size-11 p-0',
			},
		},
		compoundVariants: [{ variant: 'link', class: 'h-auto p-0' }],
		defaultVariants: {
			variant: 'default',
			size: 'default',
		},
	},
);
