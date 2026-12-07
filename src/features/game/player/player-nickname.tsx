import { AlertCircle, ChevronLeft, Shuffle } from 'lucide-react';
import { motion } from 'motion/react';
import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';

import { Button } from '@/components/button';
import { FoodAvatar } from '@/components/food-avatar';
import { fullName, useProfileStore } from '@/lib/stores/profile-store';
import { cn } from '@/lib/utilities';
import { AVATARS } from '@shared/avatars';
import { LIMITS, nicknameSchema } from '@shared/validation';

interface PlayerNicknameProperties {
	onJoin: (name: string, avatar: string) => void;
	isLoading: boolean;
}

const inputClass = `
	h-14 w-full rounded-2xl border-2 border-line bg-white px-4 text-xl font-semibold text-ink
	placeholder:font-normal placeholder:text-ink-2/50
	focus:border-orange focus:ring-4 focus:ring-orange/20 focus:outline-none
`;

/** Real first and last name (kept for pre-test and post-test records) plus a food picture. */
export function PlayerNickname({ onJoin, isLoading }: PlayerNicknameProperties) {
	const { avatar, firstName: savedFirst, lastName: savedLast, setAvatar, setName, shuffleAvatar } = useProfileStore();
	const [firstName, setFirstName] = useState(savedFirst);
	const [lastName, setLastName] = useState(savedLast);
	const [touched, setTouched] = useState(false);
	const [searchParameters] = useSearchParams();
	const roomCode = searchParameters.get('gameId');

	const name = fullName(firstName, lastName);
	const check = nicknameSchema.safeParse(name);
	const isComplete = firstName.trim().length > 0 && lastName.trim().length > 0 && check.success;
	const error = touched && !isComplete ? (check.success ? 'กรอกทั้งชื่อและนามสกุล' : check.error.issues[0]?.message) : undefined;

	return (
		<form
			className="
				mx-auto flex min-h-dvh w-full max-w-md flex-col gap-4 px-4 pt-4
				pb-[max(env(safe-area-inset-bottom),16px)] text-ink
			"
			onSubmit={(event) => {
				event.preventDefault();
				setTouched(true);
				if (!isComplete || isLoading) return;
				setName(firstName, lastName);
				onJoin(name, avatar);
			}}
		>
			<Link to="/" viewTransition className="flex items-center gap-1 self-start text-sm font-bold text-ink-2">
				<ChevronLeft className="size-5" aria-hidden="true" />
				{roomCode ? `ห้อง ${roomCode.toUpperCase()}` : 'กลับ'}
			</Link>

			<div>
				<h1 className="text-3xl font-extrabold">ชื่อของคุณ</h1>
				<p className="text-base text-ink-2">ใช้ชื่อจริง เพื่อเทียบผลก่อนกับหลังอบรมเท่านั้น</p>
			</div>

			<div className="flex items-center gap-4">
				<motion.div
					key={avatar}
					initial={{ scale: 0.6, rotate: -15 }}
					animate={{ scale: 1, rotate: 0 }}
					transition={{ type: 'spring', stiffness: 380, damping: 15 }}
				>
					<FoodAvatar avatar={avatar} size={96} />
				</motion.div>
				<div className="flex min-w-0 grow flex-col gap-2">
					<Button type="button" variant="default" className="w-full" onClick={shuffleAvatar} disabled={isLoading}>
						<Shuffle className="size-5" />
						สุ่มรูป
					</Button>
					<p className="text-sm text-ink-2">หรือแตะเลือกด้านล่าง</p>
				</div>
			</div>

			<div className="-mx-4 flex gap-1 overflow-x-auto px-4 pb-1" role="radiogroup" aria-label="เลือกรูปโปรไฟล์">
				{AVATARS.map((item) => (
					<button
						key={item.id}
						type="button"
						role="radio"
						aria-checked={item.id === avatar}
						aria-label={item.label}
						onClick={() => setAvatar(item.id)}
						disabled={isLoading}
						className={cn(
							'shrink-0 rounded-2xl p-1.5 transition-colors',
							item.id === avatar ? 'bg-brand-soft ring-2 ring-orange' : 'hover:bg-surface-2',
						)}
					>
						<FoodAvatar avatar={item.id} size={40} />
					</button>
				))}
			</div>

			<div className="flex flex-col gap-3">
				<div>
					<label htmlFor="first-name" className="mb-1 block text-sm font-bold text-ink-2">
						ชื่อ
					</label>
					<input
						id="first-name"
						value={firstName}
						onChange={(event) => setFirstName(event.target.value)}
						placeholder="เช่น สมศรี"
						autoComplete="given-name"
						maxLength={LIMITS.NICKNAME_MAX}
						className={inputClass}
						disabled={isLoading}
					/>
				</div>
				<div>
					<label htmlFor="last-name" className="mb-1 block text-sm font-bold text-ink-2">
						นามสกุล
					</label>
					<input
						id="last-name"
						value={lastName}
						onChange={(event) => setLastName(event.target.value)}
						placeholder="เช่น ใจงาม"
						autoComplete="family-name"
						maxLength={LIMITS.NICKNAME_MAX}
						className={inputClass}
						disabled={isLoading}
					/>
				</div>
			</div>

			{error && (
				<p role="alert" className="flex items-center gap-1.5 text-base font-semibold text-red">
					<AlertCircle className="size-5" aria-hidden="true" />
					{error}
				</p>
			)}

			<div className="grow" />
			<Button type="submit" variant="accent" size="xl" className="h-16 w-full text-xl" disabled={isLoading}>
				{isLoading ? 'กำลังเข้าร่วม...' : 'เข้าเกม'}
			</Button>
		</form>
	);
}
