import { ArrowRight, CheckCircle2, Clock, Download, Trash2, TrendingDown, TrendingUp, Users } from 'lucide-react';
import { useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { useSearchParams } from 'react-router-dom';

import { Button } from '@/components/button';
import { HostTopBar } from '@/features/home/components/host-top-bar';
import { useDeleteGameResult, useGameResult, useGameResults } from '@/hooks/use-api';
import { useUserId } from '@/hooks/use-user-id';
import { cn } from '@/lib/utilities';
import { TEST_TYPE_LABEL, compareResults, compareRows, percent, questionStats, resultRows, toCsv } from '@shared/results-report';

import type { CompareRow } from '@shared/results-report';
import type { GameResult, GameResultSummary, TestType } from '@shared/types';

const TYPE_STYLE: Record<TestType, string> = {
	pre: 'bg-blue-light text-blue-dark',
	post: 'bg-green-light text-green-dark',
	practice: 'bg-surface-2 text-ink-2',
};

const CARD = 'rounded-3xl border-2 border-line bg-white raised-sm [--raised-edge:var(--color-line)]';

function formatDate(time: number): string {
	return new Date(time).toLocaleString('th-TH', { dateStyle: 'medium', timeStyle: 'short' });
}

function downloadCsv(fileName: string, rows: (string | number)[][]) {
	const blob = new Blob([toCsv(rows)], { type: 'text/csv;charset=utf-8' });
	const url = URL.createObjectURL(blob);
	const link = document.createElement('a');
	link.href = url;
	link.download = fileName;
	link.click();
	URL.revokeObjectURL(url);
}

function safeFileName(text: string): string {
	return text.replaceAll(/[\\/:*?"<>|]/g, '').slice(0, 60);
}

function average(values: number[]): number {
	return values.length > 0 ? values.reduce((sum, value) => sum + value, 0) / values.length : 0;
}

function signed(value: number): string {
	return `${value >= 0 ? '+' : ''}${value}`;
}

/** Questions with the lowest share of right answers, hardest first. */
function hardestQuestions(result: GameResult, count: number) {
	return questionStats(result)
		.filter((item) => item.answered > 0 && item.correct < item.answered)
		.toSorted((a, b) => a.correct / a.answered - b.correct / b.answered)
		.slice(0, count);
}

function TypeBadge({ type }: { type: TestType }) {
	return <span className={cn('rounded-full px-3 py-0.5 text-sm font-bold', TYPE_STYLE[type])}>{TEST_TYPE_LABEL[type]}</span>;
}

function HardestList({ result, title }: { result: GameResult; title: string }) {
	const hardest = hardestQuestions(result, 3);
	if (hardest.length === 0) return;
	return (
		<div className={cn(CARD, 'px-5 py-4')}>
			<p className="text-base font-extrabold">{title}</p>
			<ul className="mt-2 flex flex-col gap-1.5">
				{hardest.map((item) => (
					<li key={item.index} className="flex min-w-0 gap-3 text-base">
						<span className="w-12 shrink-0 font-numeric font-extrabold text-red">{percent(item.correct, item.answered)}%</span>
						<span className="truncate">
							ข้อ {item.index + 1} {item.text}
						</span>
					</li>
				))}
			</ul>
			<p className="mt-1.5 text-sm text-ink-2">ตัวเลขคือร้อยละที่ตอบถูก</p>
		</div>
	);
}

function CompareTable({ rows }: { rows: CompareRow[] }) {
	// Most improved first; people who took only one round go last.
	const sorted = rows.toSorted((a, b) => (b.change ?? -Infinity) - (a.change ?? -Infinity));
	return (
		<div className={cn(CARD, 'flex min-h-0 flex-col overflow-hidden')}>
			<div className="max-h-[70vh] overflow-y-auto">
				<table className="w-full text-left text-base">
					<thead
						className="
							sticky top-0 bg-white text-sm text-ink-2
							shadow-[0_2px_0_var(--color-line)]
						"
					>
						<tr>
							<th className="w-12 px-4 py-3 font-bold">#</th>
							<th className="px-2 py-3 font-bold">ชื่อ-นามสกุล</th>
							<th className="p-3 text-right font-bold">ก่อน</th>
							<th className="p-3 text-right font-bold">หลัง</th>
							<th className="px-4 py-3 text-right font-bold">เปลี่ยน</th>
						</tr>
					</thead>
					<tbody>
						{sorted.map((row, index) => (
							<tr key={row.name} className="even:bg-cream/60">
								<td className="px-4 py-2 text-ink-2 tabular-nums">{index + 1}</td>
								<td className="max-w-0 truncate p-2 font-bold whitespace-nowrap">{row.name}</td>
								<td className="px-3 py-2 text-right font-numeric tabular-nums">{row.pre === undefined ? '-' : `${row.pre}%`}</td>
								<td className="px-3 py-2 text-right font-numeric tabular-nums">{row.post === undefined ? '-' : `${row.post}%`}</td>
								<td
									className={cn(
										'px-4 py-2 text-right font-numeric font-extrabold tabular-nums',
										row.change === undefined ? 'text-ink-2' : row.change >= 0 ? 'text-green-dark' : 'text-red',
									)}
								>
									{row.change === undefined ? '-' : signed(row.change)}
								</td>
							</tr>
						))}
					</tbody>
				</table>
			</div>
		</div>
	);
}

function RoundSelect({
	label,
	games,
	value,
	onChange,
}: {
	label: string;
	games: GameResultSummary[];
	value?: string;
	onChange: (id: string) => void;
}) {
	return (
		<label className="flex min-w-0 flex-col gap-1 text-sm font-bold text-ink-2">
			{label}
			<select
				className="
					h-12 w-full truncate rounded-2xl border-2 border-line bg-white px-3
					text-base font-bold text-ink
				"
				value={value}
				onChange={(event) => onChange(event.target.value)}
			>
				{games.map((game) => (
					<option key={game.id} value={game.id}>
						ห้อง {game.roomCode.toUpperCase()} {formatDate(game.createdAt)}
					</option>
				))}
			</select>
		</label>
	);
}

function CompareSection({ userId, results }: { userId: string; results: GameResultSummary[] }) {
	const preGames = results.filter((r) => r.testType === 'pre');
	const postGames = results.filter((r) => r.testType === 'post');
	const [preId, setPreId] = useState<string | undefined>(preGames[0]?.id);
	const [postId, setPostId] = useState<string | undefined>(postGames[0]?.id);
	const pre = useGameResult(userId, preId);
	const post = useGameResult(userId, postId);

	if (preGames.length === 0 || postGames.length === 0) {
		return (
			<div className={cn(CARD, 'flex items-center gap-4 px-5 py-4')}>
				<img src="/images/mascot.png" alt="" className="size-16 shrink-0" />
				<div>
					<p className="text-lg font-bold">ยังเทียบไม่ได้</p>
					<p className="text-base text-ink-2">
						มีรอบก่อนอบรม {preGames.length} รอบ หลังอบรม {postGames.length} รอบ ต้องมีอย่างละ 1 รอบ จับคู่คนด้วยชื่อ-นามสกุล
					</p>
				</div>
			</div>
		);
	}

	const rows = pre.data && post.data ? compareResults(pre.data, post.data) : [];
	const both = rows.filter((row) => row.change !== undefined);
	const preAverage = Math.round(average(rows.flatMap((row) => (row.pre === undefined ? [] : [row.pre]))));
	const postAverage = Math.round(average(rows.flatMap((row) => (row.post === undefined ? [] : [row.post]))));
	const change = Math.round(average(both.map((row) => row.change ?? 0)));
	const isUp = change >= 0;

	return (
		<div
			className="
				grid gap-5
				lg:grid-cols-[26rem_minmax(0,1fr)]
			"
		>
			<div className="flex flex-col gap-4">
				<div className="grid grid-cols-2 gap-3">
					<RoundSelect label="ก่อนอบรม" games={preGames} value={preId} onChange={setPreId} />
					<RoundSelect label="หลังอบรม" games={postGames} value={postId} onChange={setPostId} />
				</div>
				{rows.length === 0 && <p className="text-ink-2">กำลังโหลด...</p>}
				{rows.length > 0 && (
					<>
						<div className={cn(CARD, 'flex items-center justify-around p-5 text-center')}>
							<div>
								<p className="text-base font-bold text-ink-2">ก่อน</p>
								<p className="font-numeric text-6xl font-extrabold">{preAverage}%</p>
							</div>
							<ArrowRight className="size-9 text-ink-2" aria-hidden="true" />
							<div>
								<p className="text-base font-bold text-ink-2">หลัง</p>
								<p className="font-numeric text-6xl font-extrabold text-green-dark">{postAverage}%</p>
							</div>
						</div>
						<div
							className={cn(
								'flex items-center gap-4 rounded-3xl px-5 py-4 text-white raised-sm',
								isUp ? 'bg-green [--raised-edge:var(--color-green-dark)]' : 'bg-red [--raised-edge:rgb(0_0_0/0.25)]',
							)}
						>
							{isUp ? (
								<TrendingUp className="size-9 shrink-0" aria-hidden="true" />
							) : (
								<TrendingDown className="size-9 shrink-0" aria-hidden="true" />
							)}
							<div>
								<p className="font-numeric text-4xl font-extrabold">{signed(change)}%</p>
								<p className="text-base">
									เฉลี่ย{isUp ? 'เพิ่มขึ้น' : 'ลดลง'} จาก {both.length} คนที่ทำทั้ง 2 รอบ
								</p>
							</div>
						</div>
						{post.data && <HardestList result={post.data} title="ข้อที่ตอบผิดบ่อย หลังอบรม" />}
						<Button
							variant="accent"
							size="lg"
							className="h-14 text-lg"
							onClick={() => downloadCsv('เทียบก่อนหลังอบรม.csv', compareRows(rows))}
						>
							<Download className="size-5" />
							ดาวน์โหลด Excel
						</Button>
					</>
				)}
			</div>
			{rows.length > 0 && <CompareTable rows={rows} />}
		</div>
	);
}

function GameList({
	results,
	selectedId,
	onSelect,
}: {
	results: GameResultSummary[];
	selectedId?: string;
	onSelect: (id: string) => void;
}) {
	if (results.length === 0) {
		return (
			<div className={cn(CARD, 'p-6 text-center')}>
				<img src="/images/mascot.png" alt="" className="mx-auto size-24" />
				<p className="mt-2 text-lg font-bold">ยังไม่มีผลการเล่น</p>
				<p className="text-base text-ink-2">เปิดห้องเกมจากหน้าชุดคำถาม ผลจะเก็บที่นี่ทุกข้อ</p>
			</div>
		);
	}
	return (
		<ul className="flex flex-col gap-3">
			{results.map((result) => {
				const isActive = selectedId === result.id;
				return (
					<li key={result.id}>
						<button
							type="button"
							onClick={() => onSelect(result.id)}
							aria-pressed={isActive}
							className={cn(
								`
									w-full rounded-3xl border-2 bg-white px-5 py-4 text-left raised-sm
									transition-colors
								`,
								isActive
									? 'border-orange [--raised-edge:var(--color-orange-dark)]'
									: `
										border-line [--raised-edge:var(--color-line)]
										hover:bg-cream
									`,
							)}
						>
							<div className="flex items-center gap-2">
								<TypeBadge type={result.testType} />
								{!result.finished && (
									<span
										className="
											rounded-full bg-gold-light px-3 py-0.5 text-sm font-bold
											text-gold-dark
										"
									>
										ยังไม่จบ
									</span>
								)}
							</div>
							<p className="mt-1.5 truncate text-lg font-bold">
								ห้อง {result.roomCode.toUpperCase()} {formatDate(result.createdAt)}
							</p>
							<p className="truncate text-base text-ink-2">
								{result.playerCount} คน เฉลี่ยถูก {percent(result.averageCorrect, result.questionsDone)}%
							</p>
						</button>
					</li>
				);
			})}
		</ul>
	);
}

function GameDetail({ result, onDelete, isDeleting }: { result: GameResult; onDelete: () => void; isDeleting: boolean }) {
	const total = result.questionsDone;
	const averageCorrect = average(result.players.map((player) => player.correct));

	return (
		<div className="flex min-w-0 flex-col gap-4">
			<div className={cn(CARD, 'p-5')}>
				<div className="flex items-start gap-3">
					<div className="min-w-0 grow">
						<TypeBadge type={result.testType} />
						<h3 className="mt-1.5 truncate text-2xl font-extrabold">{result.quizTitle}</h3>
						<p className="text-base text-ink-2">
							ห้อง {result.roomCode.toUpperCase()} {formatDate(result.createdAt)}
						</p>
					</div>
					<Button variant="ghost" onClick={onDelete} disabled={isDeleting} className="shrink-0 text-red hover:text-red" aria-label="ลบผลนี้">
						<Trash2 className="size-5" />
					</Button>
				</div>
				<div className="mt-4 grid grid-cols-3 gap-3">
					{[
						{ Icon: Users, label: 'ผู้เล่น', value: `${result.players.length} คน` },
						{ Icon: CheckCircle2, label: 'เฉลี่ยตอบถูก', value: `${percent(averageCorrect, total)}%` },
						{ Icon: Clock, label: 'เล่นไป', value: `${total}/${Math.max(total, result.questions.length)} ข้อ` },
					].map(({ Icon, label, value }) => (
						<div key={label} className="min-w-0 rounded-2xl bg-cream px-3 py-2.5">
							<p className="flex items-center gap-1.5 text-sm font-bold text-ink-2">
								<Icon className="size-4 shrink-0" aria-hidden="true" />
								{label}
							</p>
							<p className="truncate font-numeric text-2xl font-extrabold">{value}</p>
						</div>
					))}
				</div>
				<Button
					variant="accent"
					size="lg"
					className="mt-4 h-14 w-full text-lg"
					onClick={() => downloadCsv(`${safeFileName(result.quizTitle)} ${TEST_TYPE_LABEL[result.testType]}.csv`, resultRows(result))}
				>
					<Download className="size-5" />
					ดาวน์โหลด Excel
				</Button>
			</div>

			<HardestList result={result} title="ข้อที่ตอบผิดบ่อย" />

			<div className={cn(CARD, 'overflow-hidden')}>
				<table className="w-full text-left text-base">
					<thead className="bg-white text-sm text-ink-2 shadow-[0_2px_0_var(--color-line)]">
						<tr>
							<th className="w-14 px-4 py-3 font-bold">ลำดับ</th>
							<th className="px-2 py-3 font-bold">ชื่อ-นามสกุล</th>
							<th className="p-3 text-right font-bold">ตอบถูก</th>
							<th className="px-4 py-3 text-right font-bold">ร้อยละ</th>
						</tr>
					</thead>
					<tbody>
						{result.players.map((player, index) => (
							<tr key={`${player.name}-${index}`} className="even:bg-cream/60">
								<td className="px-4 py-2 text-ink-2 tabular-nums">{index + 1}</td>
								<td className="max-w-0 truncate p-2 font-bold whitespace-nowrap">{player.name}</td>
								<td className="px-3 py-2 text-right font-numeric tabular-nums">
									{player.correct}/{total}
								</td>
								<td
									className="
										px-4 py-2 text-right font-numeric font-extrabold tabular-nums
									"
								>
									{percent(player.correct, total)}%
								</td>
							</tr>
						))}
					</tbody>
				</table>
			</div>
		</div>
	);
}

/** Host page: before/after comparison by name, then every saved round with its Excel export. */
export function ResultsPage() {
	const { userId } = useUserId();
	const results = useGameResults(userId);
	const [searchParameters, setSearchParameters] = useSearchParams();
	const list = results.data ?? [];
	const requestedId = searchParameters.get('game') ?? undefined;
	const activeId = list.some((game) => game.id === requestedId) ? requestedId : list[0]?.id;
	const detail = useGameResult(userId, activeId);
	const deleteResult = useDeleteGameResult(userId);

	const selectGame = (id?: string) => {
		setSearchParameters(id ? { game: id } : {}, { replace: true });
	};

	return (
		<div className="min-h-dvh bg-cream text-ink">
			<Helmet>
				<title>ผลการทดสอบ - กินถึงไหม ควิซ</title>
			</Helmet>
			<HostTopBar active="results" />
			<main className="mx-auto flex max-w-6xl flex-col gap-8 px-4 py-6">
				<section className="flex flex-col gap-4">
					<h1 className="text-3xl font-extrabold">ก่อนและหลังอบรม</h1>
					{results.isLoading && <p className="text-ink-2">กำลังโหลด...</p>}
					{results.isError && <p className="text-red">โหลดผลไม่สำเร็จ ลองรีเฟรช</p>}
					{results.data && <CompareSection key={list.length} userId={userId} results={list} />}
				</section>

				{results.data && (
					<section className="flex flex-col gap-4">
						<h2 className="text-2xl font-extrabold">ผลแต่ละรอบ</h2>
						<div
							className="
								grid items-start gap-5
								lg:grid-cols-[22rem_minmax(0,1fr)]
							"
						>
							<GameList results={list} selectedId={activeId} onSelect={selectGame} />
							{detail.data && (
								<GameDetail
									result={detail.data}
									isDeleting={deleteResult.isPending}
									onDelete={() => {
										if (!globalThis.confirm('ลบผลรอบนี้? ลบแล้วกู้คืนไม่ได้')) return;
										deleteResult.mutate(detail.data.id, { onSuccess: () => selectGame() });
									}}
								/>
							)}
						</div>
					</section>
				)}
			</main>
		</div>
	);
}
