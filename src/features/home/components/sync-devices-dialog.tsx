import { Check, Copy, RefreshCw } from 'lucide-react';
import { motion } from 'motion/react';
import { useState } from 'react';

import { Button } from '@/components/button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/dialog';
import { OneTimePasswordField } from '@/components/otp-field';
import { toast } from '@/components/toast';
import { useGenerateSyncCode, useRedeemSyncCode } from '@/hooks/use-api';

type SyncDevicesDialogProperties = {
	open: boolean;
	onOpenChange: (open: boolean) => void;
	userId: string;
	customQuizCount: number;
	onSyncSuccess: (newUserId: string) => void;
};

export function SyncDevicesDialog({ open, onOpenChange, userId, customQuizCount, onSyncSuccess }: SyncDevicesDialogProperties) {
	const [syncCode, setSyncCode] = useState<string | undefined>();
	const [codeCopied, setCodeCopied] = useState(false);
	const [showSyncWarning, setShowSyncWarning] = useState(false);
	const [inputSyncCode, setInputSyncCode] = useState('');

	const generateSyncCodeMutation = useGenerateSyncCode();
	const redeemSyncCodeMutation = useRedeemSyncCode();

	const isGeneratingSyncCode = generateSyncCodeMutation.isPending;
	const isRedeemingSyncCode = redeemSyncCodeMutation.isPending;

	const handleGenerateSyncCode = () => {
		generateSyncCodeMutation.mutate(
			{ header: { 'x-user-id': userId } },
			{
				onSuccess: (data) => {
					setSyncCode(data.code);
				},
				onError: (error) => {
					toast.error(error.message || 'สร้างรหัสไม่สำเร็จ');
				},
			},
		);
	};

	const handleRedeemSyncCode = (confirmed = false) => {
		const code = inputSyncCode;
		if (code.length !== 6) {
			toast.error('กรอกรหัส 6 ตัว');
			return;
		}
		// Warn if user has existing custom quizzes
		if (!confirmed && customQuizCount > 0) {
			setShowSyncWarning(true);
			return;
		}
		setShowSyncWarning(false);
		redeemSyncCodeMutation.mutate(
			{ header: { 'x-user-id': userId }, json: { code: code.toUpperCase() } },
			{
				onSuccess: (data) => {
					onSyncSuccess(data.userId);
					toast.success('ซิงก์แล้ว กำลังโหลดใหม่...');
					onOpenChange(false);
					// Reload to fetch data with new userId
					globalThis.setTimeout(() => globalThis.location.reload(), 500);
				},
				onError: (error) => {
					toast.error(error.message || 'ใช้รหัสไม่สำเร็จ');
				},
			},
		);
	};

	const copyCodeToClipboard = () => {
		if (syncCode) {
			void navigator.clipboard.writeText(syncCode);
			setCodeCopied(true);
			globalThis.setTimeout(() => setCodeCopied(false), 2000);
		}
	};

	return (
		<Dialog open={open} onOpenChange={onOpenChange}>
			<DialogContent className="overflow-hidden border border-line p-0 sm:max-w-106.25">
				<div className="bg-blue p-6">
					<DialogHeader>
						<DialogTitle
							className="
								flex items-center justify-center gap-2 font-display text-2xl font-bold
								whitespace-nowrap
								sm:justify-start
							"
						>
							<RefreshCw className="size-6" />
							ซิงก์อุปกรณ์
						</DialogTitle>
						<DialogDescription className="sr-only">สร้างหรือกรอกรหัส เพื่อใช้ชุดคำถามเดียวกันหลายเครื่อง</DialogDescription>
					</DialogHeader>
				</div>
				<div className="space-y-6 p-6">
					{/* สร้างรหัส */}
					<div className="space-y-2">
						<h4 className="font-bold">ส่งจากเครื่องนี้</h4>
						{syncCode ? (
							<motion.button
								className="
									relative w-full rounded-xl border border-line bg-muted py-6 text-center
									font-mono text-4xl font-bold tracking-[0.25em] transition-colors
									hover:bg-black/5
									active:translate-y-0.5
								"
								onClick={copyCodeToClipboard}
								initial={{ opacity: 0, y: 8 }}
								animate={{ opacity: 1, y: 0 }}
								transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
							>
								{syncCode}
								<div className="absolute top-1/2 right-4 -translate-y-1/2 p-2">
									{codeCopied ? <Check className="size-5" /> : <Copy className="size-5 text-muted-foreground" />}
								</div>
							</motion.button>
						) : (
							<Button onClick={handleGenerateSyncCode} disabled={isGeneratingSyncCode} className="w-full">
								สร้างรหัส
							</Button>
						)}
					</div>

					<div className="relative py-2">
						<div className="absolute inset-0 flex items-center">
							<span className="w-full border-t-2 border-dashed border-muted-foreground/30" />
						</div>
						<div className="relative flex justify-center text-xs font-bold">
							<span className="bg-white px-2 text-muted-foreground">OR</span>
						</div>
					</div>

					{/* Redeem Code */}
					<div className="space-y-2">
						<h4 className="font-bold">รับมาที่เครื่องนี้</h4>
						{showSyncWarning ? (
							<div className="rounded-xl border border-line bg-yellow/20 p-4">
								<p className="mb-2 text-sm font-bold text-ink">มีชุดคำถามอยู่แล้ว</p>
								<p className="mb-4 text-xs">ชุดคำถามในเครื่องนี้จะถูกแทนที่ ต้องการทำต่อไหม</p>
								<div className="flex gap-2">
									<Button size="sm" variant="subtle" onClick={() => setShowSyncWarning(false)} className="border-line bg-white">
										ยกเลิก
									</Button>
									<Button size="sm" onClick={() => handleRedeemSyncCode(true)} className="border-line bg-gold-light text-ink">
										แทนที่และซิงก์
									</Button>
								</div>
							</div>
						) : (
							<div className="flex flex-col items-center gap-4">
								<OneTimePasswordField.Root
									length={6}
									name="syncCode"
									onValueChange={(value) => {
										setInputSyncCode(value);
									}}
									disabled={isRedeemingSyncCode}
								>
									{Array.from({ length: 6 }).map((_, index) => (
										<OneTimePasswordField.Input key={index} index={index} />
									))}
								</OneTimePasswordField.Root>
								<Button onClick={() => handleRedeemSyncCode(false)} disabled={isRedeemingSyncCode || inputSyncCode.length !== 6}>
									ซิงก์
								</Button>
							</div>
						)}
					</div>
				</div>
			</DialogContent>
		</Dialog>
	);
}
