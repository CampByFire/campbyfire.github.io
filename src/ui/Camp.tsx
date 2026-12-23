// Верстак, хронометр и журнал дел текущего дня.
import { useEffect, useRef, useState } from 'preact/hooks';
import { EMBER_EVERY, EMBER_XP, HOUR, MANA_LOW, MANA_MAX, MANA_REST_PER_HOUR, RESTED_XP_BONUS, SPARK_AFTER, SPARK_XP, estimateOf, heroLevel } from '../game/rules';
import {
  canSecondWind,
  findRoutine,
  complete,
  confirmWorking,
  dismissIdle,
  embersOf,
  findQuest,
  sphereOf,
  isStarted,
  isUndead,
  lightFire,
  pause,
  reopenDay,
  restedLeft,
  resume,
  secondWind,
  spentNow,
  start,
  toggleBreak,
  undoComplete,
} from '../game/state';
import { addDays, formatClock, formatDuration, formatMinutes, formatSpent, formatTimer, formatTimerSeconds, formatTime, minutesOfDay, parseDay, type ClockFormat, type DateFormat } from '../game/time';
import { meetingsOn } from '../game/calendar';
import { habitWeek, weekOf } from '../game/habits';
import { canBuy, goalOf, shortOf, unlockedBy } from '../game/shop';
import type { State, Task } from '../game/types';
import { campView, type CampView, type Tone } from '../game/view';
import { brewIcon, CLASS_AT, CLASS_BY_LEVEL, SHIFT_NAME, W, WEEKDAY_NAME, goldText } from '../game/words';
import { questHex } from '../game/color';
import { Apparatus, SampleMark } from './Apparatus';
import { QuestEmblem } from './QuestEmblem';
import type { QuestIcon } from '../game/words';
import type { Ui } from './App';
import { openCalendar, tomorrowNews } from './Calendar';
import { GIcon, LIcon } from './Icon';
import { interrupt } from './magic/engine';
import { done, kindle, rest, summon, wind } from './magic/spells';
import { LevelMark, SpentMark, TaskMeta, numLook } from './parts';
import { syncTrouble } from './SyncPanel';

