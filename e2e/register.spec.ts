import { expect, test, type Page } from '@playwright/test';
import { addTask, complete, newState } from '../src/game/state';
import { at, axe, expectNoSideScroll, openGame, seedGame } from './helpers';

const TITLES = ['Сдать отчёт', 'Ответить на почту', 'Созвон с Петей', 'Проверить счёт', 'Оплатить связь', 'Разобрать стол', 'Позвонить маме', 'Купить хлеб', 'Полить цветы'];

async function seedDay(page: Page) {
  const s = newState(at(8).getTime());
  const work = s.quests[0].id;
  const ids = TITLES.map((title) => addTask(s, at(8).getTime(), { title, questId: work, level: 1, day: s.day }));
  complete(s, at(8, 30).getTime(), ids[0]);
  s.touchedAt = at(8, 30).getTime();
  s.litDay = s.day;
  await seedGame(page, s);
}

test('журнал раскрывает сделанные дела и возвращает фокус после просмотра', async ({ page }) => {
  await seedDay(page);
  await openGame(page);
  const log = page.locator('.register');
  await expect(log.locator('.task-tag')).toHaveCount(TITLES.length - 1);
  const toggle = log.getByRole('button', { name: '1 сделано' });
  await toggle.click();
  const done = log.getByRole('button', { name: 'Сдать отчёт', exact: true });
  await done.click();
  await expect(page.getByRole('dialog')).toContainText('Сдать отчёт');
  await page.keyboard.press('Escape');
  await expect(done).toBeFocused();
  await toggle.click();
  await expect(done).toBeHidden();
  expect(await axe(page)).toEqual([]);
  await expectNoSideScroll(page);
});

test('клавиатура выбирает и открывает последнюю бирку длинного списка', async ({ page }) => {
  await seedDay(page);
  await openGame(page);
  const tag = page.locator('.task-tag').last();
  await tag.focus();
  await tag.press('Enter');
  await expect(tag).toHaveAttribute('aria-pressed', 'true');
  const name = page.locator('.sample-title');
  await expect(name).toHaveText(TITLES.at(-1)!);
  await name.press('Enter');
  await expect(page.getByRole('dialog')).toContainText(TITLES.at(-1)!);
  await page.keyboard.press('Escape');
  await expect(name).toBeFocused();
});
