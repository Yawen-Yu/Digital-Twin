import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';
import tailwindcss from '@tailwindcss/vite';
import path from 'path';

export default defineConfig({
	plugins: [vue(), tailwindcss()],
	base: '/',
	resolve: {
		alias: {
			'@': path.resolve(__dirname, 'src'),
		},
	},
	build: {
		sourcemap: false,
		outDir: './dist',
		rollupOptions: {
			output: {
				manualChunks: {
					vendor: ['vue', 'vue-router', 'pinia'],
					ai: ['openai', '@anthropic-ai/sdk'],
					charts: ['echarts'],
					wdp: ['wdpapi', '@wdp-api/wim-api', '@wdp-api/bim-api'],
				},
			},
		},
		chunkSizeWarningLimit: 1000,
	},
	server: {
		host: '0.0.0.0',
		port: 4445,
		open: false,
		hmr: true,
		proxy: {
			'/api': {
				target: 'http://dtp-api-test04.51vr.local/',
				ws: false,
				secure: false,
				changeOrigin: false,
				headers: {
					Referer: 'http://wdp5-backend-dev.51vr.local/',
				},
				rewrite: (path) => path.replace(/^\/api/, ''),
			},
		},
	},
});