export function Camp({ ui }: { ui: Ui }) {
  const { store, now } = ui;
  const s = store.state;
  const v = campView(s, now);
  const current = v.current;
  const spent = current ? spentNow(s, current, now) : 0;
  const timer = current ? formatTimer(spent) : null;

  // Искра и угольки приходят сами, пока идёт таймер: о них говорят сообщением, а магия несёт опыт к уровню.
  const seen = useRef(new Map<string, string>());
  const fireKey = current ? `${current.sparkDay === s.day ? 's' : '-'}${embersOf(current, spent)}` : '';
  useEffect(() => {
    if (!current) return;
    const was = seen.current.get(current.id);
    seen.current.set(current.id, fireKey);
    if (was === undefined || was === fireKey) return;
    if (was[0] !== 's' && fireKey[0] === 's') {
      ui.toast(`Искра зажглась: +${SPARK_XP} опыта за старт`);
      kindle(SPARK_XP);
    } else if (Number(fireKey.slice(1)) > Number(was.slice(1))) {
      kindle(EMBER_XP);
    }
  }, [current?.id, fireKey]);

  const panel = useRef<HTMLDivElement>(null);
  const [selectedId, select] = useState<string | null>(null);
  const [showDone, setShowDone] = useState(false);
  const planned = [...v.main, ...v.later];
  const plannedIds = new Set(planned.map(t => t.id));
  const tasks = [...planned, ...v.undead.filter(t => t.id !== current?.id && !plannedIds.has(t.id))];
  const selected = tasks.find(t => t.id === selectedId) ?? tasks[0] ?? null;
  const cheerId = ui.cheer?.taskId;
  const finished = cheerId ? s.tasks.find(t => t.id === cheerId) : null;
  const sample = v.asleep ? null : finished || current || selected;
  const estimate = sample && estimateOf(sample);
  const sphere = sample && sphereOf(s, sample.questId);
  const detail = (t: Task) => ui.open({ kind: 'task', taskId: t.id });
  const inspecting = !current && !ui.cheer && !v.asleep && !v.onBreak;
  return (
    <div class="workshop">
      <TopBar ui={ui} v={v} />
      <header class="workshop-head">
        <h1>{W.camp}</h1>
        <div class="bench-tools">
          {v.inbox > 0 && <button class="tool" onClick={() => ui.open({ kind: 'letters' })} aria-label={`Письма у вестника: ${v.inbox}`}><LIcon name="envelope" size={17} />{v.inbox}</button>}
          <button class="tool" aria-label="Записать мысль" onClick={() => ui.open({ kind: 'thought' })}><LIcon name="bulb" size={18} /></button>
          <CalendarChip ui={ui} />
        </div>
      </header>
      <section class="bench-layout" aria-label="Задачи дня">
        <div class="instrument-panel" ref={panel}>
          {!v.asleep && <>
            <h2 class="instrument-label">{finished ? 'Перегон завершён' : current ? 'Экстрактор' : 'Верстак'}</h2>
            {sample && <button class="sample-title" aria-label={`Карточка: ${sample.title}`} onClick={() => detail(sample)}>{sample.title}</button>}
            <div class={`instrument ${finished ? 'is-finished' : v.running ? 'is-running' : ''}`}>
              <Apparatus level={sample?.level ?? 1} active={!!current || !!finished} receiver={finished && sphere ? questHex(sphere.color) : undefined} />
              <div class="specimen">
                {sample && sphere && <span class="sphere-seal" aria-hidden="true"><QuestEmblem icon={v.icons.get(sample.id) ?? brewIcon(sphere.id)} /></span>}
                <div class="specimen-name">{sphere?.name ?? (sample ? W.noSphere : 'Мастерская алхимика')}</div>
                {!sample && <strong>Верстак свободен</strong>}
                {finished && sphere ? <span class="ether-receipt">Эфир в котле «{sphere.name}»</span> : sample && <span>{estimate ? formatDuration(estimate) : 'Несколько дней'}</span>}
              </div>
            </div>
          </>}
          {v.summaryDue && <button class="banner" onClick={() => ui.open({ kind: 'summary' })}>Скоро отбой: подвести итоги дня</button>}
          {!v.asleep && restedLeft(s) > 0 && <RestedHint left={restedLeft(s)} />}
          <MainCard ui={ui} v={v} selected={selected} timer={timer} seconds={current ? formatTimerSeconds(spent) : ''} />
        </div>
        <div class="register">
          <div class="register-head"><h2>Дела на сегодня</h2><button class="tool" aria-label="Добавить дело на сегодня" onClick={() => ui.open({ kind: 'add', day: s.day })}><LIcon name="plus" size={18} /></button></div>
          {!v.asleep && tasks.map(t => (
            <TaskRow key={t.id} s={s} t={t} format={ui.clockFormat} dateFormat={ui.dateFormat}
              n={v.numbers.get(t.id) ?? 0} tone={v.tones.get(t.id) ?? 'today'} color={v.colors.get(t.id)}
              icon={v.icons.get(t.id)} selected={inspecting ? t.id === selected?.id : undefined}
              onClick={() => {
                if (!inspecting) return detail(t);
                select(t.id);
                panel.current?.scrollIntoView({ block: 'nearest' });
              }} />
          ))}
          {(!tasks.length || v.asleep) && <p class="register-empty">{v.asleep ? 'День закрыт' : current ? 'Других дел на сегодня нет' : 'Здесь появятся дела из плана дня'}</p>}
          {v.doneToday > 0 && <button class="list-done" aria-expanded={showDone} aria-controls="day-done" onClick={() => setShowDone(!showDone)}><GIcon name="check" size={14} />{v.doneToday} сделано</button>}
          <div id="day-done" hidden={!showDone}>{v.done.map(t => <button key={t.id} class="row row-done" onClick={() => detail(t)}><GIcon name="check" size={16} />{t.title}</button>)}</div>
        </div>
      </section>
    </div>
  );
}

