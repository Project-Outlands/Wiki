// @ts-check
import { defineConfig } from 'astro/config';

export default defineConfig({
	site: 'https://otl.arcseekers.com',
	trailingSlash: 'always',
	build: {
		format: 'directory',
	},
	vite: {
		server: {
			proxy: {
				// Local development only. Production reads the public R2 custom domain.
				'/__metadata': {
					target: 'https://updates.arcseekers.com',
					changeOrigin: true,
					rewrite: (path) => path.replace(/^\/__metadata/, ''),
				},
			},
		},
	},
});
