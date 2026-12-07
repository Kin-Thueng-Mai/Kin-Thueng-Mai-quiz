import { AlertTriangle, Home, RefreshCw } from 'lucide-react';

import { Button } from '@/components/button';
import { Card, CardContent } from '@/components/card';

export interface ErrorFallbackProperties {
	title?: string;
	message?: string;
	// eslint-disable-next-line @typescript-eslint/no-explicit-any
	error?: any;
	onRetry?: () => void;
	onGoHome?: () => void;
	showErrorDetails?: boolean;
	statusMessage?: string;
}

export function ErrorFallback({
	title = 'เกิดข้อผิดพลาด',
	message = 'ลองโหลดหน้านี้ใหม่อีกครั้ง',
	error,
	onRetry,
	onGoHome,
	showErrorDetails = true,
	statusMessage = 'บันทึกปัญหาไว้แล้ว',
}: ErrorFallbackProperties) {
	const handleRetry = () => {
		if (onRetry) {
			onRetry();
		} else {
			globalThis.location.reload();
		}
	};

	const handleGoHome = () => {
		if (onGoHome) {
			onGoHome();
		} else {
			globalThis.location.href = '/';
		}
	};

	return (
		<div
			className="
				relative flex min-h-screen items-center justify-center bg-muted/50 p-4
			"
		>
			<div
				className="
					flex w-full max-w-md flex-col items-center justify-center text-center
				"
			>
				{/* Error card */}
				<Card className="w-full">
					<CardContent className="space-y-6 p-8">
						{/* Icon and title */}
						<div className="space-y-4 text-center">
							<AlertTriangle className="mx-auto size-14 text-red" aria-hidden="true" />
							<h1 className="font-display text-2xl font-bold">{title}</h1>
							<p className="font-medium text-muted-foreground">{message}</p>
						</div>

						{/* Status indicator */}
						{statusMessage && (
							<div
								className={`
									flex items-center justify-center gap-2 rounded-lg border border-line
									bg-yellow/20 px-3 py-2 text-sm font-bold
								`}
							>
								<div className="size-2 animate-pulse rounded-full bg-orange" />
								<span>{statusMessage}</span>
							</div>
						)}

						{/* Action buttons */}
						<div className="space-y-3">
							<Button onClick={handleRetry} className="w-full">
								<RefreshCw className="mr-2 size-4" />
								ลองอีกครั้ง
							</Button>
							<Button onClick={handleGoHome} className="w-full">
								<Home className="mr-2 size-4" />
								กลับหน้าแรก
							</Button>
						</div>

						{/* Error details (collapsible) */}
						{process.env.NODE_ENV === 'development' && showErrorDetails && error && (
							<details className={`mt-6 rounded-lg border border-line bg-muted p-4 shadow-card`}>
								<summary
									className="
										cursor-pointer text-sm font-bold transition-colors
										hover:text-orange
									"
								>
									Error details (Development only)
								</summary>
								<pre
									className="
										mt-3 w-full overflow-auto text-start text-xs text-muted-foreground
									"
								>
									{error.message || error.toString()}
									{error.stack && '\n\n' + error.stack}
									{error.componentStack && '\n\n' + error.componentStack}
								</pre>
							</details>
						)}
					</CardContent>
				</Card>

				{/* Support text */}
				<p className="mt-6 text-center text-sm font-medium text-muted-foreground">ถ้ายังไม่หาย แจ้งผู้จัดงาน</p>
			</div>
		</div>
	);
}
