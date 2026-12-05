import { defineConfig, Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';

const VALID_PAGE_REGEX = /^\/(en|hi|gu)(\/(about|academics|facilities|gallery|achievements|contact))?\/?$/;

function djmhsSeo404Plugin(): Plugin {
  return {
    name: 'djmhs-seo-404',
    closeBundle() {
      const distDir = path.resolve(__dirname, 'dist');
      const indexHtml = path.join(distDir, 'index.html');
      const notFoundHtml = path.join(distDir, '404.html');
      if (fs.existsSync(indexHtml)) {
        fs.copyFileSync(indexHtml, notFoundHtml);
      }
    },
    configurePreviewServer(server) {
      server.middlewares.use((req, res, next) => {
        const urlPath = (req.url || '/').split('?')[0];
        // Allow static files & assets to pass through
        if (
          urlPath.startsWith('/assets/') ||
          urlPath.startsWith('/images/') ||
          urlPath === '/sitemap.xml' ||
          urlPath === '/robots.txt' ||
          urlPath === '/favicon.ico'
        ) {
          return next();
        }

        // Valid SPA routes serve index.html with 200
        if (urlPath === '/' || VALID_PAGE_REGEX.test(urlPath)) {
          req.url = '/index.html';
          return next();
        }

        // Unknown routes serve 404.html / index.html with proper HTTP 404 status
        const notFoundFile = path.resolve(__dirname, 'dist', '404.html');
        if (fs.existsSync(notFoundFile)) {
          res.statusCode = 404;
          res.setHeader('Content-Type', 'text/html; charset=utf-8');
          res.end(fs.readFileSync(notFoundFile, 'utf-8'));
          return;
        }
        next();
      });
    },
  };
}

export default defineConfig({
  plugins: [react(), djmhsSeo404Plugin()],
  server: {
    port: 5174,
    host: true,
  },
  build: {
    outDir: 'dist',
    emptyOutDir: false,
  },
});
