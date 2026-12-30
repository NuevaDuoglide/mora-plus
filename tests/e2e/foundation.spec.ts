import { AxeBuilder } from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

test('foundation shell loads navigation and scenario output over the production bundle', async ({
  page,
}, testInfo) => {
  const errors: string[] = [];
  const external: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text());
  });
  page.on('response', (response) => {
    if (response.status() >= 400)
      errors.push(`HTTP ${response.status()}: ${response.url()}`);
  });
  const origin = new URL(testInfo.project.use.baseURL!).origin;
  page.on('request', (request) => {
    if (new URL(request.url()).origin !== origin) external.push(request.url());
  });
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(
    'Dari gangguan area hingga pemulihan tiap layanan',
  );
  await expect(
    page.getByText(
      'Mora+ · Prototipe hackathon · Bukan layanan resmi MyRepublic',
    ),
  ).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(
    testInfo.project.use.viewport?.width,
  );
  expect(
    (
      await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21aa'])
        .analyze()
    ).violations,
  ).toEqual([]);
  if (process.env.CAPTURE_STAGE_1 === '1')
    await page.screenshot({
      path: `reports/screenshots/${testInfo.project.name}.png`,
      fullPage: true,
    });
  await page.getByRole('link', { name: 'Lihat skenario layanan' }).click();
  await expect(
    page.getByText('30 terdampak · 26 terkirim · 4 tidak dikirim').first(),
  ).toBeVisible();
  if (process.env.MORA_HOSTED_EVIDENCE) {
    await page.goto('/#/demo');
    await page.reload();
    await expect(
      page.getByLabel('Masukkan nomor pelanggan demo'),
    ).toBeVisible();
    await page.screenshot({
      path:
        process.env.MORA_HOSTED_EVIDENCE +
        '/judge-' +
        testInfo.project.name +
        '.png',
    });
  }
  await page.goto('/#/demo/s1');
  await page.getByRole('link', { name: 'S2', exact: true }).click();
  await expect(
    page.getByText('3 layanan melapor · 1 kandidat · 0 gangguan terkonfirmasi'),
  ).toBeVisible();
  await page.getByRole('link', { name: 'S3', exact: true }).click();
  await expect(page.getByText('Verifikasi dalam 24 jam 83,3%')).toBeVisible();
  expect(errors).toEqual([]);
  expect(external).toEqual([]);
});

test('observed deep link reloads with real source data and accessible table', async ({
  page,
}, testInfo) => {
  await page.goto('/#/observed');
  await page.reload();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(
    'Observasi jaringan publik historis',
  );
  await expect(page.getByRole('table').getByRole('row')).toHaveCount(17);
  if (
    process.env.CAPTURE_STAGE_1 === '1' &&
    testInfo.project.name === 'chromium-desktop'
  ) {
    await page.screenshot({
      path: 'reports/screenshots/observed-desktop.png',
      fullPage: true,
    });
  }

  await page
    .getByRole('combobox', { name: 'Metrik pengukuran' })
    .selectOption('packet_loss');
  await expect(
    page.getByRole('img', { name: /Kehilangan paket per 15 menit/ }),
  ).toBeVisible();
  await expect(
    page.getByRole('link', { name: 'Ultra', exact: true }),
  ).toBeVisible();
  await expect(page.getByText('Simulasi alur layanan')).toHaveCount(0);
  expect(
    (
      await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21aa'])
        .analyze()
    ).violations,
  ).toEqual([]);
});

test('unknown hash has accessible recovery and keyboard focus', async ({
  page,
}) => {
  await page.goto('/#/unknown');
  await page.keyboard.press('Tab');
  await expect(
    page.getByRole('link', { name: 'Lewati ke konten' }),
  ).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('main')).toBeFocused();
  await page.getByRole('link', { name: 'Kembali ke beranda' }).focus();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('main')).toBeFocused();
  await expect(page.getByRole('heading', { level: 1 })).toContainText(
    'pemulihan',
  );
});