function TopBar({ ui, v }: { ui: Ui; v: CampView }) {
  const { now } = ui;
  const s = ui.store.state;
  const mana = Math.round(s.hero.mana);
  const lvl = heroLevel(s.hero.xp);
  const weekday = WEEKDAY_NAME[parseDay(s.day).getDay()];
  const clock = formatClock(now, ui.clockFormat);
  const when = `${weekday[0].toUpperCase()}${weekday.slice(1)}, ${ui.clockFormat === '24h' ? clock.padStart(5, '0') : clock}`;
  const shift = SHIFT_NAME[v.asleep ? 'night' : v.shift];
  return (
    <div class="topbar">
      <div class="chip chip-date">
        <GIcon name={v.light === 'night' ? 'zzz' : v.light === 'evening' ? 'sunset' : 'sun'} size={15} class="ic-sun" />
        <span class="chip-day" aria-hidden="true">
          {when}
        </span>
        <span class="chip-shift" aria-hidden="true">
          {shift}
        </span>
        <span class="sr-only">{`${when}, ${shift}`}</span>
      </div>
      <SyncBadge ui={ui} />
      <button class="camp-hit" data-magic="gold" title={W.shop} onClick={() => ui.go('shop')}>
        <span class="chip chip-gold">
          <GIcon name="coins" size={17} />
          <span aria-hidden="true" data-magic="gold-n" data-v={s.hero.gold}>
            {s.hero.gold.toLocaleString('ru-RU')}
          </span>
          <span class="chip-level" aria-hidden="true" data-magic="level">
            ур.{' '}
            <span data-magic="level-n" data-v={lvl.level}>
              {lvl.level}
            </span>
          </span>
          <span class="sr-only">{`${W.shop}. ${W.gold}: ${s.hero.gold}, уровень героя ${lvl.level}`}</span>
        </span>
      </button>
      <div class={`chip chip-mana${v.onBreak ? ' is-regen' : ''}`} data-magic="mana">
        <span class="mana-gem" aria-hidden="true" />
        <span class="bar" aria-hidden="true">
          <span style={{ width: `${(mana / MANA_MAX) * 100}%` }} />
        </span>
        <span aria-hidden="true" data-magic="mana-n" data-v={mana}>
          {mana}
        </span>
        <span class="sr-only">{`${W.mana}: ${mana} из ${MANA_MAX}`}</span>
      </div>
      <button class="camp-hit" aria-label={W.settings} title={W.settings} onClick={() => ui.go('settings')}>
        <span class="chip chip-gear"><LIcon name="gear" size={18} /></span>
      </button>
    </div>
  );
}

/**
 * Календарь над задачами. Если сегодня ещё будет встреча со временем, на кнопке её час, чтобы не забыть.
 * Иначе только значок, а диктор слышит, что стоит на завтра.
 */
function CalendarChip({ ui }: { ui: Ui }) {
  const s = ui.store.state;
  const nowAt = formatMinutes(Math.min(minutesOfDay(ui.now), 24 * 60 - 1)).padStart(5, '0');
  const next = meetingsOn(s, s.day).find((m) => m.at && m.at >= nowAt);
  const nextAt = next?.at && formatTime(next.at, ui.clockFormat).replace(/^0/, '');
  const label = next ? `Календарь: сегодня в ${nextAt} ${next.title}` : `Календарь. ${tomorrowNews(s, ui.clockFormat)}`;
  return (
    <button class="camp-hit" aria-label={label} title={label} onClick={() => openCalendar(ui, next ? s.day : addDays(s.day, 1))}>
      <span class="chip camp-book-btn">
        <LIcon name="calendar" size={18} />
        {next && <span aria-hidden="true">{nextAt}</span>}
      </span>
    </button>
  );
}

