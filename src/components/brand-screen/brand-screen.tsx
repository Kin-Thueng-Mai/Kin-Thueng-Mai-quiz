import { motion } from 'motion/react';

import { cn } from '@/lib/utilities';

interface BrandScreenProperties {
	children: React.ReactNode;
	footer?: React.ReactNode;
	className?: string;
}

const spring = { type: 'spring', stiffness: 260, damping: 20 } as const;

/** Full-screen orange page with the กินถึงไหม ควิซ logo on one line: logo and card sit together in the middle. */
export function BrandScreen({ children, footer, className }: BrandScreenProperties) {
	return (
		<div
			className={cn(
				`
					relative isolate flex min-h-dvh w-full flex-col items-center justify-center
					overflow-hidden px-4 py-[4vh] text-white bg-pattern
				`,
				className,
			)}
		>
			<header className="flex flex-col items-center">
				<motion.img
					src="/images/mascot.png"
					alt=""
					initial={{ scale: 0, rotate: -12 }}
					animate={{ scale: 1, rotate: 0 }}
					transition={{ ...spring, delay: 0.05 }}
					className="size-[clamp(5.5rem,14vh,9rem)] drop-shadow-lg"
				/>
				<motion.p
					initial={{ y: 16, opacity: 0 }}
					animate={{ y: 0, opacity: 1 }}
					transition={{ ...spring, delay: 0.15 }}
					className="
						mt-1 wordmark text-[clamp(1.75rem,min(10.5vw,7.5vh),4.75rem)] leading-none
						whitespace-nowrap drop-shadow-sm
					"
				>
					กินถึงไหม <span className="text-[#ffe08a]">ควิซ</span>
				</motion.p>
			</header>

			<motion.main
				initial={{ y: 40, opacity: 0 }}
				animate={{ y: 0, opacity: 1 }}
				transition={{ ...spring, delay: 0.25 }}
				className="mt-[4vh] flex w-full justify-center"
			>
				{children}
			</motion.main>

			{footer && <footer className="absolute inset-x-0 bottom-[3vh] text-center">{footer}</footer>}
		</div>
	);
}
