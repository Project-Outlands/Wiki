// @ts-check
import { defineConfig } from 'astro/config';
import starlight from '@astrojs/starlight';
import starlightThemeMdbook from 'starlight-theme-mdbook';

export default defineConfig({
	site: 'https://otl.arcseekers.com',
	base: '/wiki',
	trailingSlash: 'always',
	build: {
		format: 'directory',
	},
	integrations: [
		starlight({
			title: {
				'zh-CN': 'Outlands Wiki',
				en: 'Outlands Wiki',
			},
			favicon: '/favicon.svg',
			locales: {
				root: {
					label: '简体中文',
					lang: 'zh-CN',
				},
				en: {
					label: 'English',
					lang: 'en',
				},
			},
			social: [
				{
					icon: 'github',
					label: 'GitHub',
					href: 'https://github.com/Project-Outlands/Outlands',
				},
			],
			editLink: {
				baseUrl: 'https://github.com/Project-Outlands/Wiki/edit/main/wiki/',
			},
			sidebar: [
				{
					label: '开始',
					translations: { en: 'Start here' },
					items: ['getting-started', 'installation'],
				},
				{
					label: '参考',
					translations: { en: 'Reference' },
					items: [{ label: '发布元数据', translations: { en: 'Release metadata' }, slug: 'reference/release-metadata' }],
				},
			],
			plugins: [starlightThemeMdbook()],
		}),
	],
});
