import { QRCodeSVG } from 'qrcode.react';

interface QRCodeProperties {
	value: string;
	size?: number;
	/** Stretch to the parent box instead of a fixed pixel size */
	fill?: boolean;
}
export function QRCode({ value, size = 128, fill = false }: QRCodeProperties) {
	return (
		<QRCodeSVG
			value={value}
			size={size}
			marginSize={2}
			aria-label="QR Code"
			style={fill ? { display: 'block', width: '100%', height: '100%' } : undefined}
		/>
	);
}
