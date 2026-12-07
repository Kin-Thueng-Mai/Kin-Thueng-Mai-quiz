import { Music } from 'lucide-react';

import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/dialog';
import { musicCredits } from '@/lib/music-credits';

type MusicCreditsDialogProperties = {
	open: boolean;
	onOpenChange: (open: boolean) => void;
};

export function MusicCreditsDialog({ open, onOpenChange }: MusicCreditsDialogProperties) {
	return (
		<Dialog open={open} onOpenChange={onOpenChange}>
			<DialogContent className="overflow-hidden border border-line p-0 sm:max-w-125">
				<div className="bg-orange p-6">
					<DialogHeader>
						<DialogTitle
							className="
								flex items-center justify-center gap-2 font-display text-2xl font-bold
								whitespace-nowrap
								sm:justify-start
							"
						>
							<Music className="size-6" />
							เครดิตเพลง
						</DialogTitle>
						<DialogDescription className="sr-only">เพลงที่ใช้ในเกมและสัญญาอนุญาต</DialogDescription>
					</DialogHeader>
				</div>
				<div className="max-h-100 space-y-4 overflow-y-auto p-6">
					{musicCredits.map((credit) => (
						<div key={credit.title} className="rounded-xl border border-line bg-muted p-4 shadow-card">
							<p className="mb-1 font-display text-lg font-bold">"{credit.title}"</p>
							<div className="space-y-1 text-sm">
								<p>
									โดย:{' '}
									<a
										href={credit.artistUrl}
										target="_blank"
										rel="noopener noreferrer"
										className="
											cursor-pointer font-bold text-orange underline
											hover:text-black
										"
									>
										{credit.artist}
									</a>
								</p>
								<p className="text-muted-foreground">
									สัญญาอนุญาต:{' '}
									<a
										href={credit.licenseUrl}
										target="_blank"
										rel="noopener noreferrer"
										className="
											cursor-pointer underline
											hover:text-black
										"
									>
										{credit.license}
									</a>
								</p>
							</div>
						</div>
					))}
				</div>
			</DialogContent>
		</Dialog>
	);
}
