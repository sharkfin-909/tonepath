import { defineConfig } from 'vitest/config';
import { loadEnv, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';

// Google Analytics (GA4), on both pages, in production builds only: `npm run dev` never reports itself as traffic.
// VITE_GA_ID overrides the stream; an empty one (VITE_GA_ID= npm run build) builds without it.
const DEFAULT_GA_ID = 'G-HY5NSWHT2M';

// page_location is given without the fragment: a #share= link carries a whole progression there, and that is the
// user's, not Google's. The address is otherwise the page's own (?mode= views stay apart).
function googleAnalytics(id: string): Plugin {
  return {
    name: 'google-analytics',
    apply: 'build',
    transformIndexHtml() {
      if (!/^G-[A-Z0-9]+$/.test(id)) return [];
      return [
        { tag: 'script', attrs: { async: true, src: `https://www.googletagmanager.com/gtag/js?id=${id}` }, injectTo: 'head' },
        {
          tag: 'script',
          children:
            'window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}' +
            "gtag('js',new Date());" +
            `gtag('config','${id}',{page_location:location.origin+location.pathname+location.search});`,
          injectTo: 'head',
        },
      ];
    },
  };
}

// Two pages: the home page at / (index.html, static) and the app at /app/ (app/index.html). Paths are from the root.
export default defineConfig(({ mode }) => ({
  plugins: [react(), googleAnalytics(loadEnv(mode, '.', 'VITE_').VITE_GA_ID ?? DEFAULT_GA_ID)],
  build: {
    rollupOptions: {
      input: { home: 'index.html', app: 'app/index.html' },
    },
  },
  test: { include: ['src/**/*.test.ts'] },
}));