/** Значок в верхней полосе, пока игра не сохраняется в GitHub. Открывает, что случилось и что делать. */
function SyncBadge({ ui }: { ui: Ui }) {
  const trouble = syncTrouble(ui.sync, ui.now);
  if (!trouble) return null;
  const label = trouble === 'stale' ? 'Нет связи с GitHub: последние действия ещё не сохранены там' : 'Игра не сохраняется в GitHub';
  return (
    <button
      class="camp-hit"
      aria-label={label}
      title={label}
      onClick={() => ui.open(ui.sync.status.phase === 'conflict' ? { kind: 'syncConflict' } : { kind: 'sync' })}
    >
      <span class={`chip chip-alert${trouble === 'error' ? '' : ' is-mild'}`}><LIcon name="cloudAlert" size={19} /></span>
    </button>
  );
}

/** «Позвать к огню», на узком экране короче, чтобы не переносилось. */
export function CallLabel() {
  return (
    <>
      <span class="lbl-long">{W.callToFire}</span>
      <span class="lbl-short" aria-hidden="true">
        {W.callToFireShort}
      </span>
    </>
  );
}

function MainCard({ ui, v, selected, timer, seconds }: { ui: Ui; selected: Task | null; v: CampView; timer: string | null; seconds: string }) {
  const { store, now } = ui;
  const s = store.state;

  if (v.asleep) {
    const l = s.log[s.day];
    return (
      <div class="card">
        <div class="card-head">
          <GIcon name="zzz" size={18} class="ic-gold" />
          <h2 class="sc">Отряд спит</h2>
        </div>
        <div class="card-title">Доброй ночи</div>
        <div class="card-sub">
          Сегодня сделано <Num k="night-done" v={l?.done ?? 0} />, золота +<Num k="night-gold" v={l?.gold ?? 0} />, опыта +<Num k="night-xp" v={l?.xp ?? 0} />. Завтра силы снова будут полны.
        </div>
        <div class="btns">
          <button class="btn btn-ghost" onClick={() => store.act((st) => reopenDay(st))}>
            {W.notSleeping}
          </button>
        </div>
      </div>
    );
  }

  const cheer = ui.cheer;
  if (cheer) {
    const t = s.tasks.find((x) => x.id === cheer.taskId);
    const next = v.current ?? v.main[0] ?? v.later[0] ?? null;
    const r = cheer.result;
    return (
      <div class="card card-done">
        <div class="card-head">
          <GIcon name="check" size={18} class="ic-green" />
          <h2 class="sc">Сделано!</h2>
          <button class="link-btn" onClick={() => {
            interrupt();
            store.act((st) => undoComplete(st, cheer.taskId));
            ui.setCheer(null);
            ui.toast('Задача снова в плане');
          }}>
            <LIcon name="undo" size={14} />
            Вернуть
          </button>
        </div>
        {t && <div class="card-title card-title-sm">{t.title}</div>}
        <div class="rewards">
          <span class="rw rw-gold" data-magic="rw-gold">
            <GIcon name="coins" size={15} />+{r.reward.gold} золота
          </span>
          <span class="rw rw-xp" data-magic="rw-xp">
            +{r.reward.xp} опыта
          </span>
          {r.lair && (
            <span class="rw rw-lair" data-magic="rw-lair">
              <span aria-hidden="true">
                {W.lair} {r.lair.before} → {r.lair.after}
              </span>
              <span class="sr-only">
                {W.lair}: было {r.lair.before}, стало {r.lair.after}
              </span>
            </span>
          )}
          {r.undead && <span class="rw rw-lair">нежить упокоена{r.reward.undeadXp ? `, +${r.reward.undeadXp} опыта сверху` : ''}</span>}
          {r.reward.restedXp ? <span class="rw rw-lair">отдохнувший герой: +{r.reward.restedXp} опыта</span> : null}
          {r.reward.mainGold ? <span class="rw rw-main">главное на неделе: +{r.reward.mainGold} золота сверху</span> : null}
          {r.reward.habitBonus && t?.routineId ? <HabitCheer s={s} routineId={t.routineId} gold={r.reward.habitBonus.gold} /> : null}
        </div>
        <ShopHint ui={ui} gain={r.reward.gold} />
        {next ? (
          <>
            <div class="next">
              <span class="next-label">Дальше:</span>
              <span {...numLook(v.tones.get(next.id) === 'undead' ? 'undead' : 'today', v.colors.get(next.id), 'num-sm')} aria-hidden="true">
                {v.numbers.get(next.id)}
              </span>
              <span class="next-title">{next.title}</span>
            </div>
            <div class="btns">
              <button class="btn btn-gold" onClick={() => callToFire(ui, next)}>
                <GIcon name="campfire" size={18} />
                {next.id === v.current?.id || isStarted(s, next) ? W.resume : <CallLabel />}
              </button>
              <button class="btn btn-ghost" onClick={() => toggleRest(ui)}>
                {W.rest}
              </button>
            </div>
          </>
        ) : (
          <div class="btns">
            <button class="btn btn-ghost" onClick={() => ui.setCheer(null)}>
              Отлично
            </button>
            <button class="btn btn-ghost" onClick={() => ui.go('plan')}>
              Собрать ещё
            </button>
          </div>
        )}
      </div>
    );
  }

  if (v.onBreak) {
    const mana = s.hero.mana;
    const fullAt = now + ((MANA_MAX - mana) / MANA_REST_PER_HOUR) * HOUR;
    const restMin = Math.floor((now - (s.breakSince ?? now)) / 60_000);
    return (
      <div class="card card-break">
        <div class="card-head">
          <GIcon name="campfire" size={18} class="ic-fire" />
          <h2 class="sc">Привал</h2>
          <span class="card-head-right">{formatDuration(restMin)}</span>
        </div>
        <div class="card-title">Отряд отдыхает у огня</div>
        <div class="card-sub">
          {mana >= MANA_MAX ? 'Мана полна, можно в путь.' : `Мана растёт на ${MANA_REST_PER_HOUR} в час, полной станет к ${formatClock(fullAt, ui.clockFormat)}.`}
          {v.current && ` Ждёт: ${v.current.title}.`}
        </div>
        <SecondWind ui={ui} />
        <div class="btns btns-one">
          <button class="btn btn-gold" data-rest onClick={() => toggleRest(ui)}>
            {W.backOnRoad}
          </button>
        </div>
      </div>
    );
  }

  if (v.idle && v.current) {
    const since = s.current?.idleSince ?? now;
    return (
      <div class="card">
        <div class="card-head">
          <GIcon name="hourglass" size={16} class="ic-gold" />
          <h2 class="sc">Ты ещё у огня?</h2>
        </div>
        <div class="card-title card-title-sm">{v.current.title}</div>
        <div class="card-sub">В игру долго не заглядывали, и таймер встал в {formatClock(since, ui.clockFormat)}. Если работа всё это время шла, нажми «{W.stillWorking}»: эти минуты вернутся в задачу.</div>
        <div class="btns">
          <button class="btn btn-gold" onClick={() => store.act((st, n) => confirmWorking(st, n))}>
            {W.stillWorking}
          </button>
          <button class="btn btn-ghost" onClick={() => store.act((st) => dismissIdle(st))}>
            {W.notWorking}
          </button>
        </div>
      </div>
    );
  }

  const cur = v.current;
  if (cur) {
    const q = findQuest(s, cur.questId);
    const est = estimateOf(cur);
    const spent = spentNow(s, cur, now);
    const progress = est ? Math.min(1, spent / (est * 60_000)) : 0;
    const estText = est ? `из ~${formatDuration(est)}` : 'несколько дней';
    const cls = CLASS_BY_LEVEL[cur.level];
    return (
      <div class="card">
        <div class="card-head">
          <span {...numLook('current', v.colors.get(cur.id), 'num-sm')} aria-hidden="true">
            {v.numbers.get(cur.id)}
          </span>
          <h2 class="sc">{W.nowAtFire}</h2>
        </div>
        <div class="card-sub">
          {q ? q.name : W.noSphere} · <LevelMark level={cur.level} /> · {CLASS_AT[cls]}
        </div>
        {cur.cue && !cur.sparkDay && <Cue text={cur.cue} />}
        {cur.win && <WinLine text={cur.win} />}
        <div class="timer">
          <GIcon name="hourglass" size={16} class="ic-gold" />
          <span class="timer-val">
            {timer}
            <small>{seconds}</small>
          </span>
          <button class="timer-est" aria-label={`${estText}, изменить длительность`} onClick={() => ui.open({ kind: 'duration', taskId: cur.id })}>
            {estText}
            <LIcon name="edit" size={13} />
          </button>
          {est && (
            <span class="bar bar-gold" aria-hidden="true">
              <span style={{ width: `${progress * 100}%` }} />
            </span>
          )}
        </div>
        <FireLine s={s} t={cur} now={now} spent={spent} running={v.running} />
        {v.running && s.hero.mana < MANA_LOW && <div class="hint">Силы на исходе: самое время для привала.</div>}
        <SecondWind ui={ui} />
        <div class="btns btns-three btns-fire">
          <button class="btn btn-gold" onClick={() => finish(ui, cur)}>
            <GIcon name="check" size={17} />
            {W.done}
          </button>
          {v.running ? (
            <button class="btn btn-ghost" data-pause onClick={() => pauseHere(ui)}>
              <LIcon name="pause" size={16} stroke={2.6} />
              {W.pause}
            </button>
          ) : (
            <button class="btn btn-ghost" data-pause onClick={() => backToWork(ui)}>
              <LIcon name="play" size={16} />
              {W.resume}
            </button>
          )}
          <button class="btn btn-ghost" data-rest onClick={() => toggleRest(ui)}>
            <GIcon name="campfire" size={19} class="ic-fire" />
            {W.rest}
          </button>
        </div>
      </div>
    );
  }

  const next = selected;
  const unlit = s.litDay !== s.day;
  if (next) {
    return (
      <div class="card">
        {next.cue && !isStarted(s, next) && <Cue text={next.cue} />}
        <SecondWind ui={ui} />
        <div class="btns">
          <button class="btn btn-gold" onClick={() => callToFire(ui, next, unlit)}>
            <GIcon name="campfire" size={18} />
            {isStarted(s, next) ? W.resume : 'Начать задачу'}
          </button>
          <button class="btn btn-ghost" onClick={() => toggleRest(ui)}>
            {W.rest}
          </button>
        </div>
      </div>
    );
  }

  if (unlit && s.tasks.length === 0) {
    return (
      <div class="card">
        <div class="card-head">
          <GIcon name="campfire" size={18} class="ic-fire" />
          <h2 class="sc">С чего начнём?</h2>
        </div>
        <div class="btns btns-one">
          <button class="btn btn-gold" onClick={() => ui.open({ kind: 'add', day: s.day })}>
            <LIcon name="plus" size={16} />
            Добавить первое дело
          </button>
        </div>
      </div>
    );
  }

  return (
    <div class="card">
      <div class="card-head">
        <GIcon name="campfire" size={18} class="ic-fire" />
        <h2 class="sc">{v.doneToday > 0 ? 'План дня выполнен' : 'Отряд не собран'}</h2>
      </div>
      <div class="card-sub">
        {v.doneToday > 0
          ? 'Все задачи дня сделаны. Можно позвать ещё кого-то из отряда или отдохнуть.'
          : 'Позови к костру задачи на сегодня: из отряда или новые.'}
      </div>
      <div class="btns">
        <button class="btn btn-gold" onClick={() => ui.go('plan')}>
          <GIcon name="sunrise" size={18} />
          {W.plan}
        </button>
        <button class="btn btn-ghost" onClick={() => ui.open({ kind: 'add', day: s.day })}>
          <LIcon name="plus" size={16} />
          Задача
        </button>
      </div>
    </div>
  );
}

