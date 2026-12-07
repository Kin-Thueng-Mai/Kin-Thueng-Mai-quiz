import { expect, fn } from 'storybook/test';

import { PlayerNickname } from './player-nickname';
import { PlayerPageLayout } from './player-page-layout';

import type { Meta, StoryObj } from '@storybook/react-vite';

const meta = {
	title: 'Player/NicknameForm',
	component: PlayerNickname,
	parameters: {
		layout: 'fullscreen',
		backgrounds: { default: 'dark' },
	},
	args: {
		onJoin: fn(),
	},
	decorators: [
		(Story) => (
			<PlayerPageLayout>
				<Story />
			</PlayerPageLayout>
		),
	],
} satisfies Meta<typeof PlayerNickname>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
	args: {
		isLoading: false,
	},
	play: async ({ canvas }) => {
		const submitButton = canvas.getByRole('button', { name: 'เข้าเกม' });
		await expect(submitButton).toBeEnabled();
	},
};

export const Loading: Story = {
	args: {
		isLoading: true,
	},
	play: async ({ canvas }) => {
		const submitButton = canvas.getByRole('button', { name: 'กำลังเข้าร่วม...' });
		await expect(submitButton).toBeDisabled();
	},
};

export const SubmitNickname: Story = {
	args: {
		isLoading: false,
	},
	play: async ({ args, canvas, userEvent, step }) => {
		const firstName = canvas.getByLabelText('ชื่อ', { exact: true });
		const lastName = canvas.getByLabelText('นามสกุล');
		const submitButton = canvas.getByRole('button', { name: 'เข้าเกม' });

		await step('Validate both name fields', async () => {
			await userEvent.clear(firstName);
			await userEvent.clear(lastName);
			await userEvent.type(firstName, 'สมศรี');
			await userEvent.click(submitButton);
			await expect(canvas.getByRole('alert')).toHaveTextContent('กรอกทั้งชื่อและนามสกุล');
			await expect(args.onJoin).not.toHaveBeenCalled();
			await userEvent.type(lastName, 'ใจงาม');
		});

		await step('Submit the form', async () => {
			await expect(submitButton).toBeEnabled();
			await userEvent.click(submitButton);
			await expect(args.onJoin).toHaveBeenCalledWith('สมศรี ใจงาม', expect.any(String));
		});
	},
};
