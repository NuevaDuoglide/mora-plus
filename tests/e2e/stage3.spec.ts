import { AxeBuilder } from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import type { Page } from '@playwright/test';

async function verify(page: Page, id = 'A01') {
  if (id !== 'A01')
    await page.getByLabel('Profil layanan demo').selectOption(id);
  await page.getByRole('button', { name: 'Verifikasi layanan demo' }).click();
}

test('agent grounds free-text status and escalation in the shared operator run', async ({
  page,
}, info) => {
  const errors: string[] = [];
  const external: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('request', (request) => {
    if (
      !request
        .url()
        .startsWith(info.project.use.baseURL ?? 'http://127.0.0.1:4173')
    )
      external.push(request.url());
  });
  await page.goto('/#/ops');
  await page.getByRole('button', { name: /Mulai S1/ }).click();
  await page.getByRole('button', { name: 'Konfirmasi gangguan PON-A' }).click();
  await page.getByRole('link', { name: 'INC-42', exact: true }).click();
  await page.getByRole('button', { name: 'Proses pemberitahuan awal' }).click();
  await expect(
    page.getByText(/30 episode terdampak.*26 terkirim.*4 ditahan/),
  ).toBeVisible();
  await page.getByRole('button', { name: 'Uji blokir tujuan berbeda' }).click();
  await expect(page.getByRole('status')).toContainText('tujuan berbeda');
  await page.goto('/#/customer/chat');
  await verify(page);
  await page
    .getByLabel('Pertanyaan simulasi')
    .fill('Mendesak, bagaimana status tiket saya?');
  await page.getByRole('button', { name: 'Kirim simulasi' }).click();
  await expect(
    page.getByText(/Kami memahami situasi ini mendesak.*Gangguan jaringan/),
  ).toBeVisible();
  await page
    .getByLabel('Pertanyaan simulasi')
    .fill('saya ingin bicara dengan petugas');
  await page.getByRole('button', { name: 'Kirim simulasi' }).click();
  await expect(
    page.getByText(
      'Permintaan diteruskan ke petugas simulasi dengan riwayat kasus.',
    ),
  ).toBeVisible();
  await page.goto('/#/ops/handoffs');
  await page.getByRole('button', { name: 'Ambil kasus' }).click();
  await page.getByRole('button', { name: 'Kirim pembaruan simulasi' }).click();
  await page.getByRole('button', { name: 'Lanjutkan pemeriksaan' }).click();
  await expect(page.getByText(/Pembaruan terkirim/)).toBeVisible();
  await page.goto('/#/customer/chat');
  await expect(page.getByText(/Pembaruan petugas ·/)).toHaveCount(1);
  expect(errors).toEqual([]);
  expect(external).toEqual([]);
});

test('S2 candidate remains unconfirmed until explicit review', async ({
  page,
}, info) => {
  await page.goto('/#/ops');
  await page.getByRole('button', { name: /Mulai S2/ }).click();
  if (
    process.env.CAPTURE_STAGE_3 === '1' &&
    info.project.name === 'chromium-desktop'
  )
    await page.screenshot({
      path: 'reports/screenshots/04_noc_incident_intelligence_desktop.png',
      fullPage: true,
    });
  await page.getByRole('link', { name: 'INC-CAND-A', exact: true }).click();
  await expect(
    page.getByRole('heading', { name: 'Menunggu review NOC' }),
  ).toBeVisible();
  await expect(page.getByText(/0 episode terdampak/)).toBeVisible();
  await expect(page.getByText(/A01, A02, A03/)).toBeVisible();
  expect(
    (
      await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21aa'])
        .analyze()
    ).violations,
  ).toEqual([]);
  if (
    process.env.CAPTURE_STAGE_3 === '1' &&
    info.project.name === 'chromium-desktop'
  )
    await page.screenshot({
      path: 'reports/screenshots/05_candidate_review_desktop.png',
      fullPage: true,
    });
  await page
    .getByRole('button', { name: 'Setujui cakupan terverifikasi' })
    .click();
  await expect(
    page.getByRole('heading', { name: 'Gangguan terkonfirmasi' }),
  ).toBeVisible();
  await expect(page.getByText(/30 episode terdampak/)).toBeVisible();
  await page.reload();
  await expect(
    page.getByRole('heading', { name: 'Gangguan terkonfirmasi' }),
  ).toBeVisible();
});

test('S3 operator cannot close early and technician window reaches the verified customer', async ({
  page,
}, info) => {
  await page.goto('/#/ops');
  await page.getByRole('button', { name: /Mulai S3/ }).click();
  await page.getByRole('link', { name: 'INC-42', exact: true }).click();
  await page
    .getByRole('button', { name: 'Simulasikan pemulihan area' })
    .click();
  await page.getByRole('button', { name: 'Ajukan penutupan kasus' }).click();
  await expect(page.getByRole('status')).toContainText('memerlukan verifikasi');
  await page.getByLabel('Layanan terdampak').selectOption('EP-A26-INC-42');
  await page.getByLabel('Hasil kesehatan').selectOption('DEGRADED');
  await page.getByRole('button', { name: 'Catat bukti pemeriksaan' }).click();
  await page.getByRole('button', { name: 'Verifikasi pemulihan' }).click();
  await page.goto('/#/customer/chat');
  await verify(page, 'A26');
  await page.getByRole('button', { name: 'Masih bermasalah' }).click();
  await page.goto('/#/technician');
  await page.getByRole('link', { name: /WO-1/ }).click();
  await page.getByRole('button', { name: 'Tugaskan teknisi simulasi' }).click();
  await page
    .getByRole('button', { name: 'Setujui jendela kedatangan' })
    .click();
  await page.getByLabel('Mulai jendela kedatangan').selectOption('180');
  await page.getByRole('button', { name: 'Setujui revisi jadwal' }).click();
  await expect(page.getByText(/Jendela kedatangan pertama/)).toBeVisible();
  await expect(page.getByText(/Jendela kedatangan terbaru/)).toBeVisible();
  if (
    process.env.CAPTURE_STAGE_3 === '1' &&
    info.project.name === 'chromium-mobile'
  )
    await page.screenshot({
      path: 'reports/screenshots/06_technician_workorder_mobile.png',
      fullPage: true,
    });
  await page.goto('/#/customer/chat');
  await page.getByRole('button', { name: 'Kapan pulih?' }).click();
  await expect(
    page.getByText(
      /Jadwal kedatangan teknisi yang disetujui tersedia.*belum ada estimasi pemulihan/,
    ),
  ).toBeVisible();
  await page.goto('/#/technician/work-order/WO-1');
  await page
    .getByRole('button', { name: 'Majukan jam ke awal jendela' })
    .click();
  await page
    .getByRole('button', { name: 'Catat kedatangan pada jam simulasi' })
    .click();
  await page.getByRole('button', { name: 'Catat hasil pemeriksaan' }).click();
  await expect(
    page.getByRole('heading', { name: 'Pemeriksaan selesai' }),
  ).toBeVisible();
  await page.goto('/#/customer/case/EP-A26-INC-42');
  await expect(page.getByText('Kasus EP-A26-INC-42 · Terbuka')).toBeVisible();
  await expect(
    page.getByRole('heading', { name: 'Layanan masih terganggu' }),
  ).toBeVisible();
});
