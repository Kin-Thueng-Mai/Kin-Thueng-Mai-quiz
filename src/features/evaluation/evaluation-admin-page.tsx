import { Copy, RefreshCw } from 'lucide-react';
import { useState } from 'react';
import { Helmet } from 'react-helmet-async';

import { Button } from '@/components/button';
import { Input } from '@/components/input';
import { toast } from '@/components/toast';
import { QRCode } from '@/features/game/host/components/qr-code';
import { HostTopBar } from '@/features/home/components/host-top-bar';
import { useCreateTraining, useSetTrainingStatus, useTrainingSessions } from '@/hooks/use-api';
import { cn } from '@/lib/utilities';
import { EVALUATION_LIMITS, createTrainingSchema } from '@shared/evaluation';

import { EvaluationResults } from './evaluation-results';

import type { TrainingSession, TrainingStatus } from '@shared/evaluation';

const CARD = 'rounded-3xl border-2 border-line bg-white p-5 raised-sm [--raised-edge:var(--color-line)]';

const STATUS: Record<TrainingStatus, { label: string; style: string }> = {
	draft: { label: 'ยังไม่เปิด', style: 'bg-surface-2 text-ink-2' },
	open: { label: 'เปิดรับคำตอบ', style: 'bg-green-light text-green-dark' },
	closed: { label: 'ปิดแล้ว', style: 'bg-blue-light text-blue-dark' },
};

function StatusBadge({ status }: { status: TrainingStatus }) {
	return <span className={cn('rounded-full px-3 py-0.5 text-sm font-bold', STATUS[status].style)}>{STATUS[status].label}</span>;
}

function NewTrainingForm({ onCreated }: { onCreated: (trainingId: string) => void }) {
	const create = useCreateTraining();
	const [error, setError] = useState<string>();

	const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
		event.preventDefault();
		const form = event.currentTarget;
		const data = new FormData(form);
		const expected = String(data.get('expected') ?? '');
		const training = createTrainingSchema.safeParse({
			name: data.get('name'),
			date: data.get('date'),
			venue: data.get('venue'),
			expectedAttendees: expected ? Number(expected) : undefined,
		});
		if (!training.success) {
			setError(training.error.issues[0]?.message);
			return;
		}
		setError(undefined);
		create.mutate(training.data, {
			onSuccess: (session) => {
				form.reset();
				onCreated(session.trainingId);
			},
			onError: (mutationError) => setError(mutationError.message),
		});
	};

	return (
		<form onSubmit={handleSubmit} className={cn(CARD, 'flex flex-col gap-3')} noValidate>
			<h2 className="text-xl font-extrabold">เพิ่มรอบอบรม</h2>
			<label className="flex flex-col gap-1 text-base font-bold">
				ชื่อรอบอบรม
				<Input name="name" maxLength={EVALUATION_LIMITS.NAME_MAX} />
			</label>
			<label className="flex flex-col gap-1 text-base font-bold">
				วันที่อบรม
				<Input name="date" type="date" />
			</label>
			<label className="flex flex-col gap-1 text-base font-bold">
				สถานที่ (ข้ามได้)
				<Input name="venue" maxLength={EVALUATION_LIMITS.VENUE_MAX} />
			</label>
			<label className="flex flex-col gap-1 text-base font-bold">
				จำนวนผู้เข้าอบรม (ข้ามได้)
				<Input name="expected" type="number" min={1} inputMode="numeric" />
			</label>
			{error && (
				<p role="alert" className="font-bold text-red-dark">
					{error}
				</p>
			)}
			<Button type="submit" variant="accent" disabled={create.isPending}>
				{create.isPending ? 'กำลังเพิ่ม...' : 'เพิ่มรอบอบรม'}
			</Button>
		</form>
	);
}

