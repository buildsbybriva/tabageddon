import { expect, test } from '@playwright/test';

test('a player can start, manage attention, face the Overthinker, and restart', async ({ page }, testInfo) => {
  const errors: string[] = [];
  page.on('pageerror', error => errors.push(error.message));
  page.on('console', message => { if (message.type() === 'error') errors.push(message.text()); });
  await page.goto('/');
  await expect(page.getByRole('heading', { name: /TAB.*GEDDON/i })).toBeVisible();
  await page.getByRole('button', { name: 'Enable sound' }).click();
  await expect(page.getByRole('button', { name: 'Mute sound' })).toBeVisible();
  await page.getByRole('button', { name: /PLAY GAME/i }).click();
  await expect(page.getByText(/Booting Human\.exe/)).toBeVisible();
  await expect(page.getByText(/WORKSPACE/)).toBeVisible({ timeout: 5_000 });
  await expect(page.getByText('02:00')).toBeVisible();
  if (testInfo.project.name === 'desktop-chromium') {
    const desktopFits = await page.locator('body').evaluate(element => element.scrollHeight <= window.innerHeight + 1);
    expect(desktopFits).toBeTruthy();
  }

  const initialEnergy = await page.locator('.meter.orange .meter-value b').innerText();
  const firstEvent = page.locator('.event').first();
  await firstEvent.getByRole('button', { name: 'SWITCH' }).click();
  await expect(page.locator('.meter.orange .meter-value b')).not.toHaveText(initialEnergy);
  await expect(page.locator('.engine-status b')).toHaveText('THE SERIAL SWITCHER');
  await expect(page.locator('.engine-status')).toContainText(/OBSERVING|ADAPTING/);
  const scoreBeforeComplete = await page.locator('.score-block b').innerText();
  await page.locator('.event:not(.social)').first().getByRole('button', { name: /DO THE THING/ }).click();
  await expect(page.locator('.score-block b')).not.toHaveText(scoreBeforeComplete);

  await page.getByRole('button', { name: /Pause/ }).click();
  await expect(page.getByRole('heading', { name: /Take a breather/i })).toBeVisible();
  await page.getByRole('button', { name: 'RESUME', exact: true }).click();

  for (let i = 0; i < 10 && !(await page.getByText(/SYSTEM INTERRUPTION/).count()); i++) {
    const task = page.locator('.event:not(.social)').first();
    if (await task.count()) await task.getByRole('button', { name: /DO THE THING/ }).click();
    else {
      await page.getByRole('button', { name: /TAKE A BREAK/i }).click();
    }
    if (await page.getByText(/BURNOUT|DEADLINE COLLAPSE/).count()) break;
  }
  await expect(page.getByText(/SYSTEM INTERRUPTION/)).toBeVisible({ timeout: 4_000 });
  await page.getByRole('button', { name: /Close the distractions/ }).click();
  await expect(page.getByRole('heading', { name: /THE OVERTHINKER/ })).toBeVisible();
  await page.getByRole('button', { name: /CHOOSE ONE/ }).click();
  await expect(page.getByText(/SYSTEM ANALYSIS COMPLETE/)).toBeVisible();
  await expect(page.getByText(/DOMINANT PATTERN/)).toBeVisible();
  await expect(page.getByText(/TAKEAWAY/)).toBeVisible();
  const viewportOkay = await page.locator('body').evaluate(element => element.scrollWidth <= window.innerWidth);
  expect(viewportOkay).toBeTruthy();
  await page.getByRole('button', { name: /TRY A NEW STRATEGY/ }).click();
  await expect(page.getByText(/Booting Human\.exe/)).toBeVisible();
  await expect(page.getByText('02:00')).toBeVisible({ timeout: 5_000 });
  await page.locator('.event').first().getByRole('button', { name: 'SWITCH' }).click();
  await expect(page.locator('.engine-status b')).toHaveText('THE SERIAL SWITCHER');
  for (let i = 0; i < 5 && !(await page.getByText(/SYSTEM INTERRUPTION/).count()); i++) {
    await page.getByRole('button', { name: /TAKE A BREAK/i }).click();
  }
  await expect(page.getByText(/SYSTEM INTERRUPTION/)).toBeVisible({ timeout: 5_000 });
  await page.getByRole('button', { name: /Protect my energy/ }).click();
  await page.getByRole('button', { name: /CHOOSE ONE/ }).click();
  await expect(page.getByText(/SYSTEM ANALYSIS COMPLETE/)).toBeVisible();
  expect(errors).toEqual([]);
});