/**
 * Что уже принёс огонь, не дожидаясь «Готово»: искра за первые две минуты подряд (раз в день за задачу)
 * и уголёк за каждые 15 минут работы.
 */
function FireLine({ s, t, now, spent, running }: { s: State; t: Task; now: number; spent: number; running: boolean }) {
  const lit = t.sparkDay === s.day;
  const embers = embersOf(t, spent);
  const since = s.current?.runningSince ?? null;
  let spark: string;
  if (lit) spark = `Искра горит: +${SPARK_XP} опыта за старт`;
  else if (running && since !== null) {
    const sec = Math.ceil(Math.max(0, SPARK_AFTER - (now - since)) / 1000);
    spark = `Через ${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')} зажжётся искра: +${SPARK_XP} опыта`;
  } else spark = `Две минуты у огня, и зажжётся искра: +${SPARK_XP} опыта`;
  const nextEmber = Math.ceil((EMBER_EVERY - (spent % EMBER_EVERY)) / 60_000);
  return (
    <div class={`fire-line${lit ? ' is-lit' : ''}`}>
      <span class="fire-spark" aria-hidden="true" />
      <span>
        {spark}
        {lit && (embers > 0 ? `. Угольков: ${embers}, +${embers * EMBER_XP} опыта` : `. Первый уголёк через ${nextEmber} мин`)}
      </span>
    </div>
  );
}

