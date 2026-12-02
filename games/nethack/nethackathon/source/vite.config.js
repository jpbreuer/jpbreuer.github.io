import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue2';

export default defineConfig({
	base: './',
	plugins: [vue()],
	resolve: { extensions: ['.mjs', '.js', '.json', '.vue'] },
	css: { preprocessorOptions: { sass: { silenceDeprecations: ['slash-div'] } } },
	build: {
		rollupOptions: {
			output: {
				manualChunks(id) {
					if (id.includes('/node_modules/vue/')) return 'vue';
					if (id.includes('/node_modules/vuetify/')) return 'vuetify';
					if (id.includes('/node_modules/mathjs/')) return 'mathjs';
				},
			},
		},
	},
});
