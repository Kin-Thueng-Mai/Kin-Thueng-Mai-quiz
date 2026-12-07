import type React from 'react';
// Copied from Kin-Thueng-Mai-app/src/components/ui/foodArt.tsx (same drawings as the app).

// Pictures of dishes, drawn for the food lists. Same 48px grid and palette as spotArtApp.tsx; merged into ART in Spot.tsx.
// Which dish gets which picture: lib/domain/foodArt.ts.
const ORANGE = '#E66A2B';
const ORANGE_D = '#C9571F';
const CREAM = '#FFF4E6';
const GREEN = '#8FA85B';
const GREEN_D = '#7C9549';
const AMBER = '#F2B544';
const AMBER_D = '#E0A12F';
const BLUE = '#5B9BD5';
const BLUE_D = '#3F79AE';
const CLAY = '#C9846A';
const CLAY_D = '#B06E55';
const BROWN = '#8A5A3C';
const BROWN_D = '#6B4A32';
const CRUST = '#D99A4E';
const CRUST_D = '#C07F36';
const RED = '#D9534A';
const RED_D = '#B93F38';
const PINK = '#F0A7A0';
const PINK_D = '#E08A84';
const PURPLE = '#9A78B5';
const PURPLE_D = '#7E5C9B';
const RIM = '#E2D7CC';
const STEEL = '#A89486';

const shine = (d: string, w = 2.4) => <path d={d} stroke="#fff" strokeWidth={w} strokeLinecap="round" opacity=".45" fill="none" />;
const dots = (at: number[][], r: number, fill: string) => at.map(([x, y]) => <circle key={`${x}-${y}`} cx={x} cy={y} r={r} fill={fill} />);
const dish = (
	<>
		<ellipse cx="24" cy="34" rx="22" ry="9" fill="#fff" stroke={RIM} strokeWidth="1.6" />
		<ellipse cx="24" cy="33" rx="16" ry="5.6" fill="#F3ECE3" />
	</>
);
const bowl = (a: string, b: string) => (
	<>
		<path d="M4 24h40a20 20 0 0 1-12 18.3V45H16v-2.7A20 20 0 0 1 4 24Z" fill={a} />
		<path d="M24 24h20a20 20 0 0 1-12 18.3V45h-8V24Z" fill={b} />
		{shine('M10 30c1 4 4 7 7 8.5')}
	</>
);
const riceMound = <path d="M7 32c0-10 6-17 14-17s14 7 14 17c-4 3-24 3-28 0Z" fill="#fff" stroke={RIM} strokeWidth="1.6" />;
const glass = (a: string, b: string, top: React.ReactNode) => (
	<>
		<path d="m29 14 5-11h5" stroke={ORANGE} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" fill="none" />
		<path d="M10 12h28l-3.2 30a3.5 3.5 0 0 1-3.5 3H16.7a3.5 3.5 0 0 1-3.5-3L10 12Z" fill="#fff" stroke={RIM} strokeWidth="1.6" />
		<path d="M11.8 18h24.4l-2.5 23a2.5 2.5 0 0 1-2.5 2.2H16.8a2.5 2.5 0 0 1-2.5-2.2L11.8 18Z" fill={a} />
		<path d="M24 18h12.2l-2.5 23a2.5 2.5 0 0 1-2.5 2.2H24V18Z" fill={b} />
		{top}
		{shine('M15.5 24l1.2 12')}
	</>
);
const ice = (
	<g fill="#fff" opacity=".5">
		<rect x="16" y="20" width="7" height="7" rx="1.8" transform="rotate(-12 19 23)" />
		<rect x="26" y="22" width="7" height="7" rx="1.8" transform="rotate(14 29 25)" />
	</g>
);
const whole = (a: string, b: string, top: React.ReactNode) => (
	<>
		<path d="M24 13c8-5 19-1 19 12 0 10-8 19-14 19-2 0-3-1-5-1s-3 1-5 1C13 44 5 35 5 25 5 12 16 8 24 13Z" fill={a} />
		<path d="M24 13c8-5 19-1 19 12 0 10-8 19-14 19-2 0-3-1-5-1V13Z" fill={b} />
		{top}
		{shine('M11 23c0-4 2-6 5-7')}
	</>
);

