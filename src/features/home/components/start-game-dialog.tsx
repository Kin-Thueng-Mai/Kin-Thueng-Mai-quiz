import { ListOrdered, Loader2, MousePointerClick, Music, Play, Shuffle, Timer, VolumeX } from 'lucide-react';
import { useState } from 'react';

import { Button } from '@/components/button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/dialog';
import { FoodAvatar } from '@/components/food-avatar';
import { toast } from '@/components/toast';
import { quizArt } from '@/features/home/quiz-art';
import { useViewTransitionNavigate } from '@/hooks/ui/use-view-transition-navigate';
import { useCreateGame } from '@/hooks/use-api';
import { useUserId } from '@/hooks/use-user-id';
import { useTurnstile } from '@/hooks/utils/use-turnstile';
import { useHostStore } from '@/lib/stores/host-store';
import { useSoundStore } from '@/lib/stores/sound-store';
import { cn } from '@/lib/utilities';

import type { Quiz, TestType } from '@shared/types';

type StartGameDialogProperties = {
	open: boolean;
	onOpenChange: (open: boolean) => void;
	selectedQuiz: Quiz | undefined;
};

const TIME_CHOICES = [10, 15, 20, 30, 45, 60] as const;
const TEST_TYPES: { value: TestType; label: string }[] = [
	{ value: 'pre', label: 'ก่อนอบรม' },
	{ value: 'post', label: 'หลังอบรม' },
	{ value: 'practice', label: 'เล่นทั่วไป' },
];
const TIME_KEY = 'kin-quiz-time-limit';
const CHOICE = 'h-13 rounded-2xl text-lg font-bold raised';
const CHOICE_ON_ORANGE = 'bg-orange text-white [--raised-edge:var(--color-orange-dark)]';
const CHOICE_ON_DARK = 'bg-ink text-white [--raised-edge:#1d140f]';
const CHOICE_OFF = 'border-2 border-line bg-white text-ink [--raised-edge:var(--color-line)] hover:bg-cream';
const CODE_PATTERN = /^[a-z0-9]{3,12}$/;
/** Shorter rounds on offer; only the ones smaller than the set are shown, next to "all". */
const COUNT_CHOICES = [5, 10, 15] as const;
/** How many bonus questions the system may pick at random; 'set' keeps the ones marked in the set. */
const BONUS_CHOICES = [0, 1, 2, 3] as const;
type BonusChoice = 'set' | (typeof BONUS_CHOICES)[number];

function readSavedTime(): number {
	const saved = Number(globalThis.localStorage?.getItem(TIME_KEY));
	return TIME_CHOICES.find((choice) => choice === saved) ?? 30;
}

