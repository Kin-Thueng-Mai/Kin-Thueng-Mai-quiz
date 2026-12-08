import type { Preview } from '@storybook/react-vite';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import * as React from 'react';
import { MemoryRouter } from 'react-router-dom';
import '../src/index.css';

const preview: Preview = {
	parameters: {
		backgrounds: {
			default: 'light',
			values: [
				{
					name: 'light',
					value: '#ffffff',
				},
				{
					name: 'dark',
					value: '#000000',
				},
			],
		},
		controls: {
			matchers: {
				color: /(background|color)$/i,
				date: /Date$/i,
			},
		},
		layout: 'fullscreen',
	},
	decorators: [
		(Story, context) => {
			const { backgrounds } = context.parameters;
			const defaultName = backgrounds?.default;
			const selectedValue = backgrounds?.values?.find((v: { name: string; value: string }) => v.name === defaultName)?.value;

			React.useEffect(() => {
				document.body.style.backgroundColor = selectedValue || '#ffffff';
				return () => {
					document.body.style.backgroundColor = '';
				};
			}, [selectedValue]);

			// Screens that read server data (such as the evaluation prompt on the final screen) need a client.
			// Stories have no API behind them, so queries never run: a request finishing after the story ends fails the run.
			const [queryClient] = React.useState(() => new QueryClient({ defaultOptions: { queries: { enabled: false, retry: false } } }));

			return (
				<QueryClientProvider client={queryClient}>
					<MemoryRouter>
						<Story />
					</MemoryRouter>
				</QueryClientProvider>
			);
		},
	],
};

export default preview;
