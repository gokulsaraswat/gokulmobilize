// @ts-check
import react from '@astrojs/react';
import { defineConfig } from 'astro/config';

const native = process.env.PUBLIC_HUB_NATIVE === 'true';

export default defineConfig({
  site: 'https://gokulmobilize.vercel.app',
  base: native ? '/' : '/apps',
  outDir: native ? './dist-native' : './dist',
  build: { format: 'file', inlineStylesheets: 'auto' },
  integrations: [react()],
  prefetch: { prefetchAll: true, defaultStrategy: 'hover' },
});
