import { EASE, L, anim, calm, cast, countUp, fxNode, hold, off, pt, rectIn, release, safe, size } from './engine';
import { $, esc, bump, cardIn, drawRunes, fadeIn, flare, flipNumber, floatText, glint, px, sigilSVG, sweep } from './kit';
import { burst, flight, spiral } from './particles';

// ---------- Искра под пальцем ----------

/** Кнопки, по которым от пальца расходится рябь. Остальным достаётся круглый отсвет. */
const RIPPLE_HOST = '.btn, .row, .act, .banner, .chipbtn, .wind, .check-row, .sample-title, .quest-card, .notice-btn, .toast-btn';

/** Искры под пальцем на любом месте экрана, и на пустом тоже. Рябь или отсвет только у того, что нажимается. */
export function tap(e: PointerEvent): void {
  if (off() || !e.isTrusted || !L.app || !L.touch) return;
  if (e.pointerType === 'mouse' && e.button !== 0) return;
  const a = L.app.getBoundingClientRect();
  const x = e.clientX - a.left;
  const y = e.clientY - a.top;
  if (!calm()) burst(x, y, { n: 4, kind: 'star', pal: 'gold', speed: [50, 100], spread: Math.PI, life: [380, 460], size: [1.3, 2.1], drag: 2.4, gravity: -30, fout: 0.6, keep: true });
  const target = e.target instanceof Element ? e.target : null;
  const el = target?.closest('button, summary, label.check-row, a[href]');
  if (!el || (el as HTMLButtonElement).disabled || el.closest('[inert]')) return;
  const host = el.matches('.tab-add') ? el.firstElementChild : el.closest(RIPPLE_HOST);
  if (host) ripple(host, x, y);
  else bloom(x, y);
}

/** Рябь рисуется в слое касаний по форме кнопки: кнопка может тут же смениться, а отклик доиграет. */
function ripple(host: Element, x: number, y: number): void {
  const r = rectIn(host);
  const clip = document.createElement('div');
  clip.className = 'ripple-clip';
  Object.assign(clip.style, { left: px(r.x), top: px(r.y), width: px(r.w), height: px(r.h), borderRadius: getComputedStyle(host).borderRadius });
  const d = Math.max(r.w, r.h) * 2;
  const el = document.createElement('span');
  el.className = `ripple${host.matches('.btn-gold, .tab-add > span, .chipbtn.is-on') ? ' is-gold' : ''}`;
  Object.assign(el.style, { left: px(x - r.x - d / 2), top: px(y - r.y - d / 2), width: px(d), height: px(d) });
  clip.append(el);
  L.touch?.append(clip);
  const frames = calm() ? [{ opacity: 0.5, transform: 'scale(1)' }, { opacity: 0, transform: 'scale(1)' }] : [{ opacity: 1, transform: 'scale(.08)' }, { opacity: 0, transform: 'scale(1)' }];
  const done = () => clip.remove();
  const a = el.animate(frames, { duration: calm() ? 300 : 460, easing: EASE.out, fill: 'both' });
  a.onfinish = done;
  a.oncancel = done;
}

function bloom(x: number, y: number): void {
  const el = document.createElement('div');
  el.className = 'bloom';
  el.style.left = px(x);
  el.style.top = px(y);
  L.touch?.append(el);
  const done = () => el.remove();
  const a = el.animate([{ opacity: 0.9, transform: 'scale(.3)' }, { opacity: 0, transform: 'scale(1.2)' }], { duration: calm() ? 260 : 420, easing: EASE.out, fill: 'both' });
  a.onfinish = done;
  a.oncancel = done;
}

// ---------- Свиток и Перелистывание ----------

/** Лист открылся: по заголовку проходит мягкий блик. Выезд и закрытие листа делает CSS. */
export function sheetOpened(layer: Element | null): void {
  safe(() => {
    if (calm()) return;
    sweep($('.modal-head h2', layer), { soft: true, dur: 480, delay: 120, inside: true });
  });
}

