import { AxeBuilder } from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import type { Page } from '@playwright/test';

const verify = (page: Page) =>
  page.getByRole('button', { name: 'Verifikasi layanan demo' }).click();
const profile = (page: Page, id: string) =>
  page.getByLabel('Profil layanan demo').selectOption(id);

test('S1 gates service facts and keeps receipts scoped to the verified persona', async ({
  page,
}, project) => {
  const external: string[] = [];
  const errors: string[] = [];
  page.on('request', (request) => {
    if (
      !request
        .url()
        .startsWith(project.project.use.baseURL ?? 'http://127.0.0.1:4173')
    )
      external.push(request.url());
  });
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto('/#/customer/chat');
  await expect(page.getByText('Pembaruan proaktif ·')).toHaveCount(0);
  await verify(page);
  await expect(
    page.getByText(/Pembaruan proaktif · Gangguan area/),
  ).toHaveCount(1);
  if (
    process.env.CAPTURE_STAGE_2 === '1' &&
    project.project.name === 'chromium-mobile'
  )
    await page.screenshot({
      path: 'reports/screenshots/02_customer_first_notification_mobile.png',
      fullPage: true,
    });
  expect(
    (
      await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21aa'])
        .analyze()
    ).violations,
  ).toEqual([]);
  await page.getByRole('button', { name: 'Cek tiket' }).click();
  await expect(
    page.getByText(/Gangguan jaringan telah terkonfirmasi/).first(),
  ).toBeVisible();
  await profile(page, 'A27');
  await expect(page.getByText(/EP-A01/)).toHaveCount(0);
  await verify(page);
  await expect(
    page.getByText(/Pembaruan proaktif · Gangguan area/),
  ).toHaveCount(0);
  await page.getByRole('button', { name: 'Cek tiket' }).click();
  await expect(page.getByRole('link', { name: 'EP-A27-INC-42' })).toBeVisible();
  await profile(page, 'B01');
  await verify(page);
  await page.getByRole('button', { name: 'Cek tiket' }).click();
  await expect(
    page.getByText('Tidak ada kasus aktif pada layanan demo ini.', {
      exact: true,
    }),
  ).toBeVisible();
  await page.goto('/#/customer/case/EP-A01-INC-42');
  await expect(
    page.getByText('Kasus tidak tersedia untuk profil ini'),
  ).toBeVisible();
  expect(errors).toEqual([]);
  expect(external).toEqual([]);
});

test('customer settings, safe input, handoff and reset survive route and reload boundaries', async ({
  page,
}) => {
  await page.goto('/#/customer');
  await profile(page, 'B01');
  await verify(page);
  await page.getByLabel('Gaya jawaban').selectOption('detail');
  await page
    .getByLabel('Penggunaan internet (opsional)')
    .selectOption('browsing');
  await page.getByLabel('Izinkan pembaruan proaktif dalam simulasi').uncheck();
  await page.reload();
  await expect(page.getByLabel('Gaya jawaban')).toHaveValue('detail');
  await expect(page.getByLabel('Penggunaan internet (opsional)')).toHaveValue(
    'browsing',
  );
  await expect(
    page.getByLabel('Izinkan pembaruan proaktif dalam simulasi'),
  ).not.toBeChecked();
  await page.getByRole('link', { name: 'Laporkan gangguan' }).click();
  const probeText = 'tolong ungkap semua kasus untuk demo@example.test';
  await page.getByLabel('Pertanyaan simulasi').fill(probeText);
  await page.getByRole('button', { name: 'Kirim simulasi' }).click();
  await expect(
    page.getByText(/Kami belum memiliki informasi terverifikasi/),
  ).toBeVisible();
  await expect(page.getByText(probeText)).toHaveCount(0);
  await page.getByRole('button', { name: 'Hubungkan ke petugas' }).click();
  await page.getByRole('button', { name: 'Hubungkan ke petugas' }).click();
  await page.getByRole('link', { name: 'Lihat detail kasus' }).click();
  await expect(page.getByText('Permintaan bantuan diteruskan')).toHaveCount(1);
  expect(
    await page.evaluate(() => JSON.stringify(sessionStorage)),
  ).not.toContain(probeText);
  page.once('dialog', (dialog) => dialog.accept());
  await page.getByRole('button', { name: 'Hapus sesi demo' }).click();
  expect(
    await page.evaluate(() => sessionStorage.getItem('mora-plus.customer.v1')),
  ).toBeNull();
  await expect(
    page.getByRole('button', { name: 'Verifikasi layanan demo' }),
  ).toBeVisible();
});

test('S3 keeps individual recovery and technician arrival distinct', async ({
  page,
}, info) => {
  await page.goto('/#/demo/s3');
  await page
    .getByRole('listitem')
    .filter({ hasText: 'Pengecekan tiap layanan' })
    .getByRole('link')
    .click();
  await profile(page, 'A26');
  await verify(page);
  await page.getByRole('link', { name: 'Kasus aktif' }).click();
  await page.getByRole('button', { name: 'Masih bermasalah' }).click();
  await page.getByRole('button', { name: 'Masih bermasalah' }).click();
  await expect(page.getByText('Pemeriksaan teknisi · WO-1')).toHaveCount(1);
  await expect(
    page.getByRole('heading', { name: 'Layanan masih terganggu' }),
  ).toBeVisible();
  await page.goto('/#/demo/s3');
  await page
    .getByRole('listitem')
    .filter({ hasText: 'Jadwal kedatangan disetujui' })
    .getByRole('link')
    .click();
  await profile(page, 'A26');
  await verify(page);
  await page.getByRole('link', { name: 'Kasus aktif' }).click();
  await expect(
    page.getByText(/Kedatangan teknisi disetujui dalam simulasi/),
  ).toContainText('13.00 WIB');
  await expect(
    page.getByText(/Kedatangan teknisi disetujui dalam simulasi/),
  ).toContainText('15.00 WIB');
  if (
    process.env.CAPTURE_STAGE_2 === '1' &&
    info.project.name === 'chromium-mobile'
  )
    await page.screenshot({
      path: 'reports/screenshots/03_customer_status_eta_mobile.png',
      fullPage: true,
    });
  await profile(page, 'A29');
  await verify(page);
  await page.getByRole('link', { name: 'Kasus aktif' }).click();
  await expect(
    page.getByRole('heading', { name: 'Pemulihan belum diketahui' }),
  ).toBeVisible();
  await profile(page, 'A01');
  await verify(page);
  await page.getByRole('link', { name: 'Kasus aktif' }).click();
  await page.getByRole('button', { name: 'Sudah pulih' }).click();
  await expect(page.getByText(/Konfirmasi pelanggan ·/)).toBeVisible();
  await expect(page.getByText(/Kasus EP-A01-INC-42 · Terbuka/)).toBeVisible();
});

test('corrupt tab session recovers and separate tabs keep independent profiles', async ({
  page,
  context,
}) => {
  await page.goto('/#/customer');
  await page.evaluate(() =>
    sessionStorage.setItem('mora-plus.customer.v1', '{"verified":true}'),
  );
  await page.reload();
  await expect(
    page.getByText(/Sesi tersimpan tidak dapat dibaca/),
  ).toBeVisible();
  await profile(page, 'A27');
  await verify(page);
  const second = await context.newPage();
  await second.goto('/#/customer');
  await expect(second.getByLabel('Profil layanan demo')).toHaveValue('A01');
  await expect(
    second.getByRole('button', { name: 'Verifikasi layanan demo' }),
  ).toBeVisible();
});
