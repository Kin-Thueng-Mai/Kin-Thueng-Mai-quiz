import {
	AlertDialog,
	AlertDialogAction,
	AlertDialogCancel,
	AlertDialogContent,
	AlertDialogDescription,
	AlertDialogFooter,
	AlertDialogHeader,
	AlertDialogTitle,
} from '@/components/alert-dialog';

type DeleteQuizDialogProperties = {
	open: boolean;
	onOpenChange: (open: boolean) => void;
	onConfirm: () => void;
};

export function DeleteQuizDialog({ open, onOpenChange, onConfirm }: DeleteQuizDialogProperties) {
	const handleConfirm = () => {
		onConfirm();
		onOpenChange(false);
	};

	return (
		<AlertDialog open={open} onOpenChange={onOpenChange}>
			<AlertDialogContent>
				<AlertDialogHeader>
					<AlertDialogTitle className="font-display text-2xl font-bold whitespace-nowrap text-red">ลบชุดคำถาม?</AlertDialogTitle>
					<AlertDialogDescription className="text-base font-medium text-ink">ลบแล้วกู้คืนไม่ได้</AlertDialogDescription>
				</AlertDialogHeader>
				<AlertDialogFooter>
					<AlertDialogCancel className="border border-line font-bold">ยกเลิก</AlertDialogCancel>
					<AlertDialogAction onClick={handleConfirm} variant="danger">
						ลบเลย
					</AlertDialogAction>
				</AlertDialogFooter>
			</AlertDialogContent>
		</AlertDialog>
	);
}
