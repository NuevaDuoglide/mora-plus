import { AxeBuilder } from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import type { Page } from '@playwright/test';

const chat = (page: Page) =>
  page.getByRole('log', { name: 'Riwayat percakapan' });
const signIn = (page: Page, id: string) =>
  page.getByRole('button', { name: new RegExp(`^${id}`) }).click();
const controller = (page: Page) =>
  page.getByRole('combobox', { name: 'Pilih skenario' });
async function openController(page: Page) {
  const open = page.getByRole('button', { name: 'Skenario juri', exact: true });
  if (await open.isVisible()) await open.click();
}
async function closeController(page: Page) {
  const modal = page.getByRole('dialog', { name: 'Kontrol skenario juri' });
  if (await modal.isVisible())
    await modal.getByRole('button', { name: 'Tutup', exact: true }).click();
}
async function trigger(page: Page, id: string) {
  await openController(page);
  await controller(page).selectOption(id);
  await page
    .getByRole('button', { name: `Jalankan ${id}`, exact: true })
    .click();
  await closeController(page);
}
async function send(page: Page, message: string) {
  const input = page.getByRole('textbox', { name: 'Tulis pesan demo' });
  await input.fill(message);
  await input.press('Enter');
}
async function capture(page: Page, name: string, enabled: boolean) {
  if (process.env.CAPTURE_STAGE_8 === '1' && enabled)
    await page.screenshot({ path: `reports/screenshots/stage8/${name}.png` });
}
const axe = async (page: Page) =>
  (
    await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21aa'])
      .analyze()
  ).violations;

test('identity, notice policy, account isolation, and reload run on the production bundle', async ({
  page,
}, info) => {
  const desktop = info.project.name === 'chromium-desktop';
  const errors: string[] = [];
  const origin = new URL(info.project.use.baseURL!).origin;
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('request', (request) => {
    if (new URL(request.url()).origin !== origin) errors.push(request.url());
  });
  await page.goto('/#/demo');
  await expect(
    page.getByRole('heading', { name: 'Asisten Mora+' }),
  ).toBeVisible();
  await capture(page, '01_simulator_desktop', desktop);
  await page
    .getByRole('textbox', { name: 'Masukkan nomor pelanggan demo' })
    .fill('999999');
  await page.getByRole('button', { name: 'Mulai chat' }).click();
  await expect(page.getByRole('alert')).toHaveText('Nomor demo tidak dikenal.');
  await expect(chat(page)).toHaveCount(0);
  await page
    .getByRole('textbox', { name: 'Masukkan nomor pelanggan demo' })
    .fill('000001');
  await page
    .getByRole('textbox', { name: 'Masukkan nomor pelanggan demo' })
    .press('Enter');
  await expect(chat(page)).toContainText('••••01');
  await trigger(page, 'N01');
  await expect(
    chat(page).getByText('Gangguan area terkonfirmasi', { exact: true }),
  ).toHaveCount(1);
  await capture(
    page,
    desktop ? '03_core_outage' : '02_simulator_mobile',
    desktop || info.project.name === 'chromium-mobile',
  );
  await openController(page);
  await page.getByRole('button', { name: 'Ulangi perintah terakhir' }).click();
  await closeController(page);
  await expect(
    chat(page).getByText('Gangguan area terkonfirmasi', { exact: true }),
  ).toHaveCount(1);
  await send(page, 'Apakah ada gangguan di daerah saya?');
  await expect(
    chat(page).getByText(/jaringan inti yang meneruskan/),
  ).toHaveCount(2);
  await send(page, 'Cek tagihan saya');
  await expect(
    chat(page).getByText('INV-DEC-A01', { exact: true }),
  ).toBeVisible();
  await page.reload();
  await expect(
    chat(page).getByText('INV-DEC-A01', { exact: true }),
  ).toBeVisible();
  await page.getByRole('button', { name: 'Ganti akun' }).click();
  await expect(
    page.getByRole('textbox', { name: 'Masukkan nomor pelanggan demo' }),
  ).toBeFocused();
  await signIn(page, '000027');
  await expect(chat(page)).not.toContainText('INV-DEC-A01');
  await expect(chat(page)).not.toContainText('Gangguan area terkonfirmasi');
  await send(page, 'Apakah ada gangguan di daerah saya?');
  await expect(chat(page)).toContainText('jaringan inti yang meneruskan');
  await page.getByRole('button', { name: 'Ganti akun' }).click();
  await signIn(page, '000101');
  await expect(chat(page)).not.toContainText('EP-A01');
  await expect(chat(page)).not.toContainText('jaringan inti yang meneruskan');
  expect(await axe(page)).toEqual([]);
  expect(errors).toEqual([]);
  await openController(page);
  page.once('dialog', (dialog) => dialog.accept());
  await page.getByRole('button', { name: 'Reset sesi demo' }).click();
  await closeController(page);
  await expect(
    page.getByRole('textbox', { name: 'Masukkan nomor pelanggan demo' }),
  ).toBeVisible();
  await signIn(page, '000001');
  await expect(chat(page)).not.toContainText('INV-DEC-A01');
});

