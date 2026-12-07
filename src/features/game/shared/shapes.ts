/** Answer letters and their raised tile colours; the big screen and the phones use the same set. */
export const optionLetters = ['ก', 'ข', 'ค', 'ง'] as const;
export const shapeColors = [
	'bg-orange [--raised-edge:var(--color-orange-dark)]',
	'bg-blue [--raised-edge:var(--color-blue-dark)]',
	'bg-green [--raised-edge:var(--color-green-dark)]',
	'bg-gold [--raised-edge:var(--color-gold-dark)]',
] as const;
/** Plain fill per option (bars in the answer chart). */
export const shapeFills = ['bg-orange', 'bg-blue', 'bg-green', 'bg-gold'] as const;
/** Letter colour per option on a white card. */
export const optionTextColors = ['text-orange-dark', 'text-blue-dark', 'text-green-dark', 'text-gold-dark'] as const;