export const FOOD_ART = {
	/* ---- rice ---- */
	riceMeat: (
		<>
			{dish}
			{riceMound}
			{[0, 1, 2, 3].map((index) => (
				<path
					key={index}
					d={`M${19 + index * 5} 34c-2-5-1-10 3-12 3 2 4 8 2 12Z`}
					fill={index % 2 ? '#E9BE93' : '#DFAA78'}
					stroke={CRUST_D}
					strokeWidth="1.2"
				/>
			))}
			<circle cx="9.5" cy="34" r="4" fill="#CFE0A6" stroke={GREEN_D} strokeWidth="1.6" />
			<circle cx="14.5" cy="36" r="4" fill="#CFE0A6" stroke={GREEN_D} strokeWidth="1.6" />
		</>
	),
	riceBasil: (
		<>
			{dish}
			{riceMound}
			<path d="M21 35c0-7 5-12 11-11 6 0 10 5 9 10-4 4-16 4-20 1Z" fill={BROWN} />
			{dots(
				[
					[26, 30],
					[31, 28],
					[35, 32],
					[29, 34],
				],
				1.7,
				'#B98058',
			)}
			<path d="M30 25c1-4 5-5 8-4 0 3-4 6-8 4ZM36 30c3-2 6-1 7 1-2 2-5 2-7-1Z" fill={GREEN} />
			<path d="M26 33l4 1.5M33 26l1 3" stroke={RED} strokeWidth="2.2" strokeLinecap="round" />
		</>
	),
	riceEgg: (
		<>
			{dish}
			{riceMound}
			<path d="M17 18c3-6 11-7 15-3 5 0 8 4 6 8 2 4-2 8-7 7-4 4-11 3-13-1-6 0-6-8-1-11Z" fill="#fff" stroke={CRUST} strokeWidth="1.6" />
			<circle cx="27" cy="22" r="5" fill={AMBER} />
			<path d="M27 17a5 5 0 0 1 0 10Z" fill={AMBER_D} />
			<path d="M10 34c3-3 7-2 9 0M33 35c2-2 5-2 7-1" stroke={GREEN} strokeWidth="3" strokeLinecap="round" fill="none" />
		</>
	),
	friedRice: (
		<>
			{dish}
			<path d="M8 33c0-12 7-19 16-19s16 7 16 19c-5 3-27 3-32 0Z" fill="#F5D79B" />
			<path d="M24 14c9 0 16 7 16 19-3 1.5-9 2.3-16 2.3V14Z" fill="#EBC47A" />
			{dots(
				[
					[16, 24],
					[24, 19],
					[31, 25],
					[20, 30],
				],
				2,
				ORANGE,
			)}
			{dots(
				[
					[21, 24],
					[28, 30],
					[34, 30],
					[13, 30],
				],
				1.8,
				GREEN,
			)}
			<path d="M26 24l3-2M17 20l2-1" stroke="#fff" strokeWidth="2" strokeLinecap="round" />
		</>
	),
	riceCurry: (
		<>
			{dish}
			{riceMound}
			<path d="M20 36c-1-8 4-13 11-13s12 5 11 10c-5 4-17 5-22 3Z" fill={ORANGE} />
			<path d="M31 23c7 0 12 5 11 10-3 2-7 3.5-11 4V23Z" fill={ORANGE_D} />
			<rect x="24" y="28" width="6" height="4.5" rx="1.5" fill={CREAM} />
			<path d="M33 29c2-3 5-3 7-1-2 2-5 3-7 1Z" fill={GREEN} />
		</>
	),
	porridge: (
		<>
			<path d="M17 15c-2-3 2-4 0-8M31 15c-2-3 2-4 0-8" stroke={STEEL} strokeWidth="2.4" strokeLinecap="round" fill="none" />
			{bowl(BLUE, BLUE_D)}
			<ellipse cx="24" cy="24" rx="20" ry="5" fill="#fff" stroke={RIM} strokeWidth="1.2" />
			<circle cx="26" cy="23.5" r="3.2" fill={AMBER} />
			{dots(
				[
					[14, 24],
					[19, 22],
					[34, 25],
					[20, 26],
				],
				1.5,
				GREEN,
			)}
		</>
	),
	stickyRice: (
		<>
			<path d="M10 21c0-7 6-12 14-12s14 5 14 12Z" fill="#fff" stroke={RIM} strokeWidth="1.6" />
			<path d="M6 20h36l-3 19a5 5 0 0 1-5 4H14a5 5 0 0 1-5-4L6 20Z" fill={CRUST} />
			<path d="M24 20h18l-3 19a5 5 0 0 1-5 4H24V20Z" fill={CRUST_D} />
			<path d="M8 27h32M9 34h30M16 20l2 23M24 20v23M32 20l-2 23" stroke="#F0C88E" strokeWidth="1.8" />
			<rect x="4" y="18" width="40" height="4.5" rx="2.2" fill={BROWN} />
		</>
	),
	onigiri: (
		<>
			<path d="M20 8c2-4 6-4 8 0l15 25c3 5 0 9-5 9H10c-5 0-8-4-5-9L20 8Z" fill="#fff" stroke={RIM} strokeWidth="1.6" />
			<path d="M15 28h18v14H15Z" fill="#3E4A3A" />
			{dots(
				[
					[18, 18],
					[26, 14],
					[31, 22],
					[22, 23],
				],
				1.3,
				RIM,
			)}
		</>
	),
	/* ---- noodles ---- */
	noodles: (
		<>
			<path d="M32 3 23 22M39 5 28 22" stroke={BROWN} strokeWidth="2.6" strokeLinecap="round" />
			<path d="M8 24c1-8 8-11 16-11s15 3 16 11Z" fill="#FBE3A8" />
			<path d="M11 23c2-6 8-6 10 0M19 23c2-6 8-6 10 0M27 23c2-6 8-6 10 0" stroke={AMBER_D} strokeWidth="1.8" fill="none" />
			{dots(
				[
					[13, 20],
					[35, 20],
				],
				2.6,
				CLAY,
			)}
			<path d="M22 17c1-2 4-2 5 0" stroke={GREEN} strokeWidth="2.6" strokeLinecap="round" fill="none" />
			{bowl(ORANGE, ORANGE_D)}
		</>
	),
	noodlesRed: (
		<>
			<path d="M32 3 23 22M39 5 28 22" stroke={BROWN} strokeWidth="2.6" strokeLinecap="round" />
			{bowl('#fff', '#F0E8DF')}
			<ellipse cx="24" cy="24" rx="20" ry="5.5" fill={PINK_D} />
			<path d="M9 24c3-4 7-3 9 0M18 25c3-4 7-3 9 0M27 24c3-4 8-3 11 0" stroke="#fff" strokeWidth="2" strokeLinecap="round" fill="none" />
			<path d="M30 20c3-2 6-1 7 1-2 2-5 1-7-1Z" fill={GREEN} />
			<circle cx="15" cy="21" r="2.8" fill={CREAM} />
		</>
	),
	noodlePlate: (
		<>
			{dish}
			<path d="M8 33c0-11 7-17 16-17s16 6 16 17c-6 3-26 3-32 0Z" fill="#F3C173" />
			<path
				d="M12 31c2-8 9-9 11-1M20 29c2-9 10-9 12-1M27 32c2-6 8-6 10 0M16 22c3-4 8-5 12-3"
				stroke={CRUST_D}
				strokeWidth="1.9"
				strokeLinecap="round"
				fill="none"
			/>
			<path d="M29 16c4 0 7 3 6 7-2 0-3-1-3-3-2 0-3-2-3-4Z" fill={ORANGE} />
			<path d="M12 22l5-5M16 24l3-5" stroke={GREEN} strokeWidth="2.4" strokeLinecap="round" />
			<path d="M36 37a6 6 0 0 1 8-5" stroke={GREEN_D} strokeWidth="4" strokeLinecap="round" fill="none" />
		</>
	),
	riceNoodles: (
		<>
			{dish}
			<path d="M9 32c0-8 5-12 10-12s10 4 10 12c-5 2-15 2-20 0Z" fill="#fff" stroke={RIM} strokeWidth="1.6" />
			<path d="M13 31c0-6 4-8 6-8s6 2 6 8M17 31c0-4 1-5 2-5s2 1 2 5" stroke={RIM} strokeWidth="1.6" fill="none" />
			<path d="M22 36c-1-8 4-12 10-12s11 4 10 9c-5 4-15 5-20 3Z" fill={AMBER} />
			<path d="M32 24c6 0 11 4 10 9-3 2-6 3.2-10 3.7V24Z" fill={AMBER_D} />
			<path d="M11 20c1-4 5-5 8-4-1 3-4 5-8 4Z" fill={GREEN} />
			{dots(
				[
					[28, 30],
					[35, 29],
				],
				1.8,
				RED,
			)}
		</>
	),
	pasta: (
		<>
			{dish}
			<path d="M8 33c0-10 7-16 16-16s16 6 16 16c-6 3-26 3-32 0Z" fill="#F7D98B" />
			<path
				d="M12 31c3-8 10-8 12 0M22 31c3-8 11-8 13 0M15 24c5-5 13-5 18 0"
				stroke={AMBER_D}
				strokeWidth="2"
				strokeLinecap="round"
				fill="none"
			/>
			<path d="M16 21c1-6 14-7 17 0-4 5-13 5-17 0Z" fill={RED} />
			<path d="M22 14c1-4 5-5 8-3-1 3-5 5-8 3Z" fill={GREEN} />
		</>
	),
	/* ---- curries, salads, vegetables ---- */
	curry: (
		<>
			<path d="M17 15c-2-3 2-4 0-8M31 15c-2-3 2-4 0-8" stroke={STEEL} strokeWidth="2.4" strokeLinecap="round" fill="none" />
			{bowl('#fff', '#F0E8DF')}
			<ellipse cx="24" cy="24" rx="20" ry="5.5" fill={ORANGE} />
			<path d="M12 24c4-3 8 2 12 0s6-2 9 0" stroke={CREAM} strokeWidth="2.2" strokeLinecap="round" fill="none" />
			<path d="M31 20c3-3 7-2 8 0-2 3-6 2-8 0Z" fill={GREEN} />
			<circle cx="16" cy="20.5" r="2.6" fill={CLAY_D} />
		</>
	),
	greenCurry: (
		<>
			<path d="M17 15c-2-3 2-4 0-8M31 15c-2-3 2-4 0-8" stroke={STEEL} strokeWidth="2.4" strokeLinecap="round" fill="none" />
			{bowl('#fff', '#F0E8DF')}
			<ellipse cx="24" cy="24" rx="20" ry="5.5" fill="#B4C77D" />
			<path d="M10 25c4-3 8 2 12 0s7-2 10 0" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" fill="none" />
			<path d="M30 20c3-3 7-2 8 0-2 3-6 2-8 0Z" fill={GREEN_D} />
			<path d="M20 21l5-1.5" stroke={RED} strokeWidth="2.6" strokeLinecap="round" />
			<circle cx="14" cy="21" r="2.6" fill={GREEN_D} />
		</>
	),
	clearSoup: (
		<>
			<path d="M17 15c-2-3 2-4 0-8M31 15c-2-3 2-4 0-8" stroke={STEEL} strokeWidth="2.4" strokeLinecap="round" fill="none" />
			{bowl(GREEN, GREEN_D)}
			<ellipse cx="24" cy="24" rx="20" ry="5.5" fill="#FBEBC6" />
			<rect x="13" y="20.5" width="7" height="5" rx="1.5" fill="#fff" stroke={RIM} />
			<rect x="27" y="22" width="7" height="5" rx="1.5" fill="#fff" stroke={RIM} />
			<path d="M21 21c2-3 5-2 6 0-2 2-4 2-6 0Z" fill={GREEN} />
		</>
	),
	thaiSalad: (
		<>
			{dish}
			<path d="M8 33c0-10 7-16 16-16s16 6 16 16c-6 3-26 3-32 0Z" fill="#DDE6B4" />
			<path
				d="M11 31 19 20M17 33l5-14M24 33l1-14M30 33l-1-13M36 31l-7-11M14 25l18 6M15 30l19-6"
				stroke="#B9C97C"
				strokeWidth="2"
				strokeLinecap="round"
			/>
			<circle cx="16" cy="27" r="3.6" fill={RED} />
			<circle cx="32" cy="26" r="3.6" fill={RED} />
			<path d="M22 24l5 4" stroke={ORANGE} strokeWidth="2.6" strokeLinecap="round" />
			{dots(
				[
					[21, 31],
					[27, 33],
				],
				1.8,
				CRUST_D,
			)}
		</>
	),
	larb: (
		<>
			{dish}
			<path d="M9 33c0-9 6-14 15-14s15 5 15 14c-6 3-24 3-30 0Z" fill={CLAY} />
			<path d="M24 19c9 0 15 5 15 14-3 1.5-9 2.3-15 2.3V19Z" fill={CLAY_D} />
			{dots(
				[
					[15, 28],
					[21, 24],
					[28, 27],
					[34, 30],
					[22, 32],
				],
				1.9,
				'#E4B29C',
			)}
			<path d="M17 19c0-4 4-6 8-5 0 4-4 7-8 5ZM27 20c2-4 6-4 9-2-1 4-6 5-9 2Z" fill={GREEN} />
			<path d="M18 29l3 2M30 23l2 3" stroke={RED} strokeWidth="2.2" strokeLinecap="round" />
		</>
	),
	salad: (
		<>
			<path d="M9 22c-3-7 4-11 8-8 1-6 11-7 14-1 6-2 11 4 8 9Z" fill={GREEN} />
			<path d="M24 10c3 0 6 1 7 3 6-2 11 4 8 9H24V10Z" fill={GREEN_D} />
			<circle cx="16" cy="19" r="4" fill={RED} />
			<circle cx="31" cy="18" r="3.6" fill="#CFE0A6" stroke="#fff" strokeWidth="1.6" />
			{bowl('#fff', '#F0E8DF')}
			<rect x="3" y="22" width="42" height="3.6" rx="1.8" fill={RIM} />
		</>
	),
	stirFry: (
		<>
			{dish}
			<path d="M9 33c-1-9 5-14 11-13 6-4 19 0 19 13-6 3-24 3-30 0Z" fill={GREEN} />
			<path d="M26 18c7 0 13 5 13 15-3 1.5-8 2.3-13 2.3V18Z" fill={GREEN_D} />
			<path d="M13 29c3-3 6-2 8 0M24 25c3-3 7-2 9 1" stroke="#CFE0A6" strokeWidth="2.2" strokeLinecap="round" fill="none" />
			<path d="M15 24l5-2M28 31l5 1" stroke={ORANGE} strokeWidth="3.4" strokeLinecap="round" />
			{dots(
				[
					[23, 31],
					[34, 27],
				],
				2.3,
				CREAM,
			)}
		</>
	),
	cucumber: (
		<>
			<rect x="3" y="14" width="36" height="15" rx="7.5" fill={GREEN} transform="rotate(-24 21 21)" />
			<path d="M9 26l3-1M17 22l3-1M25 18l3-1" stroke={GREEN_D} strokeWidth="2.4" strokeLinecap="round" />
			<circle cx="33" cy="33" r="11" fill="#E4EFC6" stroke={GREEN_D} strokeWidth="3" />
			{dots(
				[
					[33, 28],
					[29, 32],
					[37, 32],
					[31, 37],
					[35.5, 37],
				],
				1.3,
				'#B9C97C',
			)}
		</>
	),
	mushroom: (
		<>
			<path d="M17 24h14l1 15a5 5 0 0 1-5 5h-6a5 5 0 0 1-5-5l1-15Z" fill={CREAM} stroke={RIM} strokeWidth="1.6" />
			<path d="M4 25C4 12 13 5 24 5s20 7 20 20c-8 4-32 4-40 0Z" fill={CLAY} />
			<path d="M24 5c11 0 20 7 20 20-4 2-12 3-20 3V5Z" fill={CLAY_D} />
			{dots(
				[
					[15, 15],
					[24, 12],
					[33, 17],
				],
				2.8,
				CREAM,
			)}
		</>
	),
	chili: (
		<>
			<path d="M30 12c4 2 6 6 6 10 0 12-12 21-31 21 12-3 16-10 17-18 1-6 3-11 8-13Z" fill={RED} />
			<path d="M36 22c0 12-12 21-31 21 16-1 24-9 25-21 0-4 0-7 1-9 3 2 5 5 5 9Z" fill={RED_D} />
			<path d="M26 14c2-4 7-5 10-2 1 3-1 5-3 5-2-2-5-3-7-3Z" fill={GREEN} />
			<path d="M33 11c1-4 4-6 7-6" stroke={GREEN_D} strokeWidth="3.2" strokeLinecap="round" fill="none" />
			{shine('M26 20c-1 5-2 9-5 12')}
		</>
	),
	/* ---- meat, seafood, egg, tofu ---- */
	skewer: (
		<>
			<path d="M5 43 43 5" stroke={CRUST} strokeWidth="3" strokeLinecap="round" />
			{[0, 1, 2].map((index) => (
				<g key={index} transform={`translate(${15 + index * 9} ${33 - index * 9}) rotate(-45)`}>
					<rect x="-6" y="-8" width="11" height="16" rx="4.5" fill={CLAY} />
					<path d="M0-8h.5A4.5 4.5 0 0 1 5-3.5v7A4.5 4.5 0 0 1 .5 8H0V-8Z" fill={CLAY_D} />
					<path d="M-3.5-3v6" stroke={BROWN} strokeWidth="1.8" strokeLinecap="round" />
				</g>
			))}
		</>
	),
	steak: (
		<>
			<path d="M6 22C6 12 16 6 27 7c10 1 17 8 16 17-1 10-11 18-22 17C11 40 6 33 6 22Z" fill={CREAM} stroke={RIM} strokeWidth="1.6" />
			<path d="M10 22c0-7 8-12 17-11 7 1 12 6 12 12-1 8-9 14-18 13-7-1-11-6-11-14Z" fill={CLAY} />
			<path d="M27 11c7 1 12 6 12 12-1 6-6 11-12 12.7V11Z" fill={CLAY_D} />
			<circle cx="19" cy="20" r="4" fill={CREAM} />
			<path d="M22 31c3 0 6-1 8-3M28 22c2 0 4-1 5-2" stroke="#F0C7B4" strokeWidth="2.2" strokeLinecap="round" fill="none" />
		</>
	),
	crispyPork: (
		<>
			{[0, 1, 2].map((index) => (
				<g key={index} transform={`translate(${index * 9 - 4} ${10 - index * 5}) rotate(-12 18 22)`}>
					<rect x="9" y="11" width="14" height="24" rx="3.5" fill={CRUST} />
					<path d="M9 19h14v6H9Z" fill={CREAM} />
					<path d="M9 25h14v5H9Z" fill={PINK_D} />
					<path d="M9 30h14v1.5a3.5 3.5 0 0 1-3.5 3.5h-7A3.5 3.5 0 0 1 9 31.5V30Z" fill={CLAY} />
				</g>
			))}
		</>
	),
	sausage: (
		<>
			<g transform="rotate(-35 24 24)">
				<path d="M2 18l5 3v6l-5 3ZM46 18l-5 3v6l5 3Z" fill={BROWN} />
				<rect x="5" y="15" width="38" height="18" rx="9" fill={RED} />
				<path d="M5 24h38a9 9 0 0 1-9 9H14a9 9 0 0 1-9-9Z" fill={RED_D} />
				<path d="M15 18.5l4 7M23 18.5l4 7M31 18.5l4 7" stroke="#F3B0A6" strokeWidth="2.4" strokeLinecap="round" />
			</g>
		</>
	),
	meatballs: (
		<>
			<path d="M5 43 43 5" stroke={CRUST} strokeWidth="3" strokeLinecap="round" />
			{[
				[14, 34],
				[24, 24],
				[34, 14],
			].map(([x, y]) => (
				<g key={x}>
					<circle cx={x} cy={y} r="8" fill={CLAY} />
					<path d={`M${x} ${y - 8}a8 8 0 0 1 0 16Z`} fill={CLAY_D} />
					<circle cx={x - 3} cy={y - 3} r="1.6" fill="#fff" opacity=".5" />
				</g>
			))}
		</>
	),
	friedPieces: (
		<>
			{dish}
			<path d="M8 29c-1-6 4-10 9-8 4-2 9 1 8 6 1 5-4 8-9 7-4 1-8-1-8-5Z" fill={CRUST} />
			<path d="M22 30c-1-6 4-10 9-8 5-1 10 2 9 7 0 5-5 7-9 6-5 1-9-1-9-5Z" fill={CRUST_D} />
			<path d="M15 19c-1-6 4-10 9-8 5-1 9 2 8 7 0 5-4 7-9 6-4 1-8-1-8-5Z" fill={AMBER} />
			{dots(
				[
					[13, 27],
					[19, 29],
					[28, 28],
					[34, 30],
					[21, 17],
					[26, 19],
				],
				1.5,
				'#FBE3A8',
			)}
		</>
	),
	friedFish: (
		<>
			{dish}
			<path d="M6 25c5-8 13-12 22-10 4 1 7 3 9 6l7-5v17l-7-5c-2 3-5 5-9 6-9 2-17-1-22-9Z" fill={CRUST} />
			<path d="M6 25c5 8 13 11 22 9 4-1 7-3 9-6l7 5v-8H6Z" fill={CRUST_D} />
			<circle cx="14" cy="22.5" r="2" fill={BROWN_D} />
			<path d="M20 19l4 11M26 18l4 11" stroke={BROWN} strokeWidth="2.2" strokeLinecap="round" />
		</>
	),
	squid: (
		<>
			<path d="M24 2c9 6 12 13 10 24H14C12 15 15 8 24 2Z" fill={PINK} />
			<path d="M24 2c9 6 12 13 10 24H24V2Z" fill={PINK_D} />
			<path d="M14 14 6 22l8 1ZM34 14l8 8-8 1Z" fill={PINK_D} />
			<path
				d="M16 26c-1 7-5 9-4 16M21 27c0 7-2 10-1 17M27 27c0 7 2 10 1 17M32 26c1 7 5 9 4 16"
				stroke={PINK_D}
				strokeWidth="3.4"
				strokeLinecap="round"
				fill="none"
			/>
			{dots(
				[
					[20, 21],
					[28, 21],
				],
				1.9,
				BROWN_D,
			)}
		</>
	),
	crab: (
		<>
			<path d="M11 22C4 20 2 13 6 7c1 4 4 4 6 2 2 5 1 10-1 13ZM37 22c7-2 9-9 5-15-1 4-4 4-6 2-2 5-1 10 1 13Z" fill={ORANGE} />
			<path d="M9 34l-6 4M12 38l-4 6M39 34l6 4M36 38l4 6" stroke={ORANGE_D} strokeWidth="3.2" strokeLinecap="round" />
			<ellipse cx="24" cy="30" rx="16" ry="12" fill={ORANGE} />
			<path d="M24 18c9 0 16 5 16 12s-7 12-16 12V18Z" fill={ORANGE_D} />
			<path d="M19 20v-5M29 20v-5" stroke={ORANGE_D} strokeWidth="2.4" />
			{dots(
				[
					[19, 14],
					[29, 14],
				],
				2.4,
				BROWN_D,
			)}
			<path d="M18 33c3 3 9 3 12 0" stroke={CREAM} strokeWidth="2.2" strokeLinecap="round" fill="none" />
		</>
	),
	shell: (
		<>
			<path d="M24 42 5 24C5 12 14 5 24 5s19 7 19 19L24 42Z" fill={PINK} />
			<path d="M24 5c10 0 19 7 19 19L24 42V5Z" fill={PINK_D} />
			<path d="M24 40V9M22 39 12 12M26 39l10-27M20 38 6 20M28 38l14-18" stroke={CREAM} strokeWidth="1.8" strokeLinecap="round" />
			<path d="M16 37h16l-3 7H19Z" fill={CLAY} />
		</>
	),
	boiledEgg: (
		<>
			<path d="M17 5c8 0 14 11 14 20a14 14 0 0 1-28 0C3 16 9 5 17 5Z" fill={CREAM} stroke={RIM} strokeWidth="1.6" />
			{shine('M9 20c1-4 3-7 5-9', 2.8)}
			<path d="M32 15c7 0 13 9 13 17a13 12 0 0 1-26 0c0-8 6-17 13-17Z" fill="#fff" stroke={RIM} strokeWidth="1.6" />
			<circle cx="32" cy="32" r="6.8" fill={AMBER} />
			<path d="M32 25.2a6.8 6.8 0 0 1 0 13.6Z" fill={AMBER_D} />
		</>
	),
	omelette: (
		<>
			{dish}
			<path d="M5 30c0-9 9-15 20-15s18 6 18 14c-8 8-31 9-38 1Z" fill={AMBER} />
			<path d="M5 30c7 8 30 7 38-1-1-4-3-7-7-9 1 6-18 12-31 10Z" fill={AMBER_D} />
			<path d="M14 22c3-2 6-2 9-1M27 20c3 0 5 1 7 2" stroke="#FBE3A8" strokeWidth="2.4" strokeLinecap="round" fill="none" />
			{dots(
				[
					[19, 26],
					[28, 25],
				],
				1.6,
				GREEN,
			)}
		</>
	),
	tofu: (
		<>
			<path d="M6 17 24 9l18 8-18 8L6 17Z" fill="#fff" stroke={RIM} strokeWidth="1.6" strokeLinejoin="round" />
			<path d="M6 17l18 8v17L6 33V17Z" fill={CREAM} stroke={RIM} strokeWidth="1.6" strokeLinejoin="round" />
			<path d="M42 17 24 25v17l18-9V17Z" fill="#F0E2CF" stroke={RIM} strokeWidth="1.6" strokeLinejoin="round" />
			<path d="M18 16c3-3 8-3 11 0" stroke={GREEN} strokeWidth="3" strokeLinecap="round" fill="none" />
		</>
	),
	can: (
		<>
			<path d="M5 15v18c0 5 8 9 19 9s19-4 19-9V15Z" fill={BLUE} />
			<path d="M24 15h19v18c0 5-8 9-19 9V15Z" fill={BLUE_D} />
			<ellipse cx="24" cy="15" rx="19" ry="8" fill="#E9E2DA" stroke={STEEL} strokeWidth="1.6" />
			<ellipse cx="24" cy="15" rx="8" ry="3" fill={STEEL} opacity=".5" />
			<path d="M13 31c4-5 10-5 14 0l5-3v7l-5-3c-4 5-10 4-14-1Z" fill={CREAM} />
		</>
	),
	/* ---- bread, bakery, fast food ---- */
	bread: (
		<>
			<path d="M7 19C2 12 8 6 15 6h18c7 0 13 6 8 13v19a5 5 0 0 1-5 5H12a5 5 0 0 1-5-5V19Z" fill={CRUST_D} />
			<path d="M11 18c-3-4 0-8 5-8h16c5 0 8 4 5 8v18a3 3 0 0 1-3 3H14a3 3 0 0 1-3-3V18Z" fill="#FBE3B8" />
			{dots(
				[
					[18, 20],
					[28, 17],
					[31, 28],
					[20, 31],
				],
				1.5,
				'#EBC88C',
			)}
		</>
	),
	croissant: (
		<>
			<path d="M3 33C3 18 12 8 24 8s21 10 21 25c0 5-5 6-8 2-2-5-6-8-13-8s-11 3-13 8c-3 4-8 3-8-2Z" fill={CRUST} />
			<path d="M24 8c12 0 21 10 21 25 0 5-5 6-8 2-2-5-6-8-13-8V8Z" fill={CRUST_D} />
			<path
				d="M17 10c-1 6 0 12 2 17M31 10c1 6 0 12-2 17M8 18c2 5 4 9 7 11M40 18c-2 5-4 9-7 11"
				stroke="#F3CE93"
				strokeWidth="2.4"
				strokeLinecap="round"
				fill="none"
			/>
		</>
	),
	sandwich: (
		<>
			<path d="M4 34 24 7l20 27Z" fill="#FBE3B8" stroke={CRUST} strokeWidth="2.6" strokeLinejoin="round" />
			<path d="M3 34h42v4H3Z" fill={GREEN} />
			<path d="M4 37c3 3 5-1 8 1s5 2 8 0 5 2 8 0 5 2 8 0 5 1 8-1v3H4Z" fill={PINK_D} />
			<rect x="3" y="39" width="42" height="6" rx="2.5" fill={CRUST} />
			{dots(
				[
					[21, 22],
					[27, 27],
					[18, 29],
				],
				1.5,
				'#EBC88C',
			)}
		</>
	),
	donut: (
		<>
			<circle cx="24" cy="24" r="20" fill={CRUST} />
			<path d="M24 5c11 0 19 8 19 18 0 4-4 3-6 6s-5 1-7 4-5 1-8 2-5-2-8-3-3-4-6-5-3-2-3-5C5 12 13 5 24 5Z" fill={PINK} />
			<circle cx="24" cy="22" r="7" fill="var(--color-surface-2, #F3E9DF)" stroke={CRUST_D} strokeWidth="2" />
			<path d="M12 17l2-3M20 10l3 1M32 11l2 3M38 21l-1 3M12 26l3 1M30 31l2-2" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" />
		</>
	),
	cake: (
		<>
			<path d="M4 22 32 9c7 2 12 7 12 13Z" fill={CREAM} stroke={RIM} strokeWidth="1.6" strokeLinejoin="round" />
			<path d="M4 22h40v18a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3V22Z" fill="#F7D08A" />
			<path d="M4 22h40v5H4ZM4 32h40v4H4Z" fill="#fff" />
			<circle cx="27" cy="11" r="5" fill={RED} />
			<path d="M27 6c0-2 1-3 3-3" stroke={GREEN_D} strokeWidth="2.2" strokeLinecap="round" fill="none" />
		</>
	),
	chocCake: (
		<>
			<path d="M4 22 32 9c7 2 12 7 12 13Z" fill={BROWN_D} />
			<path d="M4 22h40v18a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3V22Z" fill={BROWN} />
			<path d="M4 22h40v4H4ZM4 32h40v3.5H4Z" fill={CREAM} />
			{dots(
				[
					[19, 18],
					[27, 15],
					[34, 17],
				],
				1.8,
				AMBER,
			)}
		</>
	),
	swissRoll: (
		<>
			<path d="M22 9h14a9 14 0 0 1 0 30H22Z" fill={CRUST} />
			<circle cx="20" cy="24" r="16" fill="#F7D08A" stroke={CRUST_D} strokeWidth="2.4" />
			<path
				d="M20 24c0-3 5-3 5 1 0 6-11 6-11-1 0-9 17-9 17 1 0 5-3 8-6 9"
				stroke={RED}
				strokeWidth="2.8"
				strokeLinecap="round"
				fill="none"
			/>
		</>
	),
	eclair: (
		<g transform="rotate(-22 24 24)">
			<rect x="2" y="19" width="44" height="17" rx="8.5" fill={CRUST} />
			<path d="M5 27h38" stroke={CREAM} strokeWidth="4" strokeLinecap="round" />
			<path d="M3 24c0-6 5-9 9-9h24c4 0 9 3 9 9-3 3-5-1-8 1s-5-1-8 1-5-2-8 0-5-2-8-1-7 2-10-1Z" fill={BROWN_D} />
			{shine('M11 19h14')}
		</g>
	),
	pie: (
		<>
			<path d="M5 23h38l-4 15a5 5 0 0 1-5 4H14a5 5 0 0 1-5-4L5 23Z" fill={CRUST_D} />
			<path d="M13 24l2 18M20 24l1 18M28 24l-1 18M35 24l-2 18" stroke={CRUST} strokeWidth="2.2" />
			<path d="M3 24c0-10 9-16 21-16s21 6 21 16c-3 3-5-1-8 1s-5-1-8 1-7-2-10 0-5-2-8-1-5 2-8-1Z" fill={AMBER} />
			<path d="M17 14l-2 5M24 12v6M31 14l2 5" stroke={CRUST_D} strokeWidth="2.6" strokeLinecap="round" />
		</>
	),
	pizza: (
		<>
			<path d="M4 12C16 4 32 4 44 12L26 43a2.4 2.4 0 0 1-4 0L4 12Z" fill={AMBER} />
			<path d="M2 13C14 3 34 3 46 13l-3 5C33 10 15 10 5 18l-3-5Z" fill={CRUST} />
			{dots(
				[
					[18, 20],
					[30, 21],
					[24, 31],
				],
				3.8,
				RED,
			)}
			<path d="M23 18l3 2M28 28l2-1M18 27l2 1" stroke={GREEN_D} strokeWidth="2.4" strokeLinecap="round" />
		</>
	),
	burger: (
		<>
			<path d="M4 21C4 11 13 5 24 5s20 6 20 16Z" fill={CRUST} />
			<path d="M24 5c11 0 20 6 20 16H24V5Z" fill={CRUST_D} />
			<path d="M3 22h42v3c-3 4-5-1-8 1s-5 2-8 0-6 2-9 0-5 2-8 0-5 2-9-1v-3Z" fill={GREEN} />
			<rect x="4" y="28" width="40" height="7" rx="3.5" fill={BROWN} />
			<path d="M10 28h22l-6 5Z" fill={AMBER} />
			<path d="M4 36h40v2a6 6 0 0 1-6 6H10a6 6 0 0 1-6-6v-2Z" fill={CRUST} />
			{dots(
				[
					[16, 13],
					[24, 10],
					[31, 14],
				],
				1.4,
				CREAM,
			)}
		</>
	),
	fries: (
		<>
			{[
				[10, 10, -8],
				[16, 5, -3],
				[22, 3, 0],
				[28, 5, 4],
				[34, 9, 8],
			].map(([x, y, r]) => (
				<rect
					key={x}
					x={x - 1}
					y={y}
					width="5.5"
					height="28"
					rx="1.8"
					fill={x % 4 ? AMBER : '#FBD27C'}
					transform={`rotate(${r} ${x} 30)`}
				/>
			))}
			<path d="M6 21c8 5 28 5 36 0l-4 21a3 3 0 0 1-3 3H13a3 3 0 0 1-3-3L6 21Z" fill={RED} />
			<path d="M24 24.7c7 0 14-1.2 18-3.7l-4 21a3 3 0 0 1-3 3H24V24.7Z" fill={RED_D} />
		</>
	),
	roti: (
		<>
			<circle cx="24" cy="25" r="20" fill={CRUST} />
			<circle cx="24" cy="24" r="17" fill="#F7D08A" />
			{dots(
				[
					[16, 18],
					[31, 16],
					[34, 28],
					[18, 31],
					[25, 24],
				],
				2.6,
				CRUST,
			)}
			<path d="M9 21c6 5 9-5 15 0s9-5 15 0M10 30c6 4 9-4 14 0s9-4 14-1" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" fill="none" />
		</>
	),
	dough: (
		<>
			<path d="M8 40C2 34 8 27 14 22S26 5 34 5s9 8 4 14-12 9-16 15-9 11-14 6Z" fill={CRUST} />
			<path d="M14 43c-6-5-1-13 5-18S30 9 38 8s10 7 5 13-11 9-15 14-9 12-14 8Z" fill={AMBER} />
			{shine('M22 29c4-4 9-9 13-14', 3)}
		</>
	),
	bun: (
		<>
			<path d="M4 31C4 17 13 8 24 8s20 9 20 23c0 8-6 11-20 11S4 39 4 31Z" fill="#fff" stroke={RIM} strokeWidth="1.6" />
			<path
				d="M24 9c-4 4-5 8-5 12M24 9c4 4 5 8 5 12M24 9c-8 2-12 7-13 12M24 9c8 2 12 7 13 12"
				stroke={RIM}
				strokeWidth="2"
				strokeLinecap="round"
				fill="none"
			/>
			<circle cx="24" cy="10" r="3" fill={RED} />
		</>
	),
	chocolate: (
		<>
			<rect x="9" y="4" width="30" height="36" rx="4" fill={BROWN_D} />
			{[
				[12, 7],
				[25, 7],
				[12, 18],
				[25, 18],
			].map(([x, y]) => (
				<rect key={`${x}-${y}`} x={x} y={y} width="11" height="9" rx="2" fill={BROWN} />
			))}
			<path d="M6 28l5-3 5 3 5-3 5 3 5-3 5 3 6-3v17a3 3 0 0 1-3 3H9a3 3 0 0 1-3-3V28Z" fill={ORANGE} />
			<path d="M24 26.5 26 28l5-3 5 3 6-3v17a3 3 0 0 1-3 3H24V26.5Z" fill={ORANGE_D} />
		</>
	),
	proteinBar: (
		<g transform="rotate(-28 24 24)">
			<rect x="3" y="15" width="42" height="18" rx="4" fill={BROWN} />
			{dots(
				[
					[33, 20],
					[38, 25],
					[33, 29],
					[41, 19],
				],
				1.7,
				'#E9BE93',
			)}
			<path d="M1 13h25l3 3-3 3 3 4-3 4 3 4-3 4H1l2-3-2-4 2-4-2-4 2-4Z" fill={BLUE} />
			<rect x="7" y="21" width="14" height="6" rx="3" fill={CREAM} />
		</g>
	),
	chips: (
		<>
			<path d="M9 4h30l-2 5c3 10 3 20 0 30l2 5H9l2-5C8 29 8 19 11 9L9 4Z" fill={AMBER} />
			<path d="M24 4h15l-2 5c3 10 3 20 0 30l2 5H24V4Z" fill={AMBER_D} />
			<ellipse cx="24" cy="26" rx="10" ry="8" fill={CREAM} />
			<ellipse cx="22" cy="26" rx="5" ry="3.6" fill={CRUST} transform="rotate(-20 22 26)" />
			<ellipse cx="28" cy="27" rx="5" ry="3.6" fill="#F3C173" transform="rotate(20 28 27)" />
		</>
	),
	popcorn: (
		<>
			{[
				[13, 15, 6],
				[21, 10, 7],
				[30, 10, 7],
				[36, 16, 6],
				[25, 17, 6],
			].map(([x, y, r]) => (
				<circle key={x} cx={x} cy={y} r={r} fill={CREAM} stroke="#F0D9A8" strokeWidth="1.6" />
			))}
			<path d="M7 20h34l-4 22a3 3 0 0 1-3 3H14a3 3 0 0 1-3-3L7 20Z" fill={RED} />
			<path d="M14 20h6l1 25h-5ZM28 20h6l-2 25h-5Z" fill="#fff" />
		</>
	),
	/* ---- Thai sweets ---- */
	layerCake: (
		<>
			{[
				[4, 20, '#B8CC7E'],
				[23, 14, PINK],
			].map(([x, y, c]) => (
				<g key={x} transform={`translate(${x} ${y})`}>
					<rect width="21" height="24" rx="3.5" fill={String(c)} />
					<path d="M0 5h21v4H0ZM0 13.5h21v4H0Z" fill="#fff" opacity=".75" />
					<path d="M12 0h5.5A3.5 3.5 0 0 1 21 3.5v17a3.5 3.5 0 0 1-3.5 3.5H12Z" fill="#000" opacity=".07" />
				</g>
			))}
			<path d="M2 43h44" stroke={GREEN_D} strokeWidth="3.6" strokeLinecap="round" />
		</>
	),
	leafParcel: (
		<>
			<path d="M4 33 12 14c1-3 3-4 6-4h12c3 0 5 1 6 4l8 19c1 4-1 7-5 7H9c-4 0-6-3-5-7Z" fill={GREEN} />
			<path d="M24 10h6c3 0 5 1 6 4l8 19c1 4-1 7-5 7H24V10Z" fill={GREEN_D} />
			<path d="M12 14l12 11 12-11M24 25v15" stroke="#CFE0A6" strokeWidth="2" fill="none" />
			<path d="M3 30h42" stroke={CRUST} strokeWidth="3.4" strokeLinecap="round" />
			<path d="M24 30c-4-6-8-4-7-1s5 2 7 1c4-6 8-4 7-1s-5 2-7 1Z" fill="none" stroke={CRUST} strokeWidth="2.4" />
		</>
	),
	goldenSweet: (
		<>
			{dish}
			{[
				[15, 27],
				[33, 27],
				[24, 18],
			].map(([x, y]) => (
				<g key={x}>
					<path d={`M${x} ${y - 9}c4 3 8 5 8 10a8 7 0 0 1-16 0c0-5 4-7 8-10Z`} fill={AMBER} />
					<path d={`M${x} ${y - 9}c4 3 8 5 8 10a8 7 0 0 1-8 7Z`} fill={AMBER_D} />
					<path d={`M${x - 4} ${y + 1}c0-2 1-3 2-4`} stroke="#fff" strokeWidth="1.8" strokeLinecap="round" opacity=".6" fill="none" />
				</g>
			))}
		</>
	),
	goldenThreads: (
		<>
			{dish}
			<path d="M6 32c0-11 8-18 18-18s18 7 18 18c-6 4-30 4-36 0Z" fill={AMBER} />
			<path
				d="M8 30c5-9 14-13 30-9M7 33c9-8 20-9 34-5M12 22c7-5 16-6 22-3M14 35c8-5 16-5 24-3"
				stroke={AMBER_D}
				strokeWidth="2"
				strokeLinecap="round"
				fill="none"
			/>
			<path d="M10 27c5-6 12-9 20-9M18 32c6-3 12-3 18-2" stroke="#FBE3A8" strokeWidth="1.6" strokeLinecap="round" fill="none" />
		</>
	),
	coconutDessert: (
		<>
			{bowl(GREEN, GREEN_D)}
			<ellipse cx="24" cy="24" rx="20" ry="6" fill="#fff" stroke={RIM} strokeWidth="1.2" />
			<circle cx="15" cy="23" r="3.4" fill={PINK} />
			<circle cx="23" cy="21.5" r="3.4" fill="#B8CC7E" />
			<circle cx="31" cy="23.5" r="3.4" fill={AMBER} />
			<circle cx="22" cy="26.5" r="2.8" fill={PURPLE} />
			<path d="M33 18 42 5" stroke={STEEL} strokeWidth="3.4" strokeLinecap="round" />
		</>
	),
	greenThreads: (
		<>
			{bowl('#fff', '#F0E8DF')}
			<ellipse cx="24" cy="24" rx="20" ry="6" fill="#FFFDF8" stroke={RIM} strokeWidth="1.2" />
			<path
				d="M11 24c2-3 5-3 7 0M17 22c2-3 5-2 7 1M24 25c2-3 5-3 7 0M29 22c2-2 5-2 7 1"
				stroke={GREEN}
				strokeWidth="3"
				strokeLinecap="round"
				fill="none"
			/>
			<rect x="20" y="15" width="8" height="7" rx="2" fill="#D6E8F6" transform="rotate(-12 24 18)" />
		</>
	),
	custard: (
		<>
			<path d="M5 19 24 11l19 8-19 8L5 19Z" fill={BROWN} />
			<path d="M5 19l19 8v15L5 33V19Z" fill={AMBER} />
			<path d="M43 19l-19 8v15l19-9V19Z" fill={AMBER_D} />
			<path d="M17 18.5l5-2M24 21l5-2M24 16l3-1" stroke="#E9BE93" strokeWidth="2.2" strokeLinecap="round" />
		</>
	),
	blackJelly: (
		<>
			<path d="M5 19 24 11l19 8-19 8L5 19Z" fill="#6E7D55" />
			<path d="M5 19l19 8v15L5 33V19Z" fill="#4E5B3C" />
			<path d="M43 19l-19 8v15l19-9V19Z" fill="#3E4A30" />
			<path d="M15 18l4-1.5M22 21.5l4-2M24 15.5l4 1M30 19l3-1" stroke="#fff" strokeWidth="2" strokeLinecap="round" />
		</>
	),
	jelly: (
		<>
			<path d="M10 14c0-5 28-5 28 0l5 22c1 5-39 5-38 0l5-22Z" fill="#B8CC7E" />
			<path d="M24 10c7 0 14 1.3 14 4l5 22c.5 2.5-9 3.8-19 3.8V10Z" fill="#9DB461" />
			<ellipse cx="24" cy="14" rx="14" ry="4.6" fill="#fff" />
			<path d="M3 42h42" stroke={RIM} strokeWidth="3.6" strokeLinecap="round" />
			{shine('M12 24l-2 9')}
		</>
	),
	lookChoup: (
		<>
			<circle cx="14" cy="29" r="10" fill={RED} />
			<path d="M14 19a10 10 0 0 1 0 20Z" fill={RED_D} />
			<path d="M22 18c9-3 21 3 22 12-4 6-13 6-18 1-3-3-5-8-4-13Z" fill={AMBER} />
			<path d="M22 18c9-3 21 3 22 12-9 0-17-4-22-12Z" fill={AMBER_D} />
			<path
				d="M14 20c0-6 3-11 9-13M14 12c-5-3-9 0-10 3 4 2 8 1 10-3ZM23 17c0-4 2-7 6-8"
				stroke={GREEN_D}
				strokeWidth="2.4"
				strokeLinecap="round"
				fill={GREEN}
			/>
			{shine('M8 27c1-2 2-3 4-4')}
		</>
	),
	cupSweet: (
		<>
			{[
				[14, 29],
				[34, 29],
				[24, 14],
			].map(([x, y]) => (
				<g key={x}>
					<path d={`M${x - 10} ${y}h20l-3 11a3 3 0 0 1-3 2h-8a3 3 0 0 1-3-2l-3-11Z`} fill={BLUE} />
					<path d={`M${x} ${y}h10l-3 11a3 3 0 0 1-3 2h-4Z`} fill={BLUE_D} />
					<ellipse cx={x} cy={y} rx="10" ry="4" fill="#fff" stroke={RIM} strokeWidth="1.2" />
					<ellipse cx={x} cy={y} rx="6" ry="2" fill="#D9E6B4" />
				</g>
			))}
		</>
	),
	sweetBalls: (
		<>
			{dish}
			{[
				[14, 27],
				[34, 27],
				[24, 29],
				[19, 18],
				[29, 18],
			].map(([x, y], index) => (
				<circle key={index} cx={x} cy={y} r="7" fill={['#B8CC7E', PINK, '#fff', '#fff', '#C9B4DB'][index]} stroke={RIM} strokeWidth="1.2" />
			))}
			<path
				d="M13 24l2 1M34 24l2 1M23 27l2 1M18 15l2 1M28 15l2 1M30 20l2-1M16 29l2-1"
				stroke="#fff"
				strokeWidth="2"
				strokeLinecap="round"
			/>
		</>
	),
	friedBanana: (
		<>
			{dish}
			{[
				[6, 26, -12],
				[16, 17, 8],
				[22, 27, -6],
			].map(([x, y, r]) => (
				<g key={x} transform={`rotate(${r} ${x + 10} ${y})`}>
					<path d={`M${x} ${y + 2}c0-7 6-9 11-8 6-1 11 3 10 8-1 5-6 6-11 5-5 1-10 0-10-5Z`} fill={CRUST} />
					<path d={`M${x + 4} ${y + 2}c4 2 9 2 13-1`} stroke="#F7D08A" strokeWidth="2.6" strokeLinecap="round" fill="none" />
				</g>
			))}
			{dots(
				[
					[12, 24],
					[25, 14],
					[31, 25],
				],
				1.2,
				'#fff',
			)}
		</>
	),
	mangoRice: (
		<>
			{dish}
			<path d="M5 32c0-8 5-13 11-13s11 5 11 13c-5 2-17 2-22 0Z" fill="#fff" stroke={RIM} strokeWidth="1.6" />
			{[0, 1, 2].map((index) => (
				<path key={index} d={`M${23 + index * 6} 35c-2-7 0-13 5-15 3 4 3 11 0 15Z`} fill={index % 2 ? AMBER_D : AMBER} />
			))}
			{dots(
				[
					[12, 25],
					[17, 23],
					[20, 28],
				],
				1.2,
				AMBER_D,
			)}
		</>
	),
	flourSweet: (
		<>
			<circle cx="24" cy="24" r="19" fill={CREAM} stroke={RIM} strokeWidth="1.8" />
			{[0, 60, 120, 180, 240, 300].map((r) => (
				<ellipse key={r} cx="24" cy="14" rx="4.6" ry="6.5" fill="#F0D9A8" transform={`rotate(${r} 24 24)`} />
			))}
			<circle cx="24" cy="24" r="4" fill={CRUST} />
		</>
	),
	steamedSweet: (
		<>
			<path d="M3 34c8 9 34 9 42 0-5-5-37-5-42 0Z" fill={GREEN} />
			<path d="M8 32c-2-9 5-15 14-15 10 0 18 5 18 14-6 6-26 7-32 1Z" fill="#B98A63" />
			<path d="M24 17c9 0 16 5 16 14-4 4-10 5.6-16 5.8V17Z" fill="#A27450" />
			<path d="M14 23l5-2M23 21l5 1M18 28l5-1M29 27l5 1" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" />
		</>
	),
	iceCream: (
		<>
			<path d="M13 23h22L24 46 13 23Z" fill={CRUST} />
			<path d="M17 24l11 13M31 24 20 37" stroke={CRUST_D} strokeWidth="1.8" />
			<circle cx="17" cy="17" r="9" fill={PINK} />
			<circle cx="31" cy="17" r="9" fill={CREAM} stroke={RIM} strokeWidth="1.2" />
			<circle cx="24" cy="10" r="8.5" fill={BROWN} />
			<path d="M8 22h32" stroke="#F7D08A" strokeWidth="3.6" strokeLinecap="round" />
		</>
	),
	/* ---- fruit and more ---- */
	apple: whole(
		RED,
		RED_D,
		<path d="M24 14c0-5 1-8 4-10M26 9c3-4 8-4 10-2-2 4-7 5-10 2Z" stroke={GREEN_D} strokeWidth="2.4" strokeLinecap="round" fill={GREEN} />,
	),
	guava: whole(
		'#B8CC7E',
		'#9DB461',
		<path d="M24 13c0-4 1-6 3-8M27 8c3-3 7-3 9-1-2 3-6 4-9 1Z" stroke={GREEN_D} strokeWidth="2.4" strokeLinecap="round" fill={GREEN} />,
	),
	orange: (
		<>
			<circle cx="24" cy="26" r="18" fill="#F08A3C" />
			<path d="M24 8a18 18 0 0 1 0 36Z" fill={ORANGE} />
			<path d="M24 9c3-5 9-6 13-3-3 5-9 6-13 3Z" fill={GREEN} />
			<circle cx="24" cy="10" r="2" fill={GREEN_D} />
			{shine('M11 24c1-5 4-8 8-9')}
			{dots(
				[
					[18, 32],
					[26, 36],
					[32, 28],
				],
				1.2,
				'#C9571F',
			)}
		</>
	),
	mango: (
		<>
			<path d="M30 7c10 2 16 12 12 22-5 12-19 17-29 12C3 36 2 24 10 18 17 13 21 5 30 7Z" fill={AMBER} />
			<path d="M30 7c10 2 16 12 12 22-5 12-19 17-29 12 17 0 26-13 17-34Z" fill={AMBER_D} />
			<path d="M30 8c1-4 4-6 8-6-1 4-4 6-8 6Z" fill={GREEN} />
			{shine('M9 28c1-4 4-7 8-9')}
		</>
	),
	watermelon: (
		<>
			<path d="M3 16h42a21 21 0 0 1-42 0Z" transform="translate(0 2)" fill={GREEN_D} />
			<path d="M6 17h36a18 18 0 0 1-36 0Z" fill="#EAF2D2" />
			<path d="M9 16h30a15 15 0 0 1-30 0Z" fill={RED} />
			{dots(
				[
					[18, 21],
					[24, 25],
					[30, 21],
				],
				1.6,
				BROWN_D,
			)}
		</>
	),
	pineapple: (
		<>
			<path d="M24 16C18 14 15 9 16 4c3 1 5 3 6 5 0-4 1-6 2-8 1 2 2 4 2 8 1-2 3-4 6-5 1 5-2 10-8 12Z" fill={GREEN} />
			<ellipse cx="24" cy="30" rx="13" ry="16" fill={AMBER} />
			<path d="M24 14c7 0 13 7 13 16s-6 16-13 16V14Z" fill={AMBER_D} />
			<path d="M13 24l17 19M17 17l19 20M35 24 18 43M31 17 12 37" stroke="#B97A1C" strokeWidth="1.8" />
		</>
	),
	papaya: (
		<>
			<path d="M24 3c10 3 16 14 14 26-2 10-8 16-14 16S12 39 10 29C8 17 14 6 24 3Z" fill="#F08A3C" stroke={GREEN} strokeWidth="2.6" />
			<ellipse cx="24" cy="28" rx="6.5" ry="11" fill={CREAM} opacity=".55" />
			{dots(
				[
					[24, 20],
					[21, 25],
					[27, 25],
					[22, 31],
					[26, 31],
					[24, 36],
				],
				1.9,
				BROWN_D,
			)}
		</>
	),
	grape: (
		<>
			<path d="M24 12c0-4 1-7 4-9M25 8c4-4 9-4 12-1-3 4-8 5-12 1Z" stroke={GREEN_D} strokeWidth="2.4" strokeLinecap="round" fill={GREEN} />
			{[
				[13, 17],
				[24, 16],
				[35, 17],
				[18.5, 26],
				[29.5, 26],
				[24, 35],
			].map(([x, y]) => (
				<g key={`${x}-${y}`}>
					<circle cx={x} cy={y} r="6.8" fill={PURPLE} />
					<path d={`M${x} ${y - 6.8}a6.8 6.8 0 0 1 0 13.6Z`} fill={PURPLE_D} />
				</g>
			))}
		</>
	),
	dragonFruit: (
		<>
			<path
				d="M24 2c2 4 3 6 2 9M8 12c5 0 7 2 9 5M40 12c-5 0-7 2-9 5M3 26c4-1 6 0 9 2M45 26c-4-1-6 0-9 2"
				stroke={GREEN}
				strokeWidth="4"
				strokeLinecap="round"
				fill="none"
			/>
			<ellipse cx="24" cy="28" rx="16" ry="18" fill="#DE6A95" />
			<ellipse cx="24" cy="28" rx="11.5" ry="13.5" fill="#fff" />
			{dots(
				[
					[20, 21],
					[27, 20],
					[24, 26],
					[18, 28],
					[30, 28],
					[22, 34],
					[28, 35],
				],
				1.3,
				BROWN_D,
			)}
		</>
	),
	durian: (
		<>
			<path d="M24 3v8" stroke={BROWN} strokeWidth="4" strokeLinecap="round" />
			<path d="m24 8 4 4 5-2 1 5 6 0-1 6 5 3-3 5 3 5-6 2-1 6-6-1-4 4-4-3-4 3-3-5-6 0-1-6-5-3 3-5-3-5 6-3 1-6 6 0 2-5 5 1Z" fill={GREEN} />
			<path d="m24 8 4 4 5-2 1 5 6 0-1 6 5 3-3 5 3 5-6 2-1 6-6-1-4 4-3-2V8Z" fill={GREEN_D} />
			<ellipse cx="24" cy="28" rx="7" ry="10" fill="#FBE08A" />
		</>
	),
	rambutan: (
		<>
			{[0, 30, 60, 90, 120, 150].map((r) => (
				<path key={r} d="M24 3v42" stroke={GREEN} strokeWidth="2.2" strokeLinecap="round" transform={`rotate(${r} 24 24)`} />
			))}
			<circle cx="24" cy="24" r="16" fill={RED} />
			<path d="M24 8a16 16 0 0 1 0 32Z" fill={RED_D} />
			<ellipse cx="24" cy="25" rx="9" ry="8" fill="#fff" opacity=".9" />
		</>
	),
	avocado: (
		<>
			<path d="M24 3c6 0 8 7 10 13 2 5 6 9 6 15 0 8-7 14-16 14S8 39 8 31c0-6 4-10 6-15C16 10 18 3 24 3Z" fill={GREEN_D} />
			<path d="M24 8c4 0 5 5 7 11 1 4 5 7 5 12 0 6-5 10-12 10s-12-4-12-10c0-5 4-8 5-12 2-6 3-11 7-11Z" fill="#E8EDB0" />
			<circle cx="24" cy="31" r="6.5" fill={BROWN} />
			<path d="M24 24.5a6.5 6.5 0 0 1 0 13Z" fill={BROWN_D} />
		</>
	),
	coconut: (
		<>
			<path d="m29 13 5-10h5" stroke={ORANGE} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" fill="none" />
			<path d="M4 25c0-9 8-15 20-15s20 6 20 15c0 12-9 20-20 20S4 37 4 25Z" fill={GREEN} />
			<path d="M24 10c12 0 20 6 20 15 0 12-9 20-20 20V10Z" fill={GREEN_D} />
			<ellipse cx="24" cy="17" rx="13" ry="5.5" fill="#fff" />
			<ellipse cx="24" cy="17.5" rx="9" ry="3" fill="#D6E8F6" />
		</>
	),
	sweetPotato: (
		<>
			<path d="M3 31C5 18 18 8 32 9c9 1 14 8 11 16-4 12-18 18-30 17C6 41 2 37 3 31Z" fill={PURPLE} />
			<path d="M3 31c12 5 32 2 40-10 1 2 1 3 0 4-4 12-18 18-30 17C6 41 2 37 3 31Z" fill={PURPLE_D} />
			<ellipse cx="33" cy="18" rx="8" ry="6.5" fill={AMBER} transform="rotate(-30 33 18)" />
			{shine('M11 26c3-4 6-6 10-8')}
		</>
	),
	cornCob: (
		<>
			<path d="M24 3c7 4 10 12 10 21 0 8-3 14-10 18-7-4-10-10-10-18 0-9 3-17 10-21Z" fill={AMBER} />
			<path d="M17 13h14M15 20h18M15 27h18M17 34h14M20 8v30M28 8v30M24 4v36" stroke={AMBER_D} strokeWidth="1.6" />
			<path d="M6 21c9 2 15 10 18 24C12 45 5 36 6 21ZM42 21c-9 2-15 10-18 24 12 0 19-9 18-24Z" fill={GREEN} />
			<path d="M42 21c-9 2-15 10-18 24 12 0 19-9 18-24Z" fill={GREEN_D} />
		</>
	),
	beans: (
		<>
			<path d="M4 14c10-6 30 0 40 20-12 8-36 2-40-20Z" fill={GREEN} />
			<path d="M4 14c4 22 28 28 40 20-14 0-30-7-40-20Z" fill={GREEN_D} />
			{dots(
				[
					[16, 18],
					[25, 23],
					[33, 29],
				],
				4.6,
				'#CFE0A6',
			)}
		</>
	),
	yogurt: (
		<>
			<path d="M8 14h32l-4 28a4 4 0 0 1-4 3H16a4 4 0 0 1-4-3L8 14Z" fill="#fff" stroke={RIM} strokeWidth="1.6" />
			<path d="M9.7 25h28.6l-1.7 12H11.4L9.7 25Z" fill={PINK} />
			<path d="M6 14c3-8 10-6 13-9 4 3 8 0 12 3 4 1 10 1 11 6Z" fill={CREAM} stroke={RIM} strokeWidth="1.2" />
			<circle cx="24" cy="31" r="4" fill={RED} />
		</>
	),
	cereal: (
		<>
			<path d="M8 24c1-7 8-9 16-9s15 2 16 9Z" fill="#E9C48F" />
			{dots(
				[
					[14, 20],
					[20, 17],
					[27, 19],
					[33, 20],
					[22, 22],
				],
				2.4,
				CRUST_D,
			)}
			{dots(
				[
					[17, 22],
					[30, 17],
				],
				2.6,
				RED,
			)}
			{bowl(BLUE, BLUE_D)}
		</>
	),
	strawberry: (
		<>
			<path d="M8 18c4-7 28-7 32 0 3 8-8 27-16 27S5 26 8 18Z" fill={RED} />
			<path d="M24 12.8c7 0 14 1.7 16 5.2 3 8-8 27-16 27V12.8Z" fill={RED_D} />
			<path d="M10 14c5-3 9-1 14-1s9-2 14 1c-4 5-8 5-10 3-1 3-2 4-4 5-2-1-3-2-4-5-2 2-6 2-10-3Z" fill={GREEN} />
			<path d="M24 13c0-4 1-7 4-9" stroke={GREEN_D} strokeWidth="3" strokeLinecap="round" fill="none" />
			{dots(
				[
					[15, 24],
					[24, 27],
					[33, 24],
					[19, 33],
					[29, 33],
					[24, 39],
				],
				1.3,
				'#FBE3A8',
			)}
		</>
	),
	mangosteen: (
		<>
			<circle cx="24" cy="28" r="17" fill="#6E3F5E" />
			<path d="M24 11a17 17 0 0 1 0 34Z" fill="#573049" />
			<circle cx="24" cy="30" r="10" fill="#fff" />
			<path d="M24 20v20M15.3 25l17.4 10M15.3 35l17.4-10" stroke={RIM} strokeWidth="2" />
			<path d="M12 12c3-5 8-5 12-2 4-3 9-3 12 2-4 4-9 4-12 1-3 3-8 3-12-1Z" fill={GREEN} />
			<path d="M24 10V4" stroke={GREEN_D} strokeWidth="3.6" strokeLinecap="round" />
		</>
	),
	pear: (
		<>
			<path d="M24 10c6 0 8 5 9 10 2 5 8 8 8 14 0 7-7 11-17 11S7 41 7 34c0-6 6-9 8-14 1-5 3-10 9-10Z" fill="#E3D27A" />
			<path d="M24 10c6 0 8 5 9 10 2 5 8 8 8 14 0 7-7 11-17 11V10Z" fill="#D0BD5E" />
			<path d="M24 11c0-4 1-6 3-8M27 7c3-3 7-3 9-1-2 3-6 4-9 1Z" stroke={GREEN_D} strokeWidth="2.4" strokeLinecap="round" fill={GREEN} />
			{shine('M13 34c0-3 2-5 4-7')}
		</>
	),
	melon: (
		<>
			<path d="M2 18h44a22 22 0 0 1-44 0Z" fill={GREEN} />
			<path d="M5.5 18h37a18.5 18.5 0 0 1-37 0Z" fill="#F7B26A" />
			<path d="M24 18h18.5A18.5 18.5 0 0 1 24 36.5V18Z" fill="#F0A04F" />
			<path d="M14 18h20a10 8 0 0 1-20 0Z" fill="#FBE3B8" />
			{dots(
				[
					[19, 21],
					[24, 23],
					[29, 21],
				],
				1.4,
				CRUST,
			)}
		</>
	),
	roseApple: (
		<>
			<path d="M19 9h10c1 8 13 16 13 26 0 6-7 8-11 6-3 4-11 4-14 0-4 2-11 0-11-6C6 25 18 17 19 9Z" fill="#E2727A" />
			<path d="M24 9h5c1 8 13 16 13 26 0 6-7 8-11 6-1.5 2-4 3-7 3V9Z" fill="#CB565F" />
			<path d="M24 9V3M25 6c3-3 7-3 9-1-2 3-6 4-9 1Z" stroke={GREEN_D} strokeWidth="2.4" strokeLinecap="round" fill={GREEN} />
			{shine('M13 31c1-4 3-6 5-9')}
		</>
	),
	jackfruit: (
		<>
			<path d="M24 3v7" stroke={BROWN} strokeWidth="4" strokeLinecap="round" />
			<ellipse cx="24" cy="27" rx="17" ry="18" fill="#A8AE55" />
			<path d="M24 9c9 0 17 8 17 18s-8 18-17 18V9Z" fill="#8F9642" />
			{dots(
				[
					[13, 20],
					[20, 15],
					[28, 15],
					[35, 20],
					[12, 29],
					[36, 29],
					[16, 37],
					[32, 37],
				],
				1.7,
				'#D3D68A',
			)}
			<ellipse cx="24" cy="28" rx="8" ry="10" fill={AMBER} />
			<ellipse cx="24" cy="30" rx="3.5" ry="5" fill={CREAM} />
		</>
	),
	custardApple: (
		<>
			<path d="M24 10V4" stroke={BROWN} strokeWidth="3.6" strokeLinecap="round" />
			<path d="M24 9c11 0 19 7 19 17S34 45 24 45 5 36 5 26 13 9 24 9Z" fill="#9DB461" />
			{[
				[16, 18],
				[25, 16],
				[34, 20],
				[11, 27],
				[20, 26],
				[29, 27],
				[38, 29],
				[16, 35],
				[25, 36],
				[33, 36],
			].map(([x, y]) => (
				<circle key={`${x}-${y}`} cx={x} cy={y} r="4.6" fill="#C3D490" stroke={GREEN_D} strokeWidth="1.4" />
			))}
		</>
	),
	pomelo: (
		<>
			<circle cx="24" cy="25" r="20" fill="#C8D27A" />
			<circle cx="24" cy="25" r="16.5" fill="#FBF6DD" />
			<circle cx="24" cy="25" r="13" fill={PINK} />
			<path d="M24 12v26M11 25h26M15 16l18 18M33 16 15 34" stroke="#FBF6DD" strokeWidth="2.4" />
		</>
	),
	peach: (
		<>
			<circle cx="24" cy="28" r="17" fill="#F5A97F" />
			<path d="M24 11a17 17 0 0 1 0 34c5-10 5-24 0-34Z" fill="#E88D63" />
			<path d="M24 11c5 10 5 24 0 34" stroke="#D97A50" strokeWidth="2" fill="none" />
			<path d="M24 12c1-7 8-10 14-7-2 6-8 9-14 7Z" fill={GREEN} />
			{shine('M11 27c1-4 3-6 6-8')}
		</>
	),
	longan: (
		<>
			<path d="M24 3v10M24 9 13 16M24 9l11 7" stroke={BROWN} strokeWidth="2.6" strokeLinecap="round" />
			{[
				[12, 21],
				[36, 21],
				[24, 20],
				[17, 33],
				[31, 33],
			].map(([x, y]) => (
				<g key={x}>
					<circle cx={x} cy={y} r="8" fill="#D9B27A" />
					<path d={`M${x} ${y - 8}a8 8 0 0 1 0 16Z`} fill="#C59B5F" />
					<circle cx={x - 3} cy={y - 3} r="1.5" fill="#fff" opacity=".5" />
				</g>
			))}
		</>
	),
	salak: (
		<>
			<path d="M24 3c9 8 17 17 17 27 0 9-7 15-17 15S7 39 7 30C7 20 15 11 24 3Z" fill={CLAY_D} />
			<path d="M24 3c9 8 17 17 17 27 0 9-7 15-17 15V3Z" fill="#96583F" />
			<path
				d="M12 24c4 5 8 5 12 0 4 5 8 5 12 0M9 33c5 5 10 5 15 0 5 5 10 5 15 0M17 15c2 4 5 4 7 0 2 4 5 4 7 0"
				stroke="#E0A88E"
				strokeWidth="2"
				strokeLinecap="round"
				fill="none"
			/>
		</>
	),
	starFruit: (
		<>
			<path
				d="m24 3 6 13 15 2-11 10 3 16-13-8-13 8 3-16L3 18l15-2 6-13Z"
				fill="#EBD765"
				stroke="#B9C251"
				strokeWidth="2.4"
				strokeLinejoin="round"
			/>
			<path d="M24 26V12M24 26l12-5M24 26l8 11M24 26l-8 11M24 26l-12-5" stroke="#CDB93F" strokeWidth="2" strokeLinecap="round" />
		</>
	),
	tamarind: (
		<>
			<path d="M6 12c8-6 13 1 18 6s14 4 18 10-2 14-8 12-9-7-14-10S0 18 6 12Z" fill={BROWN} />
			<path d="M6 12c4 10 10 13 17 15s15 4 19 1c4 6-2 14-8 12s-9-7-14-10S0 18 6 12Z" fill={BROWN_D} />
			<path
				d="M17 13c0 4-2 7-5 8M27 20c0 4-2 7-5 9M37 25c0 4-2 8-5 11"
				stroke="#B98A63"
				strokeWidth="2"
				strokeLinecap="round"
				fill="none"
			/>
		</>
	),
	persimmon: (
		<>
			<path d="M24 13c12-3 20 4 20 13S36 44 24 44 4 35 4 26s8-16 20-13Z" fill="#F08A3C" />
			<path d="M24 13c12-3 20 4 20 13S36 44 24 44V13Z" fill={ORANGE} />
			<path d="M24 8l4 5 8-2-4 7-8 2-8-2-4-7 8 2 4-5Z" fill={GREEN_D} />
			{shine('M10 27c0-3 1-5 3-6')}
		</>
	),
	marianPlum: (
		<>
			<path d="M24 3v8M24 8 14 17M24 8l11 8" stroke={GREEN_D} strokeWidth="2.6" strokeLinecap="round" />
			<ellipse cx="14" cy="29" rx="10" ry="13" fill="#F7B13C" />
			<path d="M14 16c5.5 0 10 6 10 13s-4.5 13-10 13V16Z" fill="#EE9D22" />
			<ellipse cx="35" cy="28" rx="10" ry="13" fill="#F7B13C" />
			<path d="M35 15c5.5 0 10 6 10 13s-4.5 13-10 13V15Z" fill="#EE9D22" />
			{shine('M8 28c0-3 1-5 3-6')}
		</>
	),
	smallFruit: (
		<>
			<path d="M24 3c-1 7-6 10-9 14M24 3c1 7 6 10 9 14" stroke={GREEN_D} strokeWidth="2.6" strokeLinecap="round" fill="none" />
			<circle cx="14" cy="28" r="11" fill="#B8CC7E" />
			<path d="M14 17a11 11 0 0 1 0 22Z" fill="#9DB461" />
			<circle cx="34" cy="30" r="11" fill="#B8CC7E" />
			<path d="M34 19a11 11 0 0 1 0 22Z" fill="#9DB461" />
			{shine('M7 27c1-3 2-4 4-5')}
		</>
	),
	darkBerry: (
		<>
			<path d="M24 3c-1 7-6 10-9 14M24 3c1 7 6 10 9 14" stroke={GREEN_D} strokeWidth="2.6" strokeLinecap="round" fill="none" />
			<circle cx="14" cy="28" r="11" fill="#7C4468" />
			<path d="M14 17a11 11 0 0 1 0 22Z" fill="#5F3350" />
			<circle cx="34" cy="30" r="11" fill="#7C4468" />
			<path d="M34 19a11 11 0 0 1 0 22Z" fill="#5F3350" />
			{shine('M7 27c1-3 2-4 4-5')}
		</>
	),
	passionFruit: (
		<>
			<circle cx="24" cy="25" r="20" fill="#7C4468" />
			<circle cx="24" cy="25" r="16" fill={CREAM} />
			<circle cx="24" cy="25" r="13" fill={AMBER} />
			{dots(
				[
					[19, 20],
					[28, 19],
					[32, 26],
					[24, 26],
					[17, 28],
					[22, 33],
					[29, 32],
				],
				1.9,
				BROWN_D,
			)}
		</>
	),
	/* ---- vegetables ---- */
	carrot: (
		<>
			<path d="M30 15c7 3 6 10 2 14C25 36 15 42 6 44c2-9 8-19 15-26 3-3 6-4 9-3Z" fill="#F08A3C" />
			<path d="M32 29C25 36 15 42 6 44l26-27c4 3 4 8 0 12Z" fill={ORANGE} />
			<path d="M29 17c-2-6 0-11 4-13 2 3 2 6 1 9 3-3 7-4 11-2-2 5-8 8-14 7" fill={GREEN} />
			<path d="M20 22l4 3M15 29l4 3" stroke={ORANGE_D} strokeWidth="2.2" strokeLinecap="round" />
		</>
	),
	tomato: (
		<>
			<path d="M24 13c12-4 20 3 20 13 0 11-8 18-20 18S4 37 4 26c0-10 8-17 20-13Z" fill={RED} />
			<path d="M24 13c12-4 20 3 20 13 0 11-8 18-20 18V13Z" fill={RED_D} />
			<path d="M24 13c-3 4-7 5-11 4 2-3 4-5 7-5-1-2-1-4 0-6 2 1 3 2 4 4 1-2 3-3 5-4 1 2 0 4-1 6 3 0 5 2 7 5-4 1-8 0-11-4Z" fill={GREEN_D} />
			{shine('M10 27c0-4 2-6 4-7')}
		</>
	),
	leafy: (
		<>
			<path d="M24 44C10 38 4 26 8 12c8 2 14 10 16 22C26 22 32 12 40 10c4 14-2 28-16 34Z" fill={GREEN} />
			<path d="M24 44c14-6 20-20 16-34-8 2-14 12-16 24v10Z" fill={GREEN_D} />
			<path d="M24 45C20 30 20 15 25 3c6 10 6 26-1 42Z" fill="#B8CC7E" />
			<path d="M24 44V14" stroke="#EAF2D2" strokeWidth="2.6" strokeLinecap="round" />
		</>
	),
	cabbage: (
		<>
			<circle cx="24" cy="25" r="20" fill="#B8CC7E" />
			<path d="M24 5a20 20 0 0 1 0 40c9-11 9-29 0-40Z" fill="#9DB461" />
			<path
				d="M24 45c-7-10-8-22-3-33M24 45c8-9 10-19 6-30M24 45C13 41 7 33 7 23M24 45c11-4 17-12 17-21"
				stroke="#EAF2D2"
				strokeWidth="2.4"
				strokeLinecap="round"
				fill="none"
			/>
		</>
	),
	pumpkin: (
		<>
			<ellipse cx="14" cy="28" rx="11" ry="15" fill="#F08A3C" />
			<ellipse cx="34" cy="28" rx="11" ry="15" fill={ORANGE_D} />
			<ellipse cx="24" cy="28" rx="10" ry="16" fill={ORANGE} />
			<path d="M24 13c-1-4 1-7 5-9" stroke={GREEN_D} strokeWidth="4.4" strokeLinecap="round" fill="none" />
			{shine('M9 27c0-4 1-6 3-8')}
		</>
	),
	eggplant: (
		<>
			<path d="M34 13c6 5 4 15-4 22S10 46 5 41s-2-15 6-19 16-13 23-9Z" fill={PURPLE} />
			<path d="M34 13c6 5 4 15-4 22S10 46 5 41c14 0 27-11 29-28Z" fill={PURPLE_D} />
			<path d="M26 12c3-4 8-5 12-2 2 4 1 9-2 11-1-3-3-5-5-5-2 0-4-2-5-4Z" fill={GREEN} />
			<path d="M36 11c1-3 3-5 6-6" stroke={GREEN_D} strokeWidth="3.6" strokeLinecap="round" fill="none" />
		</>
	),
	bellPepper: (
		<>
			<path d="M24 14c5-4 19-3 19 9 0 9-5 21-11 21-3 0-4-2-8-2s-5 2-8 2C10 44 5 32 5 23c0-12 14-13 19-9Z" fill={AMBER} />
			<path d="M24 14c5-4 19-3 19 9 0 9-5 21-11 21-3 0-4-2-8-2V14Z" fill={AMBER_D} />
			<path d="M16 13c2-4 14-4 16 0-3 3-13 3-16 0Z" fill={GREEN} />
			<path d="M24 12c0-4 1-7 5-8" stroke={GREEN_D} strokeWidth="4" strokeLinecap="round" fill="none" />
			{shine('M11 25c0-3 1-5 3-6')}
		</>
	),
	onion: (
		<>
			<path d="M24 4c1 8 4 10 10 14 6 3 9 7 9 12 0 8-8 13-19 13S5 38 5 30c0-5 3-9 9-12 6-4 9-6 10-14Z" fill="#D9A0A8" />
			<path d="M24 4c1 8 4 10 10 14 6 3 9 7 9 12 0 8-8 13-19 13V4Z" fill="#C5838D" />
			<path d="M24 12c-7 8-9 19-4 30M24 12c7 8 9 19 4 30" stroke="#F3D5D9" strokeWidth="2" strokeLinecap="round" fill="none" />
			<path d="M20 43l-2 3M24 43v3M28 43l2 3" stroke={BROWN} strokeWidth="1.8" strokeLinecap="round" />
		</>
	),
	cheese: (
		<>
			<path d="M3 24 31 8c8 2 14 8 14 16Z" fill="#FBD27C" />
			<path d="M3 24h42v14a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3V24Z" fill={AMBER} />
			{dots(
				[
					[13, 32],
					[33, 35],
				],
				3.6,
				AMBER_D,
			)}
			{dots(
				[
					[24, 29],
					[39, 29],
				],
				2.4,
				AMBER_D,
			)}
			<circle cx="30" cy="17" r="3" fill={AMBER} />
		</>
	),
	cashew: (
		<>
			<path d="M12 8c9-5 17 1 14 8-2 5-8 4-9 9-1 6 6 6 10 3 6-4 14-2 14 5 0 8-11 13-21 10C7 40 2 30 4 20c1-5 4-10 8-12Z" fill="#F0D3A0" />
			<path d="M41 33c0 8-11 13-21 10C7 40 2 30 4 20c3 12 11 18 21 18 7 0 12-2 16-5Z" fill="#DDB778" />
			{shine('M10 16c1-2 3-4 5-4', 3)}
		</>
	),
	/* ---- drinks ---- */
	icedCoffee: glass('#A9795A', '#8F6246', ice),
	blackCoffee: glass('#5A3D2E', '#46301F', ice),
	thaiTea: glass('#F08A3C', ORANGE, ice),
	greenTea: glass('#B8CC7E', '#9DB461', ice),
	cocoa: glass(BROWN, BROWN_D, <ellipse cx="24" cy="17" rx="13" ry="4" fill={CREAM} />),
	juice: glass('#FBB84A', '#F2A02E', <circle cx="37" cy="13" r="7" fill="#FBD27C" stroke={ORANGE} strokeWidth="2.6" />),
	bubbleTea: glass(
		'#D9AE86',
		'#C6966B',
		<>
			{dots(
				[
					[18, 39],
					[24, 40],
					[30, 39],
					[21, 34],
					[27, 34.5],
				],
				2.6,
				BROWN_D,
			)}
		</>,
	),
	soda: (
		<>
			<path d="M13 6h22l3 5v29l-3 5H13l-3-5V11l3-5Z" fill={RED} />
			<path d="M24 6h11l3 5v29l-3 5H24V6Z" fill={RED_D} />
			<path d="M13 6h22l3 5H10l3-5ZM10 40h28l-3 5H13l-3-5Z" fill="#E9E2DA" />
			<path d="M10 29c9-8 18 2 28-7v7c-10 8-19-2-28 6v-6Z" fill="#fff" />
		</>
	),
	bottle: (
		<>
			<rect x="18" y="2" width="12" height="6" rx="2" fill={ORANGE} />
			<path d="M19 8h10v5c5 2 7 5 7 10v18a4 4 0 0 1-4 4H16a4 4 0 0 1-4-4V23c0-5 2-8 7-10V8Z" fill={BLUE} />
			<path d="M24 8h5v5c5 2 7 5 7 10v18a4 4 0 0 1-4 4h-8V8Z" fill={BLUE_D} />
			<rect x="12" y="25" width="24" height="11" fill="#fff" />
			<path d="m25 26-4 5h6l-4 5" stroke={ORANGE} strokeWidth="2.2" strokeLinejoin="round" fill="none" />
		</>
	),
	beer: (
		<>
			<path d="M34 20h5a5 5 0 0 1 5 5v7a5 5 0 0 1-5 5h-5" stroke={RIM} strokeWidth="4" fill="none" />
			<path d="M7 14h28v27a4 4 0 0 1-4 4H11a4 4 0 0 1-4-4V14Z" fill={AMBER} />
			<path d="M21 14h14v27a4 4 0 0 1-4 4H21V14Z" fill={AMBER_D} />
			<path d="M14 24v13M21 24v13M28 24v13" stroke="#FBE3A8" strokeWidth="2.6" strokeLinecap="round" />
			<path d="M5 16c-2-6 4-9 7-7 2-6 11-6 13-1 5-3 12 1 11 7-3 4-6 0-9 2s-6 1-9 0-9 4-13-1Z" fill="#fff" stroke={RIM} strokeWidth="1.2" />
		</>
	),
} satisfies Record<string, React.ReactNode>;
