import { AlertCircle, ArrowRight } from 'lucide-react';

import { Button } from '@/components/button';
import { useGameCode } from '@/features/game/hooks/use-game-code';
import { cn } from '@/lib/utilities';

/** Room code card: one big box for the code and one raised button. */
export function PlayerJoinGame() {
	const { value, errorMessage, isValidating, isComplete, inputReference, handleInputChange, handleJoin } = useGameCode();

	return (
		<form
			className="
				w-full max-w-md raised rounded-[28px] bg-white p-5 text-ink
				[--raised-edge:rgb(0_0_0/0.12)]
				sm:p-7
			"
			onSubmit={(event) => {
				event.preventDefault();
				void handleJoin();
			}}
		>
			<label htmlFor="room-code" className="block text-center text-base font-bold text-ink-2">
				รหัสห้องบนจอใหญ่
			</label>
			<input
				id="room-code"
				ref={inputReference}
				value={value}
				onChange={handleInputChange}
				// Always the full keyboard: rooms like "yala9" mix letters and numbers, and a number pad
				// opened on an empty box gives the phone no way to type letters.
				inputMode="text"
				enterKeyHint="go"
				placeholder="กรอกรหัส"
				autoFocus
				autoComplete="off"
				autoCorrect="off"
				autoCapitalize="characters"
				spellCheck={false}
				aria-invalid={!!errorMessage}
				aria-describedby={errorMessage ? 'room-code-error' : undefined}
				className={cn(
					`
						mt-2 h-20 w-full rounded-2xl border-2 border-line bg-cream px-4
						text-center font-numeric text-4xl font-extrabold tracking-[0.2em] text-ink
						uppercase
						placeholder:text-2xl placeholder:font-semibold placeholder:tracking-normal
						placeholder:text-ink-2/50 placeholder:normal-case
						focus:border-orange focus:bg-white focus:ring-4 focus:ring-orange/20
						focus:outline-none
					`,
					errorMessage && 'border-red bg-red-light',
				)}
			/>
			{errorMessage && (
				<p
					id="room-code-error"
					role="alert"
					className="
						mt-2 flex items-center justify-center gap-1.5 text-base font-semibold
						text-red
					"
				>
					<AlertCircle className="size-5" aria-hidden="true" />
					{errorMessage}
				</p>
			)}
			<Button type="submit" variant="dark" size="xl" className="mt-4 h-16 w-full text-xl" disabled={!isComplete || isValidating}>
				{isValidating ? 'กำลังตรวจรหัส...' : 'เข้าร่วม'}
				{!isValidating && <ArrowRight className="size-6" />}
			</Button>
		</form>
	);
}
