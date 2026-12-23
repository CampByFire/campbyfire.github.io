import { expect, test } from '@playwright/test';
import { addTask, newState } from '../src/game/state';
import { at, axe, expectNoSideScroll, openGame, seedGame, setTime, tab } from './helpers';

test('Мастерская сохраняет таймер и журнал при изменении окна', async ({ page }, testInfo) => {
  const mobile = testInfo.project.use.isMobile;
  const narrow = { width: 390, height: 844 };
  const wide = mobile ? { width: 844, height: 390 } : { width: 1280, height: 800 };
  const sizes = mobile
    ? [wide, { width: 640, height: 360 }]
    : [wide, { width: 1024, height: 600 }, { width: 768, height: 1024 }, { width: 1024, height: 768 }];

  await page.setViewportSize(narrow);
  const now = at(9).getTime();
  const state = newState(now);
  for (let i = 1; i <= 24; i++) addTask(state, now, { title: `Дело ${i}`, questId: state.quests[0].id, level: 1, day: state.day });
  for (let i = 1; i <= 3; i++) addTask(state, now, { title: `Долг ${i}`, questId: state.quests[0].id, level: 1, day: null, due: '2026-10-22' });
  await seedGame(page, state);
  await openGame(page);
  await page.getByRole('button', { name: /Разжечь костёр/ }).click();
  const day = page.getByRole('region', { name: 'Задачи дня' });
  const panel = page.locator('.instrument-panel');
  const register = page.locator('.register');
  const menu = page.getByRole('navigation', { name: 'Разделы' });
  await day.getByRole('button', { name: 'Начать задачу' }).click();
  const started = await page.evaluate(() => Date.now());
  for (const size of sizes) {
    await page.setViewportSize(size);
    await expect(page.locator('.app')).toHaveClass(/is-wide/);
    const field = (await panel.boundingBox())!;
    const log = (await register.boundingBox())!;
    expect(log.x).toBeGreaterThanOrEqual(field.x + field.width);
    await expect(menu).toBeInViewport();
    await expectNoSideScroll(page);
  }
  await page.setViewportSize(wide);
  await setTime(page, new Date(started + 5 * 60_000));
  await expect(day.locator('.timer')).toContainText('0:05');
  expect(await axe(page), 'Верстак и журнал').toEqual([]);
  await page.screenshot({ path: testInfo.outputPath('masterskaya.png'), scale: 'css' });
  const last = register.getByRole('button', { name: /^Дело 24/ });
  await last.click();
  await expect(page.getByRole('dialog')).toContainText('Дело 24');
  await page.keyboard.press('Escape');
  await expect(last).toBeFocused();
  await page.setViewportSize(narrow);
  await expect(day.locator('.timer')).toContainText('0:05');
  await expect(menu).toBeInViewport();
  await page.setViewportSize(wide);
  await tab(page, 'План').click();
  await page.getByRole('tab', { name: 'Календарь' }).click();
  const calendar = page.locator('main[data-screen="calendar"]');
  await expect(calendar).toBeVisible();
  const calendarWidth = (await calendar.boundingBox())!.width;
  await tab(page, 'Летопись').click();
  const notes = page.locator('main[data-screen="notes"]');
  await expect(notes).toBeVisible();
  expect((await notes.boundingBox())!.width).toBeLessThan(calendarWidth);
  await expectNoSideScroll(page);
});
