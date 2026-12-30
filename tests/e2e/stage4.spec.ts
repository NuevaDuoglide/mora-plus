import { AxeBuilder } from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { readFile } from 'node:fs/promises';

test('business dashboard reconciles recovery and exports the matching filtered run', async ({
  page,
}, info) => {
  await page.goto('/#/demo/s3');
  await page
    .getByRole('listitem')
    .filter({ hasText: 'Jendela verifikasi 24 jam selesai' })
    .getByRole('link')
    .click();
  await page.goto('/#/business');
  await expect(
    page.locator('.metric-number').filter({ hasText: '83,3%' }),
  ).toBeVisible();
  await expect(
    page.getByRole('row', { name: /Masih terganggu.*3.*10/ }),
  ).toBeVisible();
  if (
    process.env.CAPTURE_STAGE_4 === '1' &&
    info.project.name === 'chromium-desktop'
  )
    await page.screenshot({
      path: 'reports/screenshots/07_verified_recovery_dashboard_desktop.png',
      fullPage: true,
    });
  expect(
    (
      await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21aa'])
        .analyze()
    ).violations,
  ).toEqual([]);
  await page.getByLabel('Simpul').selectOption('PON-B');
  await expect(page.getByText('83,3%', { exact: true })).toHaveCount(0);
  const pending = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Unduh dampak JSON' }).click();
  const download = await pending;
  const evidence = JSON.parse(await readFile((await download.path())!, 'utf8'));
  expect(evidence.events).toHaveLength(0);
  expect(
    evidence.rows.find((row: { id: string }) => row.id === 'affected'),
  ).toMatchObject({
    numerator: 0,
    denominator: 35,
    cohort: 'PON-B',
    scenarioId: 'S3',
  });
});

test('economics responds to scenario presets and rejects invalid assumptions', async ({
  page,
}, info) => {
  await page.goto('/#/business/economics?model=v1');
  await expect(page.locator('.metric-number')).toHaveText(/-Rp\s*914\.000/);
  if (
    process.env.CAPTURE_STAGE_4 === '1' &&
    info.project.name === 'chromium-desktop'
  )
    await page.screenshot({
      path: 'reports/screenshots/08_business_economics_desktop.png',
      fullPage: true,
    });
  await page
    .getByRole('button', { name: 'Skala dengan lebih sedikit balasan AI' })
    .click();
  await expect(page.locator('.metric-number')).toHaveText(/Rp\s*2\.315\.000/);
  await page.getByLabel('Layanan yang dicakup').fill('-2');
  await expect(page.getByRole('status')).toContainText('rentang');
  await page.getByRole('button', { name: 'Reset asumsi' }).click();
  await expect(page.locator('.metric-number')).toHaveText(/-Rp\s*914\.000/);
});

test('public observability filters the real buckets and leaves IODA link-only', async ({
  page,
}, info) => {
  await page.goto('/#/observed');
  await expect(page.getByRole('table').getByRole('row')).toHaveCount(17);
  if (
    process.env.CAPTURE_STAGE_4 === '1' &&
    info.project.name === 'chromium-desktop'
  )
    await page.screenshot({
      path: 'reports/screenshots/11_observed_network_context.png',
      fullPage: true,
    });
  await page.getByLabel('Mulai jendela').selectOption({ index: 8 });
  await expect(page.getByRole('table').getByRole('row')).toHaveCount(3);
  await page.reload();
  await expect(page.getByRole('table').getByRole('row')).toHaveCount(3);
  await page.getByLabel('Akhir jendela').selectOption({ index: 1 });
  await expect(page.getByRole('status')).toContainText('Tidak ada bucket');
  await page.getByLabel('Sumber observasi').selectOption('ioda');
  await expect(page.getByText(/288 nilai divalidasi/)).toBeVisible();
  await expect(page.getByRole('table')).toHaveCount(0);
  await expect(
    page.getByRole('link', { name: 'Buka IODA Indonesia' }),
  ).toBeVisible();
});

test('audit filters and exports a safe summary from one run', async ({
  page,
}, info) => {
  await page.goto('/#/audit');
  await expect(page.getByText(/nilai checkpoint kanonis sesuai/)).toBeVisible();
  if (
    process.env.CAPTURE_STAGE_4 === '1' &&
    info.project.name === 'chromium-desktop'
  )
    await page.screenshot({
      path: 'reports/screenshots/12_data_provenance.png',
      fullPage: true,
    });
  await page.getByLabel('Jenis kejadian').selectOption('notification');
  await page.getByLabel('Cari kejadian').fill('A27');
  await expect(page.getByRole('table').first().getByRole('row')).toHaveCount(2);
  await page.getByRole('button', { name: /Detail kejadian/ }).click();
  await expect(
    page.getByRole('complementary', { name: 'Detail jejak audit' }),
  ).toContainText('suppressed');
  const pending = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Unduh audit JSON' }).click();
  const download = await pending;
  const rows = JSON.parse(await readFile((await download.path())!, 'utf8'));
  expect(rows).toHaveLength(1);
  expect(rows[0]).toMatchObject({
    sourceKind: 'SYNTHETIC_SIMULATION',
    scenarioId: 'S1',
    reference: 'EP-A27-INC-42',
  });
});

test('NOC and technician dashboards share the simulation context', async ({
  page,
}) => {
  await page.goto('/#/demo/s3');
  await page
    .getByRole('listitem')
    .filter({ hasText: 'Jadwal kedatangan disetujui' })
    .getByRole('link')
    .click();
  await page.goto('/#/ops');
  await expect(
    page.getByRole('heading', { name: 'Linimasa operasi terakhir' }),
  ).toBeVisible();
  await page.goto('/#/technician');
  await expect(page.getByLabel('Ringkasan perintah kerja')).toContainText(
    'Ditugaskan atau tiba',
  );
  await expect(page.getByRole('link', { name: /WO-1/ })).toBeVisible();
  await page.getByLabel('Status penugasan').selectOption('checked');
  await expect(page.getByRole('link', { name: /WO-1/ })).toHaveCount(0);
});
