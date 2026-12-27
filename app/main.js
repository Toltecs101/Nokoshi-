// Two pages in one: #make (or #c-... for a shared character) and #cast (or #karbo, #karbo-20 for one of the first fifty).
import { start, openLink } from './make.js';
import * as cast from './cast.js';
const $ = i => document.getElementById(i); let color = null;
function show(isCast) { $('make').hidden = isCast; $('cast').hidden = !isCast; for (const [i, on] of [['to-make', !isCast], ['to-cast', isCast]]) on ? $(i).setAttribute('aria-current', 'page') : $(i).removeAttribute('aria-current'); }
function route(first) {
  let h = location.hash.slice(1); try { h = decodeURIComponent(h); } catch { h = ''; } const shared = /^c-/.test(h); if (shared || h === 'make' || !h) { show(false); if (color) document.documentElement.style.setProperty('--c', color); if (shared && !first) openLink(); return; }
  if (!$('make').hidden) color = document.documentElement.style.getPropertyValue('--c'); show(true); const m = h.match(/^([a-z]+)(?:[-/](20))?$/); cast.open(m && m[1] !== 'cast' ? m[1] : undefined, m && m[1] !== 'cast' ? !!m[2] : undefined);
}
addEventListener('hashchange', () => { route(); scrollTo(0, 0); }); start(); route(true);