/** План «если — то»: когда начать и с какого шага. */
/** Главная задача у огня: напоминание, что считается победой. */
function WinLine({ text }: { text: string }) {
  return (
    <div class="cue cue-win">
      <LIcon name="star" size={14} class="ic-gold" />
      <span>
        <span class="sr-only">Главное на неделе. </span>Победа: {text}
      </span>
    </div>
  );
}

/** Привычка дошла до цели недели. */
function HabitCheer({ s, routineId, gold }: { s: State; routineId: string; gold: number }) {
  const r = findRoutine(s, routineId);
  if (!r) return null;
  const hw = habitWeek(s, r, weekOf(s.day));
  return (
    <span class="rw rw-main">
      привычка недели: {hw.done} из {hw.goal}, +{gold} золота
    </span>
  );
}

function Cue({ text }: { text: string }) {
  return (
    <div class="cue">
      <span class="sr-only">Когда начать: </span>
      {text}
    </div>
  );
}

/** Герой вернулся после перерыва: первые дела дня дают опыт сверху. */
function RestedHint({ left }: { left: number }) {
  return (
    <div class="rested">
      <GIcon name="heart" size={15} />
      <span>
        Отдохнувший герой: ещё {left} {left === 1 ? 'дело' : left < 5 ? 'дела' : 'дел'} сегодня {RESTED_XP_BONUS === 1 ? 'с двойным опытом' : 'с опытом сверху'}
      </span>
    </div>
  );
}

