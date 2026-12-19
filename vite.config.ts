import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'node:path';
import { defineConfig, type Plugin } from 'vite';

function inlineBuiltCssPlugin(): Plugin {
  return {
    name: 'freestack-inline-built-css',
    apply: 'build',
    enforce: 'post',
    generateBundle(_options, bundle) {
      const htmlAsset = bundle['index.html'];
      if (!htmlAsset || htmlAsset.type !== 'asset' || typeof htmlAsset.source !== 'string') {
        return;
      }

      let html = htmlAsset.source;
      const inlinedFiles: string[] = [];

      html = html.replace(
        /<link\b[^>]*rel=["']stylesheet["'][^>]*href=["']\/?(assets\/[^"']+\.css)["'][^>]*>/gi,
        (match, cssPath: string) => {
          const cssAsset = bundle[cssPath];
          if (!cssAsset || cssAsset.type !== 'asset') {
            return match;
          }
          const rawCss =
            typeof cssAsset.source === 'string'
              ? cssAsset.source
              : Buffer.from(cssAsset.source).toString('utf8');
          const safeCss = rawCss.replace(/<\/style/gi, '<\\/style');
          inlinedFiles.push(cssPath);
          return `<style>${safeCss}</style>`;
        }
      );

      if (inlinedFiles.length > 0) {
        htmlAsset.source = html;
        for (const file of inlinedFiles) {
          delete bundle[file];
        }
      }
    },
  };
}

function optimizeHtmlDeliveryPlugin(): Plugin {
  return {
    name: 'freestack-optimize-html-delivery',
    apply: 'build',
    enforce: 'post',
    generateBundle(_options, bundle) {
      const htmlAsset = bundle['index.html'];
      if (!htmlAsset || htmlAsset.type !== 'asset' || typeof htmlAsset.source !== 'string') {
        return;
      }

      let html = htmlAsset.source;

      // Prioritize external built stylesheet (static Pages build) ahead of secondary icons.
      html = html.replace(
        /<link\b([^>]*\brel=["']stylesheet["'][^>]*\bhref=["']\/?assets\/[^"']+\.css["'][^>]*)>/gi,
        (match, attrs: string) =>
          /\bfetchpriority=/i.test(attrs) ? match : `<link${attrs} fetchpriority="high">`
      );

      // Move entry module script from <head> to end of <body> so no script tag sits in <head>.
      const movedScripts: string[] = [];
      html = html.replace(
        /\s*<script\b[^>]*\btype=["']module["'][^>]*\bsrc=["']\/?assets\/[^"']+\.js["'][^>]*><\/script>/gi,
        (match) => {
          movedScripts.push(match.trim());
          return '';
        }
      );

      if (movedScripts.length > 0) {
        const scriptBlock = movedScripts.map((s) => `    ${s}`).join('\n');
        html = html.replace(/<\/body>/i, `${scriptBlock}\n  </body>`);
      }

      htmlAsset.source = html;
    },
  };
}

export default defineConfig(({ command }) => {
  if (command === 'build') {
    process.env.NODE_ENV = 'production';
  }

  const isStaticPagesBuild = process.env.VITE_STATIC_PAGES === 'true';

  return {
    plugins: [
      react(),
      tailwindcss(),
      ...(isStaticPagesBuild ? [] : [inlineBuiltCssPlugin()]),
      optimizeHtmlDeliveryPlugin(),
    ],
    define:
      command === 'build'
        ? {
            'process.env.NODE_ENV': JSON.stringify('production'),
          }
        : undefined,
    resolve: {
      dedupe: ['react', 'react-dom', 'react/jsx-runtime', 'react/jsx-dev-runtime'],
      alias: {
        '@': path.resolve(import.meta.dirname, '.'),
      },
    },
    optimizeDeps: {
      include: [
        'react',
        'react-dom',
        'react-dom/client',
        'react/jsx-runtime',
        'react/jsx-dev-runtime',
        'lucide-react',
        'zod',
      ],
    },
    build: {
      target: 'es2022',
      chunkSizeWarningLimit: 400,
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
