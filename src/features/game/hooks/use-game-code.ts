import { useCallback, useRef, useState } from 'react';

import { useViewTransitionNavigate } from '@/hooks/ui/use-view-transition-navigate';

const CODE_PATTERN = /^[a-z0-9]{3,12}$/;

/** Room code on the join screen: digits or English letters, checked with the server before joining. */
export function useGameCode() {
	const navigate = useViewTransitionNavigate();
	const [value, setValue] = useState('');
	const [errorMessage, setErrorMessage] = useState<string | undefined>();
	const [isValidating, setIsValidating] = useState(false);
	const inputReference = useRef<HTMLInputElement>(null);

	const isComplete = CODE_PATTERN.test(value);

	const handleInputChange = useCallback((event: React.ChangeEvent<HTMLInputElement>) => {
		const cleaned = event.target.value
			.toLowerCase()
			.replaceAll(/[^a-z0-9]/g, '')
			.slice(0, 12);
		setValue(cleaned);
		setErrorMessage(undefined);
	}, []);

	const handleJoin = useCallback(async () => {
		if (!isComplete || isValidating) return;
		setIsValidating(true);
		try {
			const response = await fetch(`/api/games/${value}/exists`);
			if (response.ok) {
				navigate(`/play?gameId=${value}`);
			} else {
				setErrorMessage('ไม่พบห้องนี้ ตรวจรหัสบนจอใหญ่อีกครั้ง');
			}
		} catch {
			setErrorMessage('เชื่อมต่อไม่ได้ ลองอีกครั้ง');
		} finally {
			setIsValidating(false);
		}
	}, [isComplete, isValidating, value, navigate]);

	return { value, errorMessage, isValidating, isComplete, inputReference, handleInputChange, handleJoin };
}