/** Число итогов дня: магия досчитывает его с нуля после отбоя. */
function Num({ k, v }: { k: string; v: number }) {
  return (
    <span data-magic={k} data-v={v}>
      {v.toLocaleString('ru-RU')}
    </span>
  );
}

function SecondWind({ ui }: { ui: Ui }) {
  const s = ui.store.state;
  if (!canSecondWind(s, ui.now) || s.hero.mana >= MANA_MAX) return null;
  return (
    <button
      class="wind"
      onClick={() => {
        const before = Math.round(ui.store.state.hero.mana);
        if (!ui.store.act((st, n) => secondWind(st, n))) return;
        ui.toast('Второе дыхание: +30 маны');
        wind(before, MANA_MAX);
      }}
    >
      <GIcon name="heart" size={15} />
      {W.secondWind}: ужин или прогулка, +30 маны
    </button>
  );
}

/**
 * Строка про лавку после «Готово»: на что теперь хватает золота, а если копят на цель, сколько до неё осталось.
 * Пока в лавке нет наград, строки нет.
 */
function ShopHint({ ui, gain }: { ui: Ui; gain: number }) {
  const s = ui.store.state;
  const fresh = unlockedBy(s, gain);
  const goal = goalOf(s);
  const text = fresh ? `Теперь хватает на «${fresh.title}»` : goal && !canBuy(s, goal) ? `До «${goal.title}» осталось ${goldText(shortOf(s, goal))}` : null;
  if (!text) return null;
  return (
    <div class={`shop-hint${fresh ? ' is-ready' : ''}`} data-magic="shop-hint">
      <LIcon name="star" size={15} class="ic-gold" />
      <span class="shop-hint-text">{text}</span>
      <button class="link-btn" onClick={() => ui.go('shop')}>
        В лавку
        <LIcon name="chevron" size={15} />
      </button>
    </div>
  );
}

