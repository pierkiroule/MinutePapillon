import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { buildServiceWorker } from './scripts/sw-plugin';
export default defineConfig({
    base: '/MinutePapillon/',
    plugins: [react(), buildServiceWorker()],
    build: {
        target: 'es2019',
        assetsInlineLimit: 2048,
        cssCodeSplit: false,
        reportCompressedSize: true,
    },
});
