import { GAME_ICONS, type GameIcon } from '../icons';
import { EASE, L, anim, calm, drop, fxNode, own, rectIn, release } from './engine';

export const $ = <T extends Element = HTMLElement>(sel: string, root: ParentNode | null | undefined = L.app): T | null => root?.querySelector<T>(sel) ?? null;
export const $$ = <T extends Element = HTMLElement>(sel: string, root: ParentNode | null | undefined = L.app): T[] => (root ? [...root.querySelectorAll<T>(sel)] : []);
export const esc = (s: string) => (typeof CSS !== 'undefined' && CSS.escape ? CSS.escape(s) : s.replace(/["\\]/g, '\\$&'));
export const px = (v: number) => `${v.toFixed(1)}px`;

// ---------- смена карточки ----------

export const fadeIn = (el: Element | null, dur = 150, delay = 0) => anim(el, [{ opacity: 0 }, { opacity: 1 }], { dur, delay, ease: 'ease' });
export const fadeUp = (el: Element | null, delay = 0) => anim(el, [{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], { dur: 260, delay });

/** Новая карточка прибора проступает после действия. */
export function cardIn(): void {
  const card = $('.instrument-panel .card');
  if (calm()) fadeIn(card, 200);
  else fadeUp(card);
}

// ---------- значки ----------

/** Значок игры строкой: для картинок, которые летят в слое эффектов. */
export const gIcon = (name: GameIcon, size: number) => `<svg aria-hidden="true" viewBox="0 0 512 512" width="${size}" height="${size}"><path fill="currentColor" d="${GAME_ICONS[name]}"/></svg>`;

// ---------- маленькие эффекты на слое поверх экрана ----------

const STAR_PATH = 'M0-11L2.2-2.2L11 0L2.2 2.2L0 11L-2.2 2.2L-11 0L-2.2-2.2Z';

export function glint(x: number, y: number, o: { s?: number; col?: string; dur?: number; delay?: number } = {}): void {
  if (calm()) return;
  const el = fxNode('glint', L.fx, { left: px(x), top: px(y) }, `<svg viewBox="-12 -12 24 24" width="22" height="22"><path d="${STAR_PATH}" fill="${o.col ?? '#fffbe6'}"/></svg>`);
  anim(el, [{ transform: 'scale(0) rotate(0deg)', opacity: 0 }, { transform: `scale(${o.s ?? 1}) rotate(45deg)`, opacity: 1, offset: 0.4 }, { transform: 'scale(0) rotate(90deg)', opacity: 0 }], { dur: o.dur ?? 520, delay: o.delay ?? 0, remove: true });
}

export function floatText(x: number, y: number, text: string, o: { c?: string; g?: string; dy?: number; dur?: number; delay?: number } = {}): void {
  if (calm()) return;
  const el = fxNode('float', L.fx, { left: px(x), top: px(y), '--c': o.c ?? '#ffe08a', '--g': o.g ?? 'rgba(255,215,106,.6)' });
  if (!el) return;
  el.textContent = text;
  const dy = o.dy ?? -24;
  anim(
    el,
    [
      { opacity: 0, transform: 'translate(-50%,-50%) translateY(6px) scale(.8)' },
      { opacity: 1, transform: 'translate(-50%,-50%) translateY(0) scale(1.06)', offset: 0.2 },
      { opacity: 1, transform: `translate(-50%,-50%) translateY(${dy * 0.6}px) scale(1)`, offset: 0.7 },
      { opacity: 0, transform: `translate(-50%,-50%) translateY(${dy}px) scale(1)` },
    ],
    { dur: o.dur ?? 760, delay: o.delay ?? 0, remove: true },
  );
}

export function flare(x: number, y: number, d: number, o: { c1?: string; c2?: string; peak?: number; dur?: number; delay?: number } = {}): void {
  if (calm()) return;
  const el = fxNode('flare', L.fx, {
    left: px(x - d / 2),
    top: px(y - d / 2),
    width: px(d),
    height: px(d),
    background: `radial-gradient(circle, ${o.c1 ?? 'rgba(255,240,190,.95)'}, ${o.c2 ?? 'rgba(255,170,60,.38)'} 38%, rgba(255,140,40,0) 70%)`,
  });
  anim(el, [{ opacity: 0, transform: 'scale(.4)' }, { opacity: o.peak ?? 1, transform: 'scale(1)', offset: 0.35 }, { opacity: 0, transform: 'scale(1.25)' }], { dur: o.dur ?? 420, delay: o.delay ?? 0, remove: true });
}

/**
 * Блик пробегает по элементу. Рисуется в слое эффектов в рамке элемента, а не внутри него,
 * чтобы не трогать то, что рисует Preact. Над листом (сам лист выше слоя) блик кладётся в элемент.
 */
export function sweep(el: Element | null, o: { soft?: boolean; red?: boolean; dur?: number; delay?: number; inside?: boolean } = {}): void {
  if (!el || calm()) return;
  let host: Element | null = el;
  if (!o.inside) {
    const r = rectIn(el);
    host = fxNode('sweep-clip', L.fx, { left: px(r.x), top: px(r.y), width: px(r.w), height: px(r.h), borderRadius: getComputedStyle(el).borderRadius });
  }
  if (!host) return;
  const s = document.createElement('span');
  s.className = `sweep${o.soft ? ' soft' : ''}${o.red ? ' red' : ''}`;
  host.append(s);
  own(s);
  anim(s, [{ transform: 'translateX(-120%)' }, { transform: 'translateX(320%)' }], {
    dur: o.dur ?? 600,
    delay: o.delay ?? 0,
    ease: EASE.float,
    then: () => {
      drop(s);
      if (host !== el && host) drop(host);
    },
  });
}

export function bump(el: Element | null, s = 1.1, o: { base?: string; dur?: number; delay?: number } = {}): void {
  if (!el || calm()) return;
  const b = o.base ?? '';
  anim(el, [{ transform: `${b} scale(1)` }, { transform: `${b} scale(${s})`, offset: 0.35 }, { transform: `${b} scale(1)` }], { dur: o.dur ?? 320, delay: o.delay ?? 0, fill: 'none' });
}

/** Число в «барабане»: старое уходит вверх, новое приходит снизу. Значение берётся из data-v. */
export function flipNumber(el: HTMLElement | null, dur = 300): void {
  if (!el) return;
  if (calm()) return release(el);
  anim(
    el,
    [
      { opacity: 1, transform: 'translateY(0)' },
      { opacity: 0, transform: 'translateY(-55%)', offset: 0.5 },
      { opacity: 0, transform: 'translateY(55%)', offset: 0.501 },
      { opacity: 1, transform: 'translateY(0)' },
    ],
    { dur },
  );
  window.setTimeout(() => release(el), dur / 2);
}

// ---------- руны ----------

const RUNES = [
  'M5 0V14M5 0L0 5M5 0L10 5',
  'M5 0V14M5 6L0 0M5 6L10 0',
  'M2 0V14M2 3L9 0M2 7L9 4',
  'M2 0V14M2 0L8 3L2 7L8 14',
  'M5 0L10 5L5 10L0 5ZM2.5 7.5L0 14M7.5 7.5L10 14',
  'M0 0V14M10 0V14M0 0L10 14M10 0L0 14',
  'M2 0V14M2 0L9 4M2 5L9 9',
  'M1 0V14M9 0V14M1 0L9 7M9 0L1 7',
  'M8 0L2 5L8 9L2 14',
  'M5 0V14',
  'M8 0L2 7L8 14',
  'M2 0V14M2 0L8 3.5L2 7L8 10.5L2 14',
];

const runeGlyphs = (r: number) => RUNES.map((d, i) => `<path class="rr-rune" d="${d}" transform="rotate(${i * 30}) translate(-5 ${-r - 7})"/>`).join('');

export function sigilSVG(col: string): string {
  let star = '';
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2 - Math.PI / 2;
    const r = i % 2 ? 26 : 62;
    star += `${i ? 'L' : 'M'}${(Math.cos(a) * r).toFixed(1)} ${(Math.sin(a) * r).toFixed(1)}`;
  }
  return `<svg viewBox="-110 -110 220 220" aria-hidden="true">
    <g fill="none" stroke="${col}" stroke-linecap="round" stroke-linejoin="round">
      <g class="spin-cw"><circle r="98" pathLength="100" class="rr-c" stroke-width="2.4"/><circle r="74" pathLength="100" class="rr-c" stroke-width="1.6"/>${runeGlyphs(86)}</g>
      <g class="spin-ccw"><path d="${star}Z" pathLength="100" class="rr-c" stroke-width="1.8"/><circle r="30" pathLength="100" class="rr-c" stroke-width="1.6"/></g>
    </g>
  </svg>`;
}

/** Линии знака рисуются, руны проступают по очереди. */
export function drawRunes(el: Element | null, delay = 0, dur = 420): void {
  for (const c of $$('.rr-c', el)) anim(c, [{ strokeDashoffset: 100 }, { strokeDashoffset: 0 }], { dur, delay });
  $$('.rr-rune', el).forEach((r, i) => anim(r, [{ opacity: 0 }, { opacity: 1 }], { dur: 180, delay: delay + dur * 0.3 + i * 22 }));
}