export function StartGameDialog({ open, onOpenChange, selectedQuiz }: StartGameDialogProperties) {
	const navigate = useViewTransitionNavigate();
	const addSecret = useHostStore((s) => s.addSecret);
	const autoAdvance = useHostStore((s) => s.autoAdvance);
	const setAutoAdvance = useHostStore((s) => s.setAutoAdvance);
	const { token: turnstileToken, resetToken, TurnstileWidget } = useTurnstile();
	const { userId } = useUserId();
	const [timeLimitSec, setTimeLimitSec] = useState(readSavedTime);
	const [code, setCode] = useState('');
	const [testType, setTestType] = useState<TestType>('practice');
	const [questionCount, setQuestionCount] = useState<number | undefined>();
	const [shuffle, setShuffle] = useState(false);
	const [bonus, setBonus] = useState<BonusChoice>('set');
	const musicOn = useSoundStore((state) => state.musicOn);
	const setMusicOn = useSoundStore((state) => state.setMusicOn);

	const createGameMutation = useCreateGame();
	const isGameStarting = createGameMutation.isPending;
	const isCodeValid = code === '' || CODE_PATTERN.test(code);

	const handleStartGame = () => {
		if (isGameStarting || !selectedQuiz || !isCodeValid) return;
		if (!turnstileToken) {
			toast.error('รอระบบตรวจสอบสักครู่');
			return;
		}
		globalThis.localStorage?.setItem(TIME_KEY, String(timeLimitSec));

		createGameMutation.mutate(
			{
				header: { 'x-user-id': userId, 'x-turnstile-token': turnstileToken },
				json: {
					quizId: selectedQuiz.id,
					timeLimitSec,
					testType,
					...(code ? { code } : {}),
					...(questionCount ? { questionCount } : {}),
					...(shuffle ? { shuffle } : {}),
					...(bonus === 'set' ? {} : { bonusCount: bonus }),
				},
			},
			{
				onSuccess: (result) => {
					if (result.success && result.data?.id && result.data.hostSecret) {
						addSecret(result.data.id, result.data.hostSecret);
						onOpenChange(false);
						navigate(`/host/${result.data.id}`);
						return;
					}
					resetToken();
					const message = 'error' in result && typeof result.error === 'string' ? result.error : 'เปิดห้องไม่สำเร็จ ลองอีกครั้ง';
					toast.error(message);
				},
				onError: (error) => {
					console.error(error);
					toast.error('เปิดห้องไม่สำเร็จ ลองอีกครั้ง');
					resetToken();
				},
			},
		);
	};

	if (!selectedQuiz) return;

	const total = selectedQuiz.questions.length;
	const countChoices = COUNT_CHOICES.filter((count) => count < total);
	const playCount = questionCount ?? total;
	const setBonusCount = selectedQuiz.questions.filter((question) => question.isDoublePoints).length;
	const changesQuestions = shuffle || playCount < total;

	return (
		<Dialog
			open={open}
			onOpenChange={(nextOpen) => {
				if (!nextOpen && isGameStarting) return;
				onOpenChange(nextOpen);
			}}
		>
			<DialogContent
				className="
					max-h-[calc(100dvh-2rem)] overflow-y-auto rounded-[28px] border-0 p-0
					sm:max-w-lg
				"
			>
				<div
					className="
						flex flex-col gap-5 p-6
						sm:p-7
					"
				>
					<DialogHeader className="flex-row items-center gap-4 text-left">
						<FoodAvatar avatar={quizArt(selectedQuiz.id)} size={60} />
						<div className="min-w-0">
							<DialogTitle className="truncate text-2xl font-extrabold text-ink">{selectedQuiz.title}</DialogTitle>
							<DialogDescription className="text-base text-ink-2">{total} ข้อ ตั้งค่าแล้วเปิดห้อง</DialogDescription>
						</div>
					</DialogHeader>

					<fieldset>
						<legend className="mb-2 text-base font-bold text-ink-2">รอบนี้คือ</legend>
						<div className="grid grid-cols-3 gap-2.5" role="radiogroup">
							{TEST_TYPES.map((item) => (
								<button
									key={item.value}
									type="button"
									role="radio"
									aria-checked={testType === item.value}
									onClick={() => setTestType(item.value)}
									className={cn(CHOICE, testType === item.value ? CHOICE_ON_ORANGE : CHOICE_OFF)}
								>
									{item.label}
								</button>
							))}
						</div>
					</fieldset>

					<fieldset>
						<legend className="mb-2 text-base font-bold text-ink-2">เวลาต่อข้อ (วินาที)</legend>
						<div className="grid grid-cols-6 gap-2" role="radiogroup">
							{TIME_CHOICES.map((seconds) => (
								<button
									key={seconds}
									type="button"
									role="radio"
									aria-label={`${seconds} วินาที`}
									aria-checked={timeLimitSec === seconds}
									onClick={() => setTimeLimitSec(seconds)}
									className={cn(CHOICE, 'font-numeric', timeLimitSec === seconds ? CHOICE_ON_DARK : CHOICE_OFF)}
								>
									{seconds}
								</button>
							))}
						</div>
					</fieldset>

					{countChoices.length > 0 && (
						<fieldset>
							<legend className="mb-2 text-base font-bold text-ink-2">เล่นกี่ข้อ</legend>
							<div className="grid grid-cols-4 gap-2" role="radiogroup">
								{[...countChoices, total].map((count) => {
									const isAll = count === total;
									const selected = isAll ? playCount === total : questionCount === count;
									return (
										<button
											key={count}
											type="button"
											role="radio"
											aria-checked={selected}
											onClick={() => setQuestionCount(isAll ? undefined : count)}
											className={cn(CHOICE, 'font-numeric', selected ? CHOICE_ON_DARK : CHOICE_OFF)}
										>
											{isAll ? `ทั้งหมด ${total}` : count}
										</button>
									);
								})}
							</div>
						</fieldset>
					)}

					{total > 1 && (
						<fieldset>
							<legend className="mb-2 text-base font-bold text-ink-2">ลำดับข้อ</legend>
							<div className="grid grid-cols-2 gap-2.5" role="radiogroup">
								{[
									{ on: false, label: 'ตามชุด', Icon: ListOrdered },
									{ on: true, label: 'สุ่มข้อ', Icon: Shuffle },
								].map(({ on, label, Icon }) => (
									<button
										key={label}
										type="button"
										role="radio"
										aria-checked={shuffle === on}
										onClick={() => setShuffle(on)}
										className={cn(CHOICE, 'flex items-center justify-center gap-2', shuffle === on ? CHOICE_ON_DARK : CHOICE_OFF)}
									>
										<Icon className="size-5" aria-hidden="true" />
										{label}
									</button>
								))}
							</div>
							<p className={cn('mt-1.5 text-sm', changesQuestions && testType !== 'practice' ? 'font-semibold text-red' : 'text-ink-2')}>
								{changesQuestions && testType !== 'practice'
									? 'ก่อนและหลังอบรม ควรใช้ข้อชุดเดียวกัน'
									: shuffle
										? `สุ่ม ${playCount} ข้อจากทั้งหมด ${total} ข้อ`
										: playCount < total
											? `ข้อ 1 ถึง ${playCount}`
											: 'เล่นทุกข้อตามลำดับ'}
							</p>
						</fieldset>
					)}

					<fieldset>
						<legend className="mb-2 text-base font-bold text-ink-2">ข้อโบนัส คะแนน 2 เท่า</legend>
						<div className="grid grid-cols-5 gap-2" role="radiogroup">
							{(['set', ...BONUS_CHOICES] as const).map((choice) => (
								<button
									key={choice}
									type="button"
									role="radio"
									aria-checked={bonus === choice}
									aria-label={choice === 'set' ? `ตามชุด ${setBonusCount} ข้อ` : choice === 0 ? 'ไม่มีข้อโบนัส' : `สุ่ม ${choice} ข้อ`}
									onClick={() => setBonus(choice)}
									className={cn(CHOICE, 'font-numeric', bonus === choice ? CHOICE_ON_DARK : CHOICE_OFF)}
								>
									{choice === 'set' ? 'ตามชุด' : choice === 0 ? 'ไม่มี' : choice}
								</button>
							))}
						</div>
						<p className="mt-1.5 text-sm text-ink-2">
							{bonus === 'set'
								? `ใช้ข้อที่ตั้งไว้ในชุด ${setBonusCount} ข้อ`
								: bonus === 0
									? 'ไม่มีข้อโบนัส'
									: `ระบบสุ่มข้อโบนัส ${Math.min(bonus, playCount)} ข้อ`}
						</p>
					</fieldset>

					<fieldset>
						<legend className="mb-2 text-base font-bold text-ink-2">ไปหน้าอันดับและข้อถัดไป</legend>
						<div className="grid grid-cols-2 gap-2.5" role="radiogroup">
							{[
								{ on: false, label: 'กดเอง', Icon: MousePointerClick },
								{ on: true, label: 'อัตโนมัติ', Icon: Timer },
							].map(({ on, label, Icon }) => (
								<button
									key={label}
									type="button"
									role="radio"
									aria-checked={autoAdvance === on}
									onClick={() => setAutoAdvance(on)}
									className={cn(CHOICE, 'flex items-center justify-center gap-2', autoAdvance === on ? CHOICE_ON_DARK : CHOICE_OFF)}
								>
									<Icon className="size-5" aria-hidden="true" />
									{label}
								</button>
							))}
						</div>
						<p className="mt-1.5 text-sm text-ink-2">{autoAdvance ? 'รอ 5 วินาทีแล้วไปต่อเอง กดก่อนได้' : 'ผู้จัดกดไปต่อเอง'}</p>
					</fieldset>

					<fieldset>
						<legend className="mb-2 text-base font-bold text-ink-2">ดนตรีพื้นหลัง</legend>
						<div className="grid grid-cols-2 gap-2.5" role="radiogroup">
							{[
								{ on: false, label: 'ไม่เปิด', Icon: VolumeX },
								{ on: true, label: 'เปิด', Icon: Music },
							].map(({ on, label, Icon }) => (
								<button
									key={label}
									type="button"
									role="radio"
									aria-checked={musicOn === on}
									onClick={() => setMusicOn(on)}
									className={cn(CHOICE, 'flex items-center justify-center gap-2', musicOn === on ? CHOICE_ON_DARK : CHOICE_OFF)}
								>
									<Icon className="size-5" aria-hidden="true" />
									{label}
								</button>
							))}
						</div>
						<p className="mt-1.5 text-sm text-ink-2">เสียงนับเวลาและเสียงประกอบยังมีเสมอ</p>
					</fieldset>

					<div>
						<label htmlFor="room-code-setting" className="mb-2 block text-base font-bold text-ink-2">
							รหัสห้อง (ไม่ใส่ก็ได้)
						</label>
						<input
							id="room-code-setting"
							value={code}
							onChange={(event) =>
								setCode(
									event.target.value
										.toLowerCase()
										.replaceAll(/[^a-z0-9]/g, '')
										.slice(0, 12),
								)
							}
							placeholder="เช่น yala9 หรือ 2512"
							autoComplete="off"
							autoCapitalize="off"
							spellCheck={false}
							aria-invalid={!isCodeValid}
							className={cn(
								`
									h-12 w-full rounded-2xl border border-line bg-cream px-4 text-lg
									font-semibold tracking-widest text-ink uppercase
									placeholder:tracking-normal placeholder:text-ink-2/60
									placeholder:normal-case
									focus:border-orange focus:bg-white focus:ring-2 focus:ring-orange/25
									focus:outline-none
								`,
								!isCodeValid && 'border-red bg-red-light',
							)}
						/>
						<p className={cn('mt-1.5 text-sm', isCodeValid ? 'text-ink-2' : 'font-semibold text-red')}>
							{isCodeValid ? 'ตัวเลขหรืออักษรอังกฤษ 3-12 ตัว ไม่ใส่ระบบจะสุ่มเลข 6 หลัก' : 'ต้องมีอย่างน้อย 3 ตัว'}
						</p>
					</div>

					<TurnstileWidget className="flex justify-center" />

					<Button
						onClick={handleStartGame}
						disabled={isGameStarting || !turnstileToken || !isCodeValid}
						variant="accent"
						size="xl"
						className="h-16 w-full text-xl"
					>
						{isGameStarting ? <Loader2 className="size-5 animate-spin" /> : <Play className="size-5" />}
						เปิดห้องเกม
					</Button>
				</div>
			</DialogContent>
		</Dialog>
	);
}
