import { AxeBuilder } from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import type { Page } from '@playwright/test';
import manifest from '../../src/data/scenario-manifest.v1.json' with { type: 'json' };
import { readFile } from 'node:fs/promises';

async function useCheckpoint(page: Page, scenario: string, label: string) {
  await page.goto(`/#/demo/${scenario}`);
  await page
    .getByRole('listitem')
    .filter({ hasText: label })
    .getByRole('link')
    .click();
}

test('timed S1 shows audited median, p90 and coverage and exports identical values', async ({
  page,
}) => {
  await useCheckpoint(page, 's1', 'Pembaruan pertama berwaktu');
  await page.goto('/#/business');
  const median = page
    .locator('dl > div')
    .filter({
      has: page.getByText('Waktu pembaruan berguna pertama', { exact: true }),
    })
    .first();
  await expect(median).toContainText('2');
  const p90 = page.locator('dl > div').filter({
    has: page.getByText('P90 pembaruan berguna pertama', { exact: true }),
  });
  await expect(p90).toContainText('4');
  await median.getByText('Metode dan bukti').click();
  await expect(median.getByText(/Bukti terkait \(26\)/)).toBeVisible();
  const pending = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Unduh dampak JSON' }).click();
  const downloaded = await pending;
  const evidence = JSON.parse(
    await readFile((await downloaded.path())!, 'utf8'),
  );
  expect(
    evidence.rows.find((row: { id: string }) => row.id === 'firstUpdate'),
  ).toMatchObject({
    value: 2,
    denominator: 26,
    scenarioId: 'S1',
    sourceKind: 'SYNTHETIC_SIMULATION',
  });
  expect(
    evidence.rows.find((row: { id: string }) => row.id === 'firstUpdateP90')
      ?.value,
  ).toBe(4);
  expect(
    evidence.rows.find(
      (row: { id: string }) => row.id === 'firstUpdateCoverage',
    )?.value,
  ).toBe(26 / 30);
  expect(
    evidence.rows.find(
      (row: { id: string }) => row.id === 'firstUpdateEligibleCoverage',
    )?.value,
  ).toBe(1);
  expect(
    evidence.rows.find((row: { id: string }) => row.id === 'firstUpdateWithout')
      ?.value,
  ).toBe(4);
  const receiptTimes = evidence.events
    .filter(
      (event: {
        type: string;
        entity?: { state?: string; usefulStatus?: boolean };
      }) =>
        event.type === 'notification' &&
        event.entity?.state === 'delivered' &&
        event.entity.usefulStatus,
    )
    .map((event: { entity: { at: string } }) => Date.parse(event.entity.at));
  const confirmed = evidence.events.find(
    (event: { type: string; entity?: { status?: string } }) =>
      event.type === 'incident' && event.entity?.status === 'confirmed',
  );
  expect(
    receiptTimes.map(
      (at: number) => (at - Date.parse(confirmed.entity.confirmedAt)) / 60_000,
    ),
  ).toEqual([
    ...Array<number>(7).fill(1),
    ...Array<number>(7).fill(2),
    ...Array<number>(6).fill(3),
    ...Array<number>(6).fill(4),
  ]);
  const csvPending = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Unduh dampak CSV' }).click();
  const csv = await readFile((await (await csvPending).path())!, 'utf8');
  expect(csv).toContain('"firstUpdate","1","Waktu pembaruan berguna pertama"');
  expect(csv).toContain('"firstUpdateP90","1","P90 pembaruan berguna pertama"');
  expect(csv).toContain('"SYNTHETIC_SIMULATION"');
});

