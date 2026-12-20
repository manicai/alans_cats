/**
 * The cats, in the order a garden meets them. Each picture is an SVG file in
 * assets/cats, turned into a <symbol> at build time (see tools/svg-symbol.js).
 */
import ginger from './assets/cats/ginger.svg?symbol';
import midnight from './assets/cats/midnight.svg?symbol';
import smoke from './assets/cats/smoke.svg?symbol';
import calico from './assets/cats/calico.svg?symbol';
import siamese from './assets/cats/siamese.svg?symbol';
import tuxedo from './assets/cats/tuxedo.svg?symbol';
import snowball from './assets/cats/snowball.svg?symbol';
import bengal from './assets/cats/bengal.svg?symbol';
import tortie from './assets/cats/tortie.svg?symbol';
import sphynx from './assets/cats/sphynx.svg?symbol';
import tabby from './assets/cats/tabby.svg?symbol';
import blue from './assets/cats/blue.svg?symbol';
import lilac from './assets/cats/lilac.svg?symbol';
import cocoa from './assets/cats/cocoa.svg?symbol';
import coon from './assets/cats/coon.svg?symbol';

/** @type {{ name: string, id: string, markup: string }[]} */
export const CATS = [
  { name: 'Ginger', ...ginger },
  { name: 'Midnight', ...midnight },
  { name: 'Smoke', ...smoke },
  { name: 'Calico', ...calico },
  { name: 'Siamese', ...siamese },
  { name: 'Tuxedo', ...tuxedo },
  { name: 'Snowball', ...snowball },
  { name: 'Bengal', ...bengal },
  { name: 'Tortie', ...tortie },
  { name: 'Sphynx', ...sphynx },
  { name: 'Tabby', ...tabby },
  { name: 'Blue', ...blue },
  { name: 'Lilac', ...lilac },
  { name: 'Cocoa', ...cocoa },
  { name: 'Coon', ...coon },
];

/** Adds every cat's <symbol> to the page's sprite sheet. */
export function installCatSymbols(sprite) {
  sprite.innerHTML = CATS.map((cat) => cat.markup).join('');
}

/** @returns {string} markup that draws the given cat */
export const catSvg = (cat) => `<svg viewBox="0 0 100 100" aria-hidden="true"><use href="#${CATS[cat].id}"/></svg>`;
