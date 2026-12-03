import { questHex } from '../../game/color';
import type { QuestColor } from '../../game/types';
import { EASE, L, anim, calm, cast, fxNode, pt, rectIn, size } from './engine';
import { $, esc, fadeIn, gIcon, glint, px, sweep } from './kit';
import { burst, rain } from './particles';

function pennantSVG(color: string): string {
  const id = `pg${Math.random().toString(36).slice(2, 7)}`;
  return `<svg viewBox="0 0 180 250" aria-hidden="true">
    <defs><linearGradient id="${id}" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="${color}"/><stop offset="1" stop-color="#1d1430"/></linearGradient></defs>
    <path d="M18 14H162V204L90 240L18 204Z" fill="url(#${id})" stroke="#ffd76a" stroke-width="4" stroke-linejoin="round"/>
    <path d="M30 26H150V196L90 226L30 196Z" fill="none" stroke="rgba(255,236,170,.55)" stroke-width="2"/>
    <g transform="translate(50 62)" color="#ffe9a8">${gIcon('kingdom', 80)}</g>
    <rect x="4" y="4" width="172" height="13" rx="6.5" fill="#b98a2e" stroke="#ffd76a" stroke-width="2"/>
  </svg>`;
}

/** Проект выполнен: знамя разворачивается, идёт золотой дождь, знамя улетает в зал трофеев. */
export function lairFall(questId: string, name: string, color: QuestColor): void {
  cast(async (s) => {
    await s.frame();
    const row = $(`.trophy[data-quest="${esc(questId)}"]`);
    if (calm()) {
      fadeIn(row, 300);
      return;
    }
    if (row) {
      row.scrollIntoView({ block: 'nearest' });
      // Строка ждёт знамя.
      anim(row, [{ opacity: 0 }, { opacity: 0 }], { dur: 2050 });
    }
    const { w } = size();
    if (L.dim) anim(L.dim, [{ opacity: 0 }, { opacity: 0.8, offset: 0.12 }, { opacity: 0.8, offset: 0.78 }, { opacity: 0 }], { dur: 2500, ease: 'linear' });
    const bar = $('.page-title') ?? $('.topbar');
    const top = bar ? Math.max(24, rectIn(bar).y) : 64;
    const pen = fxNode('pennant', L.fx, { top: px(top) }, pennantSVG(questHex(color)));
    anim(pen, [{ transform: 'scaleY(0) rotate(0deg)', opacity: 0 }, { transform: 'scaleY(1.04) rotate(-2deg)', opacity: 1, offset: 0.6 }, { transform: 'scaleY(.98) rotate(1.5deg)', opacity: 1, offset: 0.8 }, { transform: 'scaleY(1) rotate(0deg)', opacity: 1 }], { dur: 650, delay: 100 });
    await s.wait(300);
    rain(10, w - 10, { n: 60, kinds: ['coin', 'coin', 'star'], pal: 'gold', y: -12, speed: [90, 170], gravity: 170, over: 900, life: [900, 1200], size: [3.2, 5], sway: 20 });
    await s.wait(200);
    const txt = fxNode('lvl-text is-gold', L.fx, { top: px(top + 268) }, '<b>Проект выполнен!</b><small></small>');
    const small = txt?.querySelector('small');
    if (small) small.textContent = name;
    anim(txt, [{ opacity: 0, transform: 'translateX(-50%) scale(.75)' }, { opacity: 1, transform: 'translateX(-50%) scale(1.03)', offset: 0.3 }, { opacity: 1, transform: 'translateX(-50%) scale(1)' }], { dur: 500 });
    await s.wait(1000);
    anim(txt, [{ opacity: 1 }, { opacity: 0 }], { dur: 300, remove: true });
    await s.wait(100);
    const to = row?.isConnected ? pt(row, 0.08, 0.5) : [40, size().h * 0.7];
    if (pen) {
      const r = rectIn(pen);
      const dx = to[0] - (r.x + r.w / 2);
      const dy = to[1] - (r.y + r.h / 2);
      anim(pen, [{ transform: 'translate(0,0) scale(1)', opacity: 1 }, { transform: `translate(${px(dx)}, ${px(dy)}) scale(.12)`, opacity: 0.2 }], { dur: 600, ease: EASE.in, remove: true });
    }
    await s.wait(560);
    if (row?.isConnected) {
      anim(row, [{ opacity: 0, clipPath: 'inset(0 100% 0 0)' }, { opacity: 1, clipPath: 'inset(0 0% 0 0)' }], { dur: 420 });
      sweep(row, { delay: 200, dur: 700 });
      glint(to[0], to[1] - 4, { s: 1.2, delay: 160 });
      burst(to[0], to[1], { n: 12, kind: 'star', pal: 'gold', speed: [60, 130], ring: true, life: [400, 600], size: [1.6, 2.6], drag: 2.4 });
    }
    await s.wait(500);
  });
}
