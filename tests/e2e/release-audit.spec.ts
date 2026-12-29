import { AxeBuilder } from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import type { Page } from '@playwright/test';
import { readFile } from 'node:fs/promises';

async function visit(page: Page, route: string, title: string) {
  const response = await page.goto(`/#${route}`);
  await expect(
    page.getByRole('heading', { level: 1, name: title, exact: true }),
  ).toBeVisible();
  return response;
}

test('release headers preserve isolated simulations and normal downloads', async ({
  page,
}, info) => {
  const requests: string[] = [];
  const errors: string[] = [];
  const origin = new URL(info.project.use.baseURL!).origin;
  page.on('request', (request) => {
    if (new URL(request.url()).origin !== origin) requests.push(request.url());
  });
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text());
  });

  const response = await visit(page, '/customer/chat', 'Percakapan layanan');
  expect(response?.status()).toBe(200);
  const headers = response!.headers();
  const policy = headers['content-security-policy'];
  expect(policy).toContain("default-src 'none'");
  expect(policy).toContain("script-src 'self'");
  expect(policy).toContain("frame-ancestors 'none'");
  expect(policy).toContain("form-action 'none'");
  expect(policy).toContain("connect-src 'self'");
  expect(policy?.match(/(?:^|; )script-src ([^;]+)/)?.[1]).toBe("'self'");
  expect(headers['x-content-type-options']).toBe('nosniff');
  expect(headers['x-frame-options']).toBe('DENY');
  expect(headers['referrer-policy']).toBe('no-referrer');
  expect(headers['permissions-policy']).toContain('camera=()');
  expect(headers['access-control-allow-origin']).not.toBe('*');

  await page.getByRole('button', { name: 'Verifikasi layanan demo' }).click();
  const text = 'Catatan privat untuk QA 2600123';
  await page.getByLabel('Pertanyaan simulasi').fill(text);
  await page.getByRole('button', { name: 'Kirim simulasi' }).click();
  await expect(
    page.getByText(/belum memiliki informasi terverifikasi/i),
  ).toBeVisible();
  const storage = await page.evaluate(() => ({
    session: { ...sessionStorage },
    local: { ...localStorage },
  }));
  expect(JSON.stringify(storage)).not.toContain(text);
  expect(storage.local).toEqual({});

  await page.getByLabel('Profil layanan demo').selectOption('A27');
  await page.getByRole('button', { name: 'Verifikasi layanan demo' }).click();
  await visit(page, '/customer/case/EP-A01-INC-42', 'Detail kasus');
  await expect(
    page.getByText('Kasus tidak tersedia untuk profil ini'),
  ).toBeVisible();
  await expect(
    page.getByText(/Pembaruan proaktif · Gangguan area/),
  ).toHaveCount(0);

  await visit(page, '/business/economics', 'Ekonomi pilot layanan');
  await expect(
    page.getByRole('cell', { name: 'Rp3.120.375', exact: true }),
  ).toBeVisible();
  await page.getByRole('link', { name: 'Model historis v1' }).click();
  await expect(page.locator('.metric-number')).toHaveText(/-Rp\s*914\.000/);
  // The waterfall uses harmless numeric inline styles. Ensure the policy preserves them.
  expect(
    await page
      .locator('.waterfall-up')
      .first()
      .evaluate((bar) => bar.getBoundingClientRect().width),
  ).toBeGreaterThan(0);
  await visit(page, '/business', 'Dampak layanan');
  const pending = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Unduh dampak JSON' }).click();
  const saved = await pending;
  const payload = JSON.parse(await readFile((await saved.path())!, 'utf8'));
  expect(payload.rows[0]).toMatchObject({
    sourceKind: 'SYNTHETIC_SIMULATION',
    scenarioId: 'S1',
  });
  expect(JSON.stringify(payload)).not.toContain(text);
  expect(errors).toEqual([]);
  expect(requests).toEqual([]);
});