function SharePanel({ session }: { session: TrainingSession }) {
	const setStatus = useSetTrainingStatus();
	const link = `${globalThis.location.origin}/evaluate/${session.trainingId}`;
	const isOpen = session.status === 'open';

	const toggle = () => {
		setStatus.mutate(
			{ trainingId: session.trainingId, status: isOpen ? 'closed' : 'open' },
			{ onError: (error) => toast.error(error.message) },
		);
	};

	return (
		<div className={cn(CARD, 'flex flex-col items-center gap-3 text-center')}>
			<div className="flex flex-wrap items-center justify-center gap-2">
				<h2 className="text-2xl font-extrabold">{session.name}</h2>
				<StatusBadge status={session.status} />
			</div>
			<Button variant={isOpen ? 'danger' : 'accent'} size="lg" onClick={toggle} disabled={setStatus.isPending}>
				{isOpen ? 'ปิดรับคำตอบ' : 'เปิดรับคำตอบ'}
			</Button>
			{isOpen && (
				<>
					<p className="text-lg font-bold">สแกนเพื่อตอบแบบประเมิน</p>
					<div className="aspect-square w-full max-w-72">
						<QRCode value={link} fill />
					</div>
					<p className="text-sm break-all text-ink-2">{link}</p>
					<Button
						onClick={() => {
							navigator.clipboard.writeText(link).then(
								() => toast.success('คัดลอกลิงก์แล้ว'),
								() => toast.error('คัดลอกไม่ได้ เลือกข้อความลิงก์เอง'),
							);
						}}
					>
						<Copy className="size-4" aria-hidden="true" />
						คัดลอกลิงก์
					</Button>
				</>
			)}
		</div>
	);
}

/** Organizer page: training rounds, the QR code for participants and the results of each round. */
export function EvaluationAdminPage() {
	const [selectedId, setSelectedId] = useState<string>();
	const sessions = useTrainingSessions();
	const selected = sessions.data?.find((session) => session.trainingId === selectedId) ?? sessions.data?.[0];

	return (
		<div className="min-h-screen w-full bg-cream font-sans text-ink">
			<Helmet>
				<title>แบบประเมินหลังอบรม - กินถึงไหม ควิซ</title>
			</Helmet>
			<HostTopBar active="evaluations" />
			<main className="mx-auto max-w-6xl px-4 py-6">
				{sessions.data ? (
					<div
						className="
							grid gap-5
							lg:grid-cols-[20rem_minmax(0,1fr)]
						"
					>
						<aside className="flex flex-col gap-4">
							<div className="flex items-center justify-between gap-2">
								<h1 className="text-2xl font-extrabold">แบบประเมิน</h1>
								<Button size="sm" onClick={() => void sessions.refetch()} disabled={sessions.isFetching}>
									<RefreshCw className="size-4" aria-hidden="true" />
									รีเฟรช
								</Button>
							</div>
							<ul className="flex flex-col gap-2">
								{sessions.data.map((session) => (
									<li key={session.trainingId}>
										<button
											type="button"
											aria-pressed={session.trainingId === selected?.trainingId}
											onClick={() => setSelectedId(session.trainingId)}
											className="
												w-full rounded-2xl border-2 border-line bg-white px-4 py-3 text-left
												hover:bg-cream
												aria-pressed:border-orange
											"
										>
											<span className="flex items-center justify-between gap-2">
												<span className="font-bold">{session.name}</span>
												<StatusBadge status={session.status} />
											</span>
											<span className="text-sm text-ink-2">
												{session.date} · ตอบแล้ว {session.responses}
												{session.expectedAttendees ? ` จาก ${session.expectedAttendees}` : ''} คน
											</span>
										</button>
									</li>
								))}
							</ul>
							<NewTrainingForm onCreated={setSelectedId} />
						</aside>
						{selected ? (
							<section className="flex min-w-0 flex-col gap-4">
								<SharePanel session={selected} />
								<EvaluationResults key={selected.trainingId} onRefresh={() => void sessions.refetch()} trainingId={selected.trainingId} />
							</section>
						) : (
							<p className="text-lg text-ink-2">ยังไม่มีรอบอบรม เพิ่มรอบแรกได้เลย</p>
						)}
					</div>
				) : (
					<p className={cn('text-lg', sessions.error ? 'font-bold text-red-dark' : 'text-ink-2')} role="status">
						{sessions.error?.message ?? 'กำลังโหลด...'}
					</p>
				)}
			</main>
		</div>
	);
}