test('three distinct customer reports require a NOC decision', async ({
  page,
}, info) => {
  await page.goto('/#/demo');
  await signIn(page, '000001');
  await send(page, 'Internet saya mati.');
  await expect(chat(page)).toContainText('Laporan diterima');
  await capture(
    page,
    '04_customer_report',
    info.project.name === 'chromium-desktop',
  );
  await trigger(page, 'C04');
  await expect(chat(page)).not.toContainText('Gangguan area terkonfirmasi');
  await send(page, 'Apakah ada gangguan di daerah saya?');
  await expect(chat(page)).toContainText('belum ada konfirmasi gangguan area');
  await openController(page);
  await page.getByRole('button', { name: 'Setujui kandidat (NOC)' }).click();
  await closeController(page);
  await expect(
    chat(page).getByText('Gangguan area terkonfirmasi', { exact: true }),
  ).toBeVisible();
  await page.goto('/#/ops/incidents/INC-CAND-A');
  await expect(
    page.getByText(/Konfirmasi NOC.*Penyebab sedang diperiksa/),
  ).toBeVisible();
  await page.goto('/#/audit');
  await page.getByLabel('Jenis kejadian').selectOption('report');
  await expect(
    page.getByRole('table', { name: undefined }).first().getByRole('row'),
  ).toHaveCount(4);
});