test('core routes fit the viewport and preserve keyboard and reduced-motion behavior', async ({
  page,
}, info) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const failures: string[] = [];
  const foreign: string[] = [];
  page.on('pageerror', (error) => failures.push(error.message));
  page.on('console', (message) => {
    if (message.type() === 'error') failures.push(message.text());
  });
  page.on('response', (response) => {
    if (response.status() >= 400)
      failures.push(`${response.status()} ${response.url()}`);
  });
  page.on('request', (request) => {
    if (
      !request
        .url()
        .startsWith(info.project.use.baseURL ?? 'http://127.0.0.1:4173')
    )
      foreign.push(request.url());
  });
  await page.goto('/');
  await page.keyboard.press('Tab');
  await expect(
    page.getByRole('link', { name: 'Lewati ke konten' }),
  ).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('main')).toBeFocused();
  await useCheckpoint(page, 's3', 'Jadwal kedatangan disetujui');
  await page.getByLabel('Profil layanan demo').selectOption('A26');
  await page.getByRole('button', { name: 'Verifikasi layanan demo' }).click();
  const routes = {
    '/': 'Dari gangguan area hingga pemulihan tiap layanan',
    '/demo/s1': manifest.scenarios.S1,
    '/demo/s2': manifest.scenarios.S2,
    '/demo/s3': manifest.scenarios.S3,
    '/customer': 'Layanan internet Anda',
    '/customer/chat': 'Percakapan layanan',
    '/customer/case/EP-A26-INC-42': 'Detail kasus',
    '/ops': 'Operasi jaringan',
    '/ops/incidents/INC-42': 'Detail gangguan',
    '/ops/handoffs': 'Meja bantuan',
    '/technician': 'Pemeriksaan teknisi',
    '/technician/work-order/WO-1': 'Detail pemeriksaan teknisi',
    '/business': 'Dampak layanan',
    '/business/economics': 'Ekonomi pilot layanan',
    '/observed': 'Observasi jaringan publik historis',
    '/audit': 'Audit dan sumber data',
  };
  for (const [route, title] of Object.entries(routes)) {
    await page.goto(`/#${route}`);
    await expect(
      page.getByRole('heading', { level: 1, name: title, exact: true }),
    ).toBeVisible();
    if (
      process.env.CAPTURE_STAGE_5 === '1' &&
      route === '/' &&
      info.project.name === 'chromium-mobile'
    )
      await page.screenshot({
        path: 'reports/screenshots/10_mobile_demo_landing.png',
        fullPage: true,
      });
    if (
      process.env.CAPTURE_STAGE_5 === '1' &&
      route === '/' &&
      info.project.name === 'chromium-desktop'
    )
      await page.screenshot({
        path: 'reports/screenshots/01_judge_home_desktop.png',
        fullPage: true,
      });
    if (
      process.env.CAPTURE_STAGE_5 === '1' &&
      route === '/ops/handoffs' &&
      info.project.name === 'chromium-desktop'
    )
      await page.screenshot({
        path: 'reports/screenshots/09_handoff_and_audit.png',
        fullPage: true,
      });
    if (
      process.env.CAPTURE_STAGE_5 === '1' &&
      route === '/observed' &&
      info.project.name === 'chromium-tablet'
    )
      await page.screenshot({
        path: 'reports/screenshots/stage5-tablet-observed.png',
        fullPage: true,
      });
    const size = await page.evaluate(() => ({
      scroll: document.documentElement.scrollWidth,
      width: window.innerWidth,
    }));
    expect(
      size.scroll,
      `horizontal overflow on ${route} at ${size.width}px`,
    ).toBeLessThanOrEqual(size.width);
    const result = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21aa'])
      .analyze();
    expect(
      result.violations.map((issue) => ({
        id: issue.id,
        targets: issue.nodes.map((node) => node.target),
      })),
      route,
    ).toEqual([]);
  }
  await page.goto('/#/business/economics?model=v1');
  await page.getByRole('link', { name: 'Kembali ke dampak layanan' }).click();
  await expect(
    page.getByRole('heading', { name: 'Dampak layanan' }),
  ).toBeVisible();
  await page.goBack();
  await expect(
    page.getByRole('heading', { name: 'Ekonomi pilot layanan' }),
  ).toBeVisible();
  expect(failures).toEqual([]);
  expect(foreign).toEqual([]);
});

test('stress economics recomputes costs and zero volume reports unavailable unit metrics', async ({
  page,
}) => {
  await page.goto('/#/business/economics?model=v1');
  await page.getByRole('button', { name: 'Skenario tekanan biaya' }).click();
  await expect(page.locator('.metric-number')).toHaveText(/-Rp\s*5\.110\.000/);
  await page.getByLabel('Layanan yang dicakup').fill('0');
  const row = page
    .locator('dl > div')
    .filter({ hasText: 'Kontribusi per episode' });
  await expect(row).toContainText('N/A');
  await expect(page.locator('.metric-number')).toHaveText(/-Rp\s*3\.000\.000/);
});