/** Перелистывание: копия старой страницы гаснет поверх новой. Зовётся до смены страницы. */
export function pageLeave(main: HTMLElement | null): void {
  cast(() => {
    const page = main?.firstElementChild;
    if (calm() || !main || !page || !L.fx) return;
    const r = rectIn(main);
    const ghost = fxNode('page-ghost', L.fx, { left: px(r.x), top: px(r.y), width: px(r.w), height: px(r.h) });
    if (!ghost) return;
    const copy = page.cloneNode(true) as HTMLElement;
    const clips = new Map<string, string>();
    // Отвар должен оставаться внутри котелка и в уходящей копии страницы.
    for (const el of [copy, ...copy.querySelectorAll('[id]')]) {
      if (['clipPath', 'linearGradient', 'radialGradient'].includes(el.localName)) {
        const id = `page-ghost-${el.id}`;
        clips.set(`url(#${el.id})`, `url(#${id})`);
        el.id = id;
      } else el.removeAttribute('id');
    }
    for (const el of copy.querySelectorAll('[clip-path], [fill], [stroke]')) {
      for (const attr of ['clip-path', 'fill', 'stroke']) {
        const value = clips.get(el.getAttribute(attr) ?? '');
        if (value) el.setAttribute(attr, value);
      }
    }
    ghost.inert = true;
    ghost.append(copy);
    // Прокрутку копия не наследует: ставим её как была, иначе список дёрнется к началу.
    const from = [page, ...page.querySelectorAll('*')];
    const to = [copy, ...copy.querySelectorAll('*')];
    from.forEach((el, i) => {
      if (el.scrollTop && to[i]) to[i].scrollTop = el.scrollTop;
    });
    anim(ghost, [{ opacity: 1 }, { opacity: 0 }], { dur: 170, ease: EASE.in, remove: true });
  });
}

