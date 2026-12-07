/**
 * Player profile pictures: food drawings from the กินถึงไหม app (src/components/food-avatar/food-art.tsx).
 * Only halal-safe, easy-to-recognise foods are offered.
 */
export const AVATARS = [
	{ id: 'mango', label: 'มะม่วง' },
	{ id: 'watermelon', label: 'แตงโม' },
	{ id: 'pineapple', label: 'สับปะรด' },
	{ id: 'durian', label: 'ทุเรียน' },
	{ id: 'mangosteen', label: 'มังคุด' },
	{ id: 'rambutan', label: 'เงาะ' },
	{ id: 'guava', label: 'ฝรั่ง' },
	{ id: 'orange', label: 'ส้ม' },
	{ id: 'apple', label: 'แอปเปิล' },
	{ id: 'grape', label: 'องุ่น' },
	{ id: 'strawberry', label: 'สตรอว์เบอร์รี' },
	{ id: 'dragonFruit', label: 'แก้วมังกร' },
	{ id: 'avocado', label: 'อะโวคาโด' },
	{ id: 'coconut', label: 'มะพร้าว' },
	{ id: 'papaya', label: 'มะละกอ' },
	{ id: 'longan', label: 'ลำไย' },
	{ id: 'peach', label: 'พีช' },
	{ id: 'pear', label: 'สาลี่' },
	{ id: 'carrot', label: 'แครอต' },
	{ id: 'tomato', label: 'มะเขือเทศ' },
	{ id: 'pumpkin', label: 'ฟักทอง' },
	{ id: 'eggplant', label: 'มะเขือม่วง' },
	{ id: 'cabbage', label: 'กะหล่ำ' },
	{ id: 'bellPepper', label: 'พริกหวาน' },
	{ id: 'cornCob', label: 'ข้าวโพด' },
	{ id: 'sweetPotato', label: 'มันหวาน' },
	{ id: 'mushroom', label: 'เห็ด' },
	{ id: 'chili', label: 'พริก' },
	{ id: 'boiledEgg', label: 'ไข่ต้ม' },
	{ id: 'tofu', label: 'เต้าหู้' },
	{ id: 'onigiri', label: 'ข้าวปั้น' },
	{ id: 'mangoRice', label: 'ข้าวเหนียวมะม่วง' },
	{ id: 'salad', label: 'สลัด' },
	{ id: 'friedFish', label: 'ปลาทอด' },
	{ id: 'crab', label: 'ปู' },
	{ id: 'roti', label: 'โรตี' },
	{ id: 'croissant', label: 'ครัวซองต์' },
	{ id: 'iceCream', label: 'ไอศกรีม' },
	{ id: 'bubbleTea', label: 'ชานม' },
	{ id: 'greenTea', label: 'ชาเขียว' },
] as const;

export type AvatarId = (typeof AVATARS)[number]['id'];

const AVATAR_IDS = new Set<string>(AVATARS.map((a) => a.id));

export function isAvatarId(value: string | undefined): value is AvatarId {
	return value !== undefined && AVATAR_IDS.has(value);
}

function pick<T>(items: readonly T[], random: () => number = Math.random): T {
	return items[Math.floor(random() * items.length)];
}

export function randomAvatar(except?: string, random: () => number = Math.random): AvatarId {
	const options = AVATARS.filter((a) => a.id !== except);
	return pick(options, random).id;
}