// Действия карточки. Состояние меняется сразу, а заклинание догоняет его, пока на экране ещё прежняя сцена.

export function callToFire(ui: Ui, t: Task, lightCamp = false): void {
  ui.setCheer(null);
  const s = ui.store.state;
  if (s.current?.taskId === t.id) return backToWork(ui);
  const mana = Math.round(s.hero.mana);
  const prev = s.current ? s.tasks.find((x) => x.id === s.current!.taskId) : undefined;
  const { switchCost } = ui.store.act((st, n) => {
    if (lightCamp) lightFire(st, n);
    return start(st, n, t.id);
  });
  summon(switchCost, mana);
  // Прежняя задача уходит от огня с сохранённым временем: к ней можно вернуться, и таймер продолжит.
  const left = prev && prev.id !== t.id ? ui.store.state.tasks.find((x) => x.id === prev.id) : undefined;
  const kept = left && isStarted(ui.store.state, left) ? `«${left.title}» ждёт у костра, ${formatSpent(left.spentMs)} сохранено` : null;
  const cost = switchCost ? `Смена сферы: −${switchCost} маны` : null;
  if (kept || cost) ui.toast([kept, cost].filter(Boolean).join('. '));
}

export function finish(ui: Ui, t: Task, level?: 1 | 2 | 3 | 4): void {
  const s = ui.store.state;
  const before = { gold: s.hero.gold, level: heroLevel(s.hero.xp).level };
  const result = ui.store.act((st, n) => complete(st, n, t.id, level));
  if (!result) return;
  ui.setCheer({ taskId: t.id, result, until: 0 });
  done(before, heroLevel(ui.store.state.hero.xp).level);
}

/** Привал или «Снова в путь». */
function toggleRest(ui: Ui): void {
  // Кнопка сменилась другой карточкой: фокус переходит на парную кнопку, а не теряется.
  const hadFocus = (document.activeElement as HTMLElement | null)?.hasAttribute('data-rest') ?? false;
  ui.setCheer(null);
  ui.store.act((st, n) => toggleBreak(st, n));
  rest();
  if (hadFocus) requestAnimationFrame(() => document.querySelector<HTMLElement>('.card [data-rest]')?.focus());
}

/** Пауза: таймер стоит, задача остаётся у огня. Фокус переходит на «Продолжить», которая встала на место кнопки. */
export function pauseHere(ui: Ui): void {
  const hadFocus = (document.activeElement as HTMLElement | null)?.hasAttribute('data-pause') ?? false;
  ui.store.act((st, n) => pause(st, n));
  if (hadFocus) requestAnimationFrame(() => document.querySelector<HTMLElement>('.card [data-pause]')?.focus());
}

/** Таймер снова идёт: спутник у огня встаёт за работу. */
export function backToWork(ui: Ui): void {
  const hadFocus = (document.activeElement as HTMLElement | null)?.hasAttribute('data-pause') ?? false;
  ui.store.act((st, n) => resume(st, n));
  rest();
  if (hadFocus) requestAnimationFrame(() => document.querySelector<HTMLElement>('.card [data-pause]')?.focus());
}

function TaskRow({ s, t, format, dateFormat, n, tone, color, icon, selected, onClick }: { icon?: QuestIcon; selected?: boolean; s: State; t: Task; format: ClockFormat; dateFormat: DateFormat; n: number; tone: Tone; color: string | undefined; onClick: () => void }) {
  return (
    <button class="row task-tag" aria-pressed={selected} onClick={onClick}>
      <span {...numLook(tone, color, 'num-sm')} aria-hidden="true">
        {n}
      </span>
      {icon ? <QuestEmblem icon={icon} /> : <SampleMark level={t.level} />}
      <span class="row-title">{t.title}</span>
      {isStarted(s, t) && !isUndead(t, s.day) ? <SpentMark ms={t.spentMs} /> : <TaskMeta s={s} t={t} format={format} dateFormat={dateFormat} />}
    </button>
  );
}
