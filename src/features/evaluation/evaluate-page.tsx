import { CalendarDays, CircleCheck } from 'lucide-react';
import { useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { Link, useParams } from 'react-router-dom';

import { BrandScreen } from '@/components/brand-screen';
import { Button } from '@/components/button';
import { Spinner } from '@/components/spinner/spinner';
import { useEvaluationTraining } from '@/hooks/use-api';

import { EvaluationForm } from './evaluation-form';
import { createResponseId, forgetResponse, loadResponse, markSent } from './response-memory';

/** Short messages (saved, closed, not found) on the same screen as the room code page. */
function Notice({ title, text, children }: { title: string; text?: string; children?: React.ReactNode }) {
	return (
		<div
			className="
				flex w-full max-w-md raised flex-col items-center gap-3 rounded-[28px]
				bg-white p-6 text-center text-ink [--raised-edge:rgb(0_0_0/0.12)]
			"
		>
			<h1 className="text-3xl font-extrabold">{title}</h1>
			{text && <p className="text-lg text-ink-2">{text}</p>}
			{children}
		</div>
	);
}

function Evaluation({ trainingId }: { trainingId: string }) {
	const training = useEvaluationTraining(trainingId);
	const [response, setResponse] = useState(() => loadResponse(trainingId));

	if (training.isPending) {
		return (
			<BrandScreen>
				<Spinner />
			</BrandScreen>
		);
	}
	if (training.isError) {
		return (
			<BrandScreen>
				<Notice title="เปิดแบบประเมินไม่ได้" text={training.error.message} />
			</BrandScreen>
		);
	}

	const { name, date, venue, status } = training.data;
	const answerAgain = () => {
		forgetResponse(trainingId);
		setResponse({ responseId: createResponseId(), sent: false });
		globalThis.scrollTo({ top: 0 });
	};

	if (response.sent) {
		return (
			<BrandScreen className="[--pattern-color:var(--color-green)]">
				<Notice title="บันทึกคำตอบแล้ว" text="ขอบคุณที่ช่วยให้ความคิดเห็น">
					<CircleCheck className="size-20 text-green" strokeWidth={2.2} aria-hidden="true" />
					<Button variant="dark" size="xl" className="mt-2 h-16 w-full text-xl" asChild>
						<Link to="/" viewTransition>
							กลับหน้าแรก
						</Link>
					</Button>
					{status === 'open' && (
						<Button variant="ghost" onClick={answerAgain}>
							ตอบอีกชุด (คนอื่นใช้เครื่องนี้)
						</Button>
					)}
				</Notice>
			</BrandScreen>
		);
	}

	if (status !== 'open') {
		return (
			<BrandScreen>
				<Notice title={status === 'closed' ? 'ปิดรับคำตอบแล้ว' : 'ยังไม่เปิดรับคำตอบ'} text="สอบถามผู้จัดอบรม">
					<Button variant="dark" size="xl" className="mt-2 h-16 w-full text-xl" onClick={() => void training.refetch()}>
						ตรวจอีกครั้ง
					</Button>
				</Notice>
			</BrandScreen>
		);
	}

	return (
		<div className="isolate min-h-dvh w-full text-white bg-pattern">
			<main
				className="
					mx-auto flex max-w-md flex-col gap-5 px-4 pt-4
					pb-[max(env(safe-area-inset-bottom),24px)]
				"
			>
				<header className="flex flex-col items-center gap-1 text-center">
					<img src="/images/mascot.png" alt="" className="size-20 drop-shadow-lg" />
					<h1 className="text-2xl font-extrabold">แบบประเมินหลังอบรม</h1>
					<p className="text-lg font-bold">{name}</p>
					<p
						className="
							inline-flex items-center gap-1.5 rounded-full bg-white/20 px-3.5 py-1.5
							text-sm font-bold
						"
					>
						<CalendarDays className="size-4 shrink-0" aria-hidden="true" />
						{new Date(date).toLocaleDateString('th-TH', { dateStyle: 'long' })}
						{venue && ` · ${venue}`}
					</p>
					<p className="text-sm text-white/85">ไม่ต้องใส่ชื่อ คำตอบไม่ระบุตัวตน</p>
				</header>
				<EvaluationForm
					key={response.responseId}
					trainingId={trainingId}
					responseId={response.responseId}
					onSent={() => {
						markSent(trainingId, response.responseId);
						setResponse({ ...response, sent: true });
						globalThis.scrollTo({ top: 0 });
					}}
				/>
			</main>
		</div>
	);
}

/** The phone form a participant opens after a training round, in the same look as the game screens. */
export function EvaluatePage() {
	const { trainingId = '' } = useParams();
	return (
		<div className="font-sans" data-player-mode="true">
			<Helmet>
				<title>แบบประเมินหลังอบรม - กินถึงไหม</title>
			</Helmet>
			<Evaluation key={trainingId} trainingId={trainingId} />
		</div>
	);
}
