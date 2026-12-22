import { expect, test } from '@playwright/test';

async function completeNearbyTask(page: import('@playwright/test').Page) {
  await page.keyboard.press('e');
  await expect(page.getByRole('heading', { name: /Pick a process|Open the book/i })).toBeVisible();
  await page.getByRole('button', { name: /DO THE THING/i }).click({ force: true });
}

test('3D room movement, object interactions, adaptive run, boss, restart, and mobile HUD work', async ({ page }, testInfo) => {
  const errors: string[] = [];
  page.on('pageerror', error => errors.push(error.message));
  page.on('console', message => { if (message.type() === 'error') errors.push(message.text()); });
  await page.clock.install();
  await page.goto('/');
  await expect(page.locator('canvas')).toBeVisible();
  await expect(page.getByRole('heading', { name: /TAB.*GEDDON/i })).toBeVisible();
  await page.getByRole('button', { name: /SOUND SETTINGS/i }).click({ force: true });
  await page.getByRole('button', { name: 'SOUND OFF' }).click({ force: true });
  await expect(page.getByRole('button', { name: 'SOUND ON' })).toBeVisible();
  await page.getByRole('button', { name: 'Close sound settings' }).click({ force: true });
  await page.getByRole('button', { name: /START GAME/i }).click({ force: true });
  await page.clock.runFor(3_200);
  await expect(page.locator('.room-tag')).toContainText('BEDROOM / 01');
  await expect(page.locator('.hud-time b')).toHaveText(/^01:5[0-9]$/);
  await expect(page.getByText(/PRESS E TO WORK AT COMPUTER/)).toBeVisible();

  const initialScore = await page.locator('.hud-score b').innerText();
  await completeNearbyTask(page);
  await expect(page.locator('.hud-score b')).not.toHaveText(initialScore);

  await page.keyboard.down('d');
  await page.clock.runFor(560);
  await page.keyboard.up('d');
  await expect(page.getByText(/PRESS E TO CHECK PHONE/)).toBeVisible({ timeout: 3_000 });
  await page.keyboard.press('e');
  await expect(page.getByRole('heading', { name: /Your phone is buzzing/ })).toBeVisible();
  await page.getByRole('button', { name: /OPEN NOTIFICATION/i }).click({ force: true });
  expect(Number(await page.locator('.hud-meter.focus b').innerText())).toBeLessThan(100);
  await page.keyboard.down('a');
  await page.clock.runFor(560);
  await page.keyboard.up('a');
  for (let i = 0; i < 5 && !(await page.getByRole('heading', { name: 'Pick one priority.' }).count()); i++) {
    await completeNearbyTask(page);
  }
  await expect(page.getByRole('heading', { name: 'Pick one priority.' })).toBeVisible({ timeout: 20_000 });
  await page.getByRole('button', { name: /Close the distractions/ }).click({ force: true });
  await expect(page.getByText(/THE OVERTHINKER/)).toBeVisible();
  await expect(page.locator('canvas')).toBeVisible();
  await page.getByRole('button', { name: /CHOOSE ONE/ }).click({ force: true });
  await expect(page.getByText(/SESSION COMPLETE \/ DIGITAL MIRROR/)).toBeVisible();
  await expect(page.getByText(/DOMINANT BEHAVIOURAL PATTERN/)).toBeVisible();
  await expect(page.getByText(/ONE THING TO TAKE WITH YOU/)).toBeVisible();
  if (testInfo.project.name === 'desktop-chromium') {
    const desktopFits = await page.locator('body').evaluate(element => element.scrollHeight <= window.innerHeight + 1);
    expect(desktopFits).toBeTruthy();
  } else {
    const mobileFits = await page.locator('body').evaluate(element => element.scrollWidth <= window.innerWidth);
    expect(mobileFits).toBeTruthy();
  }

  await page.getByRole('button', { name: /PLAY AGAIN/i }).click({ force: true });
  await page.clock.runFor(3_200);
  await expect(page.locator('.room-tag')).toContainText('BEDROOM / 01');
  await completeNearbyTask(page);
  expect(Number(await page.locator('.hud-score b').innerText())).toBeGreaterThan(0);
  expect(errors).toEqual([]);
});