test('320px reflow preserves chart labels, keyboard access and route focus', async ({
  page,
}, info) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await visit(page, '/', 'Dari gangguan area hingga pemulihan tiap layanan');
  if (
    process.env.CAPTURE_STAGE_6 === '1' &&
    info.project.name === 'chromium-desktop'
  ) {
    await page.screenshot({
      path: 'reports/screenshots/stage6/landing-after-320.png',
    });
  }
  await page.keyboard.press('Tab');
  await expect(
    page.getByRole('link', { name: 'Lewati ke konten' }),
  ).toBeFocused();
  await visit(page, '/observed', 'Observasi jaringan publik historis');
  await expect(
    page.getByText('Geser tabel untuk melihat kolom sampel dan probe'),
  ).toBeVisible();
  const labels = await page.locator('.signal-chart text').evaluateAll((texts) =>
    texts.map((node) => {
      const svgText = node as SVGGraphicsElement;
      const scale = svgText.getScreenCTM()?.a ?? 0;
      return scale * Number.parseFloat(getComputedStyle(svgText).fontSize);
    }),
  );
  expect(Math.min(...labels)).toBeGreaterThanOrEqual(11);
  const measured = page.getByRole('region', { name: 'Tabel hasil RIPE Atlas' });
  await measured.focus();
  await expect(measured).toBeFocused();
  expect(
    await measured.evaluate((node) => node.scrollWidth > node.clientWidth),
  ).toBe(true);
  if (
    process.env.CAPTURE_STAGE_6 === '1' &&
    info.project.name === 'chromium-desktop'
  ) {
    await measured.evaluate((element) => element.blur());
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.screenshot({
      path: 'reports/screenshots/stage6/observed-after-320.png',
      fullPage: true,
    });
  }
  const routes = [
    ['/observed', 'Observasi jaringan publik historis'],
    ['/customer', 'Layanan internet Anda'],
    ['/ops', 'Operasi jaringan'],
    ['/technician', 'Pemeriksaan teknisi'],
    ['/business', 'Dampak layanan'],
    ['/business/economics', 'Ekonomi pilot layanan'],
    ['/audit', 'Audit dan sumber data'],
  ] as const;
  for (const [route, title] of routes) {
    await visit(page, route, title);
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
      route,
    ).toBeLessThanOrEqual(320);
    const { violations } = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
      .analyze();
    expect(
      violations.map(({ id, nodes }) => ({
        id,
        targets: nodes.map((node) => node.target),
      })),
      route,
    ).toEqual([]);
  }

  const priorScroll = await page
    .getByRole('link', { name: 'Dampak layanan', exact: true })
    .evaluate((link) => {
      link.scrollIntoView();
      window.scrollBy(0, 64);
      return window.scrollY;
    });
  expect(priorScroll).toBeGreaterThan(0);
  await page
    .getByRole('link', { name: 'Dampak layanan', exact: true })
    .evaluate((link) => (link as HTMLElement).focus({ preventScroll: true }));
  await page.keyboard.press('Enter');
  await expect(
    page.getByRole('heading', { name: 'Dampak layanan', exact: true }),
  ).toBeVisible();
  await expect(page.getByRole('main')).toBeFocused();
  expect(await page.evaluate(() => window.scrollY)).toBe(0);
});

test('an oversized saved demo session falls back to the identity gate', async ({
  page,
}) => {
  await visit(page, '/customer', 'Layanan internet Anda');
  await page.evaluate(() => localStorage.clear());
  await page.evaluate(() =>
    sessionStorage.setItem(
      'mora-plus.customer.v1',
      JSON.stringify('x'.repeat(256_001)),
    ),
  );
  await page.reload();
  await expect(
    page.getByText(/Sesi tersimpan tidak dapat dibaca/),
  ).toBeVisible();
  await expect(
    page.getByRole('button', { name: 'Verifikasi layanan demo' }),
  ).toBeVisible();
});
