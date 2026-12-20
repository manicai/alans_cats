import { readFile } from 'node:fs/promises';
import { basename } from 'node:path';

/**
 * Lets `import cat from './ginger.svg?symbol'` give `{ id, markup }`, where
 * markup is the file as a minified <symbol id="ginger"> ready to drop into an
 * inline SVG sprite and use with <use href="#ginger"/>.
 */
export default function svgSymbol() {
  return {
    name: 'svg-symbol',
    enforce: 'pre',
    async load(id) {
      const [file, query = ''] = id.split('?');
      if (!file.endsWith('.svg') || !new URLSearchParams(query).has('symbol')) return null;
      this.addWatchFile(file);
      const name = basename(file, '.svg');
      const svg = (await readFile(file, 'utf8'))
        .replace(/<!--[\s\S]*?-->/g, '')
        .replace(/>\s+</g, '><')
        .replace(/\s+/g, ' ')
        .trim();
      const viewBox = svg.match(/^<svg\b[^>]*\bviewBox="([^"]+)"/)?.[1];
      if (!viewBox) this.error(`${file}: the root <svg> needs a viewBox`);
      const markup = svg
        .replace(/^<svg\b[^>]*>/, `<symbol id="${name}" viewBox="${viewBox}">`)
        .replace(/<\/svg>$/, '</symbol>');
      return `export default ${JSON.stringify({ id: name, markup })};`;
    },
  };
}