test('residual case progresses through verified recovery, payment and upgrade', async ({
  page,
}, info) => {
  const desktop = info.project.name === 'chromium-desktop';
  await page.goto('/#/demo');
  await signIn(page, '000026');
  await trigger(page, 'N01');
  await trigger(page, 'B04');
  await expect(chat(page)).not.toContainText('Rekomendasi paket fiktif');
  await trigger(page, 'R03');
  await trigger(page, 'R04');
  await send(page, 'Saya masih belum bisa internetan.');
  await expect(chat(page)).toContainText('Diteruskan ke petugas simulasi');
  await send(page, 'Sudah pulih');
  await expect(chat(page)).toContainText('kasus tetap terbuka');
  await trigger(page, 'R01');
  await trigger(page, 'R02');
  await send(page, 'Kapan teknisi datang?');
  await expect(chat(page)).toContainText('Jadwal kedatangan diperbarui');
  await expect(chat(page)).toContainText('Estimasi pemulihan belum tersedia');
  await capture(page, '05_technician_updates', desktop);
  await trigger(page, 'R05');
  await expect(chat(page)).toContainText('Pemeriksaan jaringan memverifikasi');
  await send(page, 'Sudah pulih');
  await expect(chat(page)).toContainText('Kasus Anda telah ditutup');
  await capture(page, '06_verified_recovery', desktop);
  await trigger(page, 'B01');
  await expect(chat(page)).toContainText('Tagihan segera jatuh tempo');
  await capture(page, '07_billing_reminder', desktop);
  await chat(page)
    .getByRole('button', { name: 'Lihat tagihan', exact: true })
    .click();
  await chat(page)
    .getByRole('button', { name: 'Simulasikan pembayaran', exact: true })
    .click();
  await expect(
    chat(page).getByRole('button', { name: 'Konfirmasi pembayaran simulasi' }),
  ).toBeVisible();
  await expect(chat(page)).not.toContainText('Pembayaran simulasi berhasil');
  await chat(page)
    .getByRole('button', { name: 'Konfirmasi pembayaran simulasi' })
    .click();
  await expect(chat(page)).toContainText('Pembayaran simulasi berhasil');
  await trigger(page, 'B01');
  await expect(chat(page).getByText('Tagihan segera jatuh tempo')).toHaveCount(
    1,
  );
  const evidenceButton = page.getByRole('button', {
    name: 'Perjalanan & bukti',
  });
  const compact = await evidenceButton.isVisible();
  if (compact) await evidenceButton.click();
  await page.getByLabel('Ubah penggunaan demo').selectOption('WFH');
  if (compact)
    await page
      .getByRole('dialog')
      .getByRole('button', { name: 'Tutup' })
      .click();
  await send(page, 'Saya ingin upgrade paket.');
  await expect(chat(page)).toContainText('Rekomendasi paket fiktif');
  await capture(page, '08_package_upgrade', desktop);
  await chat(page).getByRole('button', { name: 'Terima penawaran' }).click();
  await expect(chat(page)).not.toContainText('Paket demo berhasil diaktifkan');
  await chat(page)
    .getByRole('button', { name: 'Konfirmasi aktivasi simulasi' })
    .click();
  await expect(chat(page)).toContainText('Paket demo berhasil diaktifkan');
  await page.goto('/#/business');
  const outcomes = page.getByRole('region', {
    name: 'Hasil komersial simulasi',
  });
  await expect(outcomes.getByText('Tagihan dibayar').locator('..')).toHaveText(
    'Tagihan dibayar1',
  );
  await expect(
    outcomes.getByText('Upgrade diaktifkan').locator('..'),
  ).toHaveText('Upgrade diaktifkan1');
  if (desktop && process.env.CAPTURE_STAGE_8 === '1')
    await outcomes.scrollIntoViewIfNeeded();
  await capture(page, '09_business_impact', desktop);
  await page.goto('/#/audit');
  await page.getByLabel('Cari kejadian').fill('upgrade: accepted');
  await expect(
    page.getByRole('row').filter({ hasText: 'upgrade: accepted' }),
  ).toHaveCount(1);
  await page.goto('/#/business/economics');
  await expect(
    page.getByRole('cell', { name: 'Rp11.361.125', exact: true }),
  ).toBeVisible();
  await expect(
    page.getByRole('link', { name: 'Model historis v1' }),
  ).toBeVisible();
});

test('320px keyboard navigation, drawer focus, and composer within the viewport', async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 720 });
  await page.goto('/#/demo');
  await page.keyboard.press('Tab');
  await expect(
    page.getByRole('link', { name: 'Lewati ke konten' }),
  ).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('main')).toBeFocused();
  const scenario = page.getByRole('button', {
    name: 'Skenario juri',
    exact: true,
  });
  await scenario.focus();
  await page.keyboard.press('Enter');
  await expect(
    page.getByRole('dialog', { name: 'Kontrol skenario juri' }),
  ).toBeVisible();
  await expect(
    page.getByRole('button', { name: 'Tutup', exact: true }),
  ).toBeFocused();
  expect(await axe(page)).toEqual([]);
  await page.keyboard.press('Escape');
  await expect(scenario).toBeFocused();
  await signIn(page, '000002');
  await expect(
    page.getByRole('textbox', { name: 'Tulis pesan demo' }),
  ).toBeFocused();
  await page.setViewportSize({ width: 320, height: 460 });
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(
    320,
  );
  expect(
    (await page.getByRole('button', { name: 'Kirim pesan' }).boundingBox())!.y,
  ).toBeLessThan(416);
  const journey = page.getByRole('button', { name: 'Perjalanan & bukti' });
  await journey.focus();
  await page.keyboard.press('Enter');
  await page.getByRole('button', { name: 'Hentikan promosi demo' }).click();
  await expect(
    page.getByRole('button', { name: 'Promosi tidak aktif' }),
  ).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(journey).toBeFocused();
  await send(page, 'Saya ingin upgrade paket');
  await expect(chat(page)).toContainText(
    'Izin promosi untuk akun demo ini tidak aktif',
  );
  expect(await axe(page)).toEqual([]);
});
