import { defineConfig } from 'vite';
import { viteSingleFile } from 'vite-plugin-singlefile';
import svgSymbol from './tools/svg-symbol.js';

/** Drops line breaks and indentation between tags in index.html. */
const collapseHtmlWhitespace = () => ({
  name: 'collapse-html-whitespace',
  transformIndexHtml: {
    order: 'pre',
    handler: (html) => html.replace(/<!--[\s\S]*?-->/g, '').replace(/>\s*\n\s*</g, '><').trim(),
  },
});

export default defineConfig({
  plugins: [svgSymbol(), collapseHtmlWhitespace(), viteSingleFile()],
  build: {
    outDir: 'dist',
    target: 'es2022',
    // everything is inlined, so there is nothing to preload
    modulePreload: { polyfill: false },
  },
});
