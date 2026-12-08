import { ClipboardList, LayoutGrid, MessageSquareText } from 'lucide-react';
import { Link } from 'react-router-dom';

import { cn } from '@/lib/utilities';

/** Orange bar on the host pages: logo plus the host sections. */
export function HostTopBar({ active }: { active: 'quizzes' | 'results' | 'evaluations' }) {
	const items = [
		{ key: 'quizzes', to: '/host', label: 'ชุดคำถาม', Icon: LayoutGrid },
		{ key: 'results', to: '/results', label: 'ผลการทดสอบ', Icon: ClipboardList },
		{ key: 'evaluations', to: '/evaluations', label: 'แบบประเมิน', Icon: MessageSquareText },
	] as const;
	return (
		<header className="bg-orange text-white">
			<div className="mx-auto flex max-w-6xl items-center gap-3 px-4 py-3">
				<Link to="/host" viewTransition className="flex items-center gap-2">
					<img src="/images/mascot.png" alt="" className="size-11" />
					<span
						className="
							wordmark text-xl whitespace-nowrap
							sm:text-2xl
						"
					>
						กินถึงไหม <span className="text-[#ffe08a]">ควิซ</span>
					</span>
				</Link>
				<nav className="ml-auto flex gap-1" aria-label="เมนูผู้จัด">
					{items.map(({ key, to, label, Icon }) => (
						<Link
							key={key}
							to={to}
							viewTransition
							aria-current={active === key ? 'page' : undefined}
							className={cn(
								`
									flex items-center gap-2 rounded-2xl px-4 py-2 text-base font-semibold
									transition-colors
								`,
								active === key ? 'bg-white text-orange-dark' : 'text-white/90 hover:bg-white/15',
							)}
						>
							<Icon className="size-5" aria-hidden="true" />
							<span
								className="
									sr-only
									sm:not-sr-only
								"
							>
								{label}
							</span>
						</Link>
					))}
				</nav>
			</div>
		</header>
	);
}