/** Новая страница поднимается, значок вкладки подпрыгивает. Зовётся, когда страница уже на месте. */
export function pageEnter(main: HTMLElement | null): void {
  safe(() => {
    if (off()) return;
    const page = main?.firstElementChild;
    if (calm()) return void fadeIn(page ?? null, 150);
    anim(page, [{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], { dur: 240 });
    const icon = $('.tabbar .tab.is-active svg');
    anim(icon, [{ transform: 'scale(1)' }, { transform: 'scale(1.18) translateY(-1px)', offset: 0.45 }, { transform: 'scale(1)' }], { dur: 320, ease: EASE.pop, fill: 'none' });
  });
}

// ---------- Победная искра ----------

/** Что было на экране до награды. */
export interface Before {
  gold: number;
  level: number;
}

export function done(before: Before, level: number): void {
  cast(async (s) => {
    await s.frame();
    const bench = $('.instrument');
    cardIn();
    if (!calm() && bench) rewardFlights(bench, before, level > before.level ? level : null);
    else if (level > before.level) ascend(before.level, level, true);
  });
}

function rewardFlights(sc: Element, before: Before, newLevel: number | null): void {
  const rw = (k: string) => $(`[data-magic="rw-${k}"]`);
  const goldChip = $('[data-magic="gold"]');
  const goldN = $('[data-magic="gold-n"]');
  const lvl = $('[data-magic="level"]');
  if (!goldChip || !lvl) {
    release(goldN);
    if (newLevel) ascend(before.level, newLevel, true);
    return;
  }
  const gp = pt(goldChip, 0.16, 0.5);
  const goldFrom = rw('gold');
  flight(goldFrom ? pt(goldFrom, 0.22, 0.5) : pt(sc), gp, {
    n: 7,
    kind: 'coin',
    size: [3.8, 5],
    delay: 380,
    stagger: 36,
    life: 520,
    arc: 0.32,
    lift: 0.18,
    trail: 0,
    spin: 10,
    onFirst: () => countUp(goldN, before.gold, 450),
    onEach: () => bump(goldChip, 1.06, { dur: 220 }),
    onLast: () => {
      sweep(goldChip);
      glint(gp[0] - 2, gp[1] - 7, { s: 0.9 });
    },
  });
  const lp = pt(lvl, 0.5, 0.5);
  const xpFrom = rw('xp');
  flight(xpFrom ? pt(xpFrom, 0.3, 0.5) : pt(sc), lp, {
    n: 6,
    kind: 'star',
    pal: 'holy',
    size: [2.2, 3],
    delay: 470,
    stagger: 40,
    life: 500,
    arc: 0.28,
    lift: 0.22,
    trail: 6,
    onLast: () => {
      glint(lp[0], lp[1] - 4, { col: '#eaf6ff' });
      bump(lvl, 1.12);
      if (newLevel) ascend(before.level, newLevel, true);
    },
  });
}

export function summon(cost: number, before: number): void {
  cast(async (s) => {
    await s.frame();
    cardIn();
    if (cost) manaCost(cost, before);
  });
}

function manaCost(cost: number, from: number): void {
  const chip = $('[data-magic="mana"]');
  if (!chip || calm()) return;
  countUp($('[data-magic="mana-n"]', chip), from, 420);
  const gem = $('.mana-gem', chip);
  if (!gem) return;
  const [gx, gy] = pt(gem);
  anim(gem, [{ transform: 'rotate(45deg) scale(1)', filter: 'brightness(1)' }, { transform: 'rotate(45deg) scale(.68)', filter: 'brightness(2)', offset: 0.35 }, { transform: 'rotate(45deg) scale(1)', filter: 'brightness(1)' }], { dur: 360, fill: 'none' });
  burst(gx, gy + 3, { n: 6, kind: 'shard', pal: 'arcane', speed: [40, 100], angle: Math.PI / 2, spread: 1.2, gravity: 360, drag: 0.5, life: [380, 480], size: [2.6, 3.8], vr: 9 });
  floatText(gx + 28, gy + 24, `−${cost}`, { c: '#cfdcff', g: 'rgba(91,140,255,.75)', delay: 60, dur: 520, dy: 16 });
}

export function rest(): void {
  cast(async (s) => {
    await s.frame();
    cardIn();
  });
}

export function wind(manaBefore: number, max: number): void {
  cast(async (s) => {
    const btn = $('.wind');
    const bp = btn ? pt(btn, 0.1, 0.5) : null;
    await s.frame();
    const chip = $('[data-magic="mana"]');
    const gem = $('.mana-gem', chip);
    const n = $('[data-magic="mana-n"]', chip);
    cardIn();
    if (calm() || !chip || !gem) return;
    hold(n, manaBefore);
    const [gx, gy] = pt(gem);
    flight(bp ?? [gx, gy + 140], [gx, gy + 26], { n: 10, kind: 'spark', pal: 'warm', stagger: 28, life: 430, arc: 0.3, lift: 0.15, size: [1.8, 2.6], trail: 6 });
    spiral(gx, gy, { n: 14, r0: 30, r1: 2, turns: 1.3, life: 520, delay: 300, stagger: 14, pal: 'arcane', size: [1.8, 2.6], trail: 5, kind: 'spark' });
    const bar = $('.bar > span', chip);
    if (bar) anim(bar, [{ width: `${(manaBefore / max) * 100}%` }, { width: bar.style.width }], { dur: 520, delay: 520 });
    await s.wait(500);
    flare(gx, gy, 64, { c1: 'rgba(234,241,255,.95)', c2: 'rgba(120,160,255,.45)', dur: 420 });
    anim(gem, [{ transform: 'rotate(45deg) scale(1)', filter: 'brightness(1)' }, { transform: 'rotate(45deg) scale(1.5)', filter: 'brightness(2.2)', offset: 0.3 }, { transform: 'rotate(45deg) scale(1)', filter: 'brightness(1)' }], { dur: 400, fill: 'none' });
    await s.wait(20);
    countUp(n, manaBefore, 500);
    // Над камнем столько, сколько маны прибавилось на деле: у полной полоски меньше тридцати.
    const gain = Math.round(Number(n?.dataset.v ?? manaBefore) - manaBefore);
    if (gain > 0) floatText(gx + 30, gy + 24, `+${gain}`, { c: '#d6e4ff', g: 'rgba(91,140,255,.85)', dur: 680, dy: -18 });
    await s.wait(700);
  });
}

export function ignite(xp: number, from: number, to: number): void {
  if (to > from) ascend(from, to);
  else kindle(xp);
}

// ---------- Восхождение ----------

/** Новый уровень героя: экран притухает, рисуется белый знак Света, звезда летит к значку уровня. */
export function ascend(from: number, to: number, chain = false): void {
  cast(
    async (s) => {
      if (!chain) await s.frame();
      const lvlN = $('[data-magic="level-n"]');
      const { w, h } = size();
      const wrap = $('.instrument-panel');
      const wr = wrap ? rectIn(wrap) : null;
      const bar = $('.topbar');
      const br = bar ? rectIn(bar) : null;
      // Знак появляется под верхней панелью над прибором.
      // на маленьком экране он меньше и не закрывает золото и уровень.
      const top = br ? br.y + br.h + 4 : (wr?.y ?? 0);
      const bottom = wr ? wr.y + wr.h - 22 : h * 0.6;
      const k = Math.min(1, Math.max(0.6, (bottom - top) / 280));
      const r = 132 * k;
      const cx = wr ? wr.x + wr.w / 2 : w / 2;
      const cy = Math.max(top + r, Math.min(wr ? wr.y + Math.min(wr.h * 0.45, 240) : h * 0.35, bottom - r));
      if (calm()) {
        release(lvlN);
        const plate = fxNode('lvl-plate', L.fx, { top: px(cy - 40) }, '<b></b><small>Герой вырос</small>');
        const b = plate?.querySelector('b');
        if (b) b.textContent = `Уровень ${to}`;
        anim(plate, [{ opacity: 0 }, { opacity: 1, offset: 0.1 }, { opacity: 1, offset: 0.9 }, { opacity: 0 }], { dur: 1500, ease: 'linear', remove: true });
        await s.wait(1500);
        return;
      }
      hold(lvlN, from);
      if (L.dim) anim(L.dim, [{ opacity: 0 }, { opacity: 1, offset: 0.17 }, { opacity: 1, offset: 0.79 }, { opacity: 0 }], { dur: 2400, ease: 'linear' });
      const rays = fxNode('rays', L.fx, { left: px(cx), top: px(cy), '--k': k.toFixed(3) });
      anim(rays, [{ opacity: 0, transform: 'rotate(0deg) scale(.6)' }, { opacity: 1, transform: 'rotate(10deg) scale(1)', offset: 0.22 }, { opacity: 0.8, transform: 'rotate(26deg) scale(1.04)', offset: 0.78 }, { opacity: 0, transform: 'rotate(32deg) scale(1.1)' }], { dur: 1800, delay: 300, ease: 'linear', remove: true });
      const sig = fxNode('sigil', L.fx, { left: px(cx), top: px(cy), '--k': k.toFixed(3) }, sigilSVG('#dcefff'));
      drawRunes(sig, 0, 640);
      anim(sig, [{ opacity: 0, transform: 'scale(.55) rotate(-20deg)' }, { opacity: 1, transform: 'scale(1) rotate(0deg)', offset: 0.3 }, { opacity: 1, transform: 'scale(1.03) rotate(0deg)', offset: 0.85 }, { opacity: 0, transform: 'scale(1.2) rotate(0deg)' }], { dur: 2000, remove: true });
      spiral(cx, cy, { n: 36, r0: 175 * k, r1: 8, turns: 0.55, life: 820, delay: 200, stagger: 7, pal: 'holy', size: [1.6, 3], trail: 5, kind: 'spark' });
      await s.wait(700);
      const txt = fxNode('lvl-text', L.fx, { top: px(cy - 34 * k), '--k': k.toFixed(3) }, '<b></b><small>Герой вырос</small>');
      const b = txt?.querySelector('b');
      if (b) b.textContent = `Уровень ${to}`;
      anim(txt, [{ opacity: 0, transform: 'translateX(-50%) scale(.7)' }, { opacity: 1, transform: 'translateX(-50%) scale(1.04)', offset: 0.2 }, { opacity: 1, transform: 'translateX(-50%) scale(1)', offset: 0.8 }, { opacity: 0, transform: 'translateX(-50%) scale(1.02)' }], { dur: 1400, remove: true });
      burst(cx, cy, { n: 30, kind: 'star', pal: 'holy', speed: [140 * k, 260 * k], ring: true, life: [600, 900], size: [1.6, 3], drag: 2.4, tw: 2 });
      await s.wait(1000);
      const lv = $('[data-magic="level"]');
      if (lv) {
        const lp = pt(lv);
        flight([cx, cy], lp, {
          n: 1,
          kind: 'star',
          pal: 'holy',
          size: 5,
          life: 480,
          trail: 9,
          arc: 0.15,
          lift: 0.1,
          onLast: () => {
            glint(lp[0], lp[1], { s: 1.3, col: '#eaf6ff' });
            bump(lv, 1.18);
          },
        });
      }
      await s.wait(450);
      flipNumber(lvlN);
      sweep($('[data-magic="gold"]'));
      await s.wait(300);
    },
    { chain },
  );
}

/** Искра за старт или уголёк: тёплые искры летят от таймера к уровню героя, над ним всплывает опыт. */
export function kindle(xp: number): void {
  cast(async (s) => {
    await s.frame();
    const from = $('.timer');
    const chip = $('[data-magic="level"]');
    if (calm() || !from || !chip) return;
    const [fx, fy] = pt(from, 0.15, 0.5);
    const [lx, ly] = pt(chip);
    flight([fx, fy], [lx, ly + 10], { n: 9, kind: 'spark', pal: 'warm', stagger: 30, life: 460, arc: 0.35, lift: 0.2, size: [1.8, 2.8], trail: 6 });
    await s.wait(460);
    flare(lx, ly, 48, { c1: 'rgba(255,236,190,.95)', c2: 'rgba(255,170,70,.45)', dur: 380 });
    floatText(lx, ly + 22, `+${xp}`, { c: '#ffe2a8', g: 'rgba(255,150,60,.85)', dur: 680, dy: -18 });
    await s.wait(700);
  });
}

// ---------- Лавка ----------

/**
 * Покупка в лавке: монеты из кошеля летят к награде, число в кошеле сбегает вниз, над ним всплывает цена,
 * а награда вспыхивает звёздами. id: награда, goldBefore: золото до покупки.
 */
export function spend(id: string, goldBefore: number, price: number): void {
  cast(async (s) => {
    // Прежний экран: кнопка «Купить» ещё на месте, после покупки она может пропасть.
    const btn = $(`[data-buy="${esc(id)}"]`);
    const to = btn ? pt(btn) : null;
    await s.frame();
    const purse = $('[data-magic="purse"]');
    const n = $('[data-magic="purse-n"]', purse);
    if (calm() || !purse || !n) return;
    hold(n, goldBefore);
    const from = pt(purse, 0.12, 0.5);
    const [nx, ny] = pt(n.parentElement ?? n, 1, 0.5);
    floatText(nx + 30, ny, `−${price.toLocaleString('ru-RU')}`, { c: '#ffe08a', g: 'rgba(241,196,90,.7)', dur: 900, dy: -22 });
    countUp(n, goldBefore, 600);
    bump(purse, 1.03, { dur: 260 });
    if (!to) return;
    flight(from, to, {
      n: Math.max(4, Math.min(12, Math.round(price / 60))),
      kind: 'coin',
      size: [3.8, 5],
      stagger: 34,
      life: 520,
      arc: 0.28,
      lift: 0.16,
      trail: 0,
      spin: 10,
      onLast: () => {
        flare(to[0], to[1], 110, { dur: 520, peak: 0.75 });
        burst(to[0], to[1], { n: 22, kind: 'star', pal: 'gold', speed: [120, 230], spread: Math.PI, gravity: 260, drag: 0.8, life: [650, 900], size: [1.8, 3.2], tw: 2.5 });
        glint(to[0], to[1] - 6, { s: 1.1 });
      },
    });
    await s.wait(1200);
  });
}

