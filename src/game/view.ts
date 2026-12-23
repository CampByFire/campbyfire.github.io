// Что показывает экран дня: чистая функция «состояние → лагерь».
import { questHex } from './color';
import { findQuest, sphereOf, inboxOf, isUndead, kindOf, planOf, undeadOf } from './state';
import { isMainFor, lightOf, shiftAt, type Light, type Shift } from './time';
import type { State, Task } from './types';
import { QUEST_ICON_NAME, type QuestIcon } from './words';

export type Tone = 'today' | 'evening' | 'undead' | 'current';
export interface CampView {
  shift: Shift;
  light: Light;
  /** Прозвучал отбой: отряд спит. */
  asleep: boolean;
  /** Пора подводить итоги: последние полчаса до отбоя. */
  summaryDue: boolean;
  onBreak: boolean;
  current: Task | null;
  running: boolean;
  idle: boolean;
  numbers: Map<string, number>;
  tones: Map<string, Tone>;
  /** Цвет знамени похода у задач с номером: в него красится номер бирки. У задачи без похода номер прежний, золотой. */
  icons: Map<string, QuestIcon>;
  colors: Map<string, string>;
  /** Открытые задачи дня без текущей, в порядке плана. */
  main: Task[];
  /** Задачи на вечер, пока идёт рабочий день. */
  later: Task[];
  doneToday: number;
  /** Сделанные сегодня задачи в порядке плана: их показывает журнал по нажатию на «N сделано». */
  done: Task[];
  undead: Task[];
  inbox: number;
}

export function campView(s: State, now: number): CampView {
  const shift = shiftAt(now, s.settings);
  const asleep = s.closedDay === s.day;
  const light = asleep ? 'night' : lightOf(shift, now, s.settings);
  const plan = planOf(s);
  const undead = undeadOf(s);

  const numbers = new Map<string, number>();
  const colors = new Map<string, string>();
  const icons = new Map<string, QuestIcon>();
  let n = 0;
  for (const t of plan) numbers.set(t.id, ++n);
  for (const t of undead) if (!numbers.has(t.id)) numbers.set(t.id, ++n);


  const cur = s.current ? plan.find((t) => t.id === s.current!.taskId) ?? null : null;
  const open = plan.filter((t) => t.status === 'open' && t.id !== cur?.id);

  const tones = new Map<string, Tone>();
  const main: Task[] = [];
  const later: Task[] = [];
  for (const t of open) {
    const kind = kindOf(s, t.questId);
    const isMain = isMainFor(kind, shift);
    tones.set(t.id, isUndead(t, s.day) ? 'undead' : isMain ? 'today' : 'evening');
    (isMain ? main : later).push(t);
  }
  // Вечером сначала личное, потом то, что осталось от работы.
  if (shift === 'evening' || shift === 'weekend' || shift === 'night') {
    const personalFirst = (t: Task) => (kindOf(s, t.questId) === 'work' ? 1 : 0);
    main.sort((a, b) => personalFirst(a) - personalFirst(b) || a.order - b.order);
  }
  for (const t of undead) if (!tones.has(t.id)) tones.set(t.id, 'undead');
  if (cur) tones.set(cur.id, 'current');

  const done = plan.filter((t) => t.status === 'done');
  const onBreak = s.breakSince !== null;
  const running = !!(s.current && s.current.runningSince !== null);
  for (const t of [...plan, ...undead]) {
    const q = findQuest(s, t.questId);
    if (!q) continue;
    colors.set(t.id, questHex(q.color));
    const icon = !q.sphere && q.icon === undefined ? sphereOf(s, q.id)?.icon : q.icon;
    if (icon && Object.prototype.hasOwnProperty.call(QUEST_ICON_NAME, icon)) icons.set(t.id, icon);
  }
  return {
    shift,
    light,
    asleep,
    summaryDue: shift === 'night' && !asleep,
    onBreak,
    current: cur,
    running,
    idle: !!(s.current && s.current.idleSince !== null),
    numbers,
    tones,
    colors,
    icons,
    main,
    later,
    doneToday: done.length,
    done,
    undead,
    inbox: inboxOf(s).length,
  };
}
