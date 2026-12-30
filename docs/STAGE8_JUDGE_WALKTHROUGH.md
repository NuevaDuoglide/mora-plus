# Stage 8 judge walkthrough

Allow 3–4 minutes. For a local walkthrough, run `npm ci` and `npm run dev`, then open `/#/demo`. On a phone, open **Skenario juri** to trigger an event, then close the drawer to review the chat. **Perjalanan & bukti** opens the account evidence drawer.

## 0:00–1:00 · Detect and explain

1. Select **000026 · Gangguan tersisa**. This is fictional service A26.
2. Choose **N01 · Gangguan jaringan inti** and select **Jalankan N01**. Point out the service alert, sent only to the eligible impacted cohort.
3. Select **Cek status gangguan** in the alert. The assistant explains the confirmed network origin. The right panel shows the classification and case reference.

## 1:00–2:25 · Follow one service through recovery

1. Run **R03 · Pemulihan area**, then **R04 · Layanan masih terganggu**. A26 still has individual fault evidence after the area is restored.
2. Select **Masih bermasalah** in the chat. The report is linked to the case and handed off with its context.
3. Run **R01 · Penugasan teknisi** and **R02 · Perubahan jadwal kedatangan**. Select **Jadwal teknisi** to see the approved arrival window and the independent restoration status.
4. Run **R05 · Pemulihan individual terverifikasi**. The simulated inspection and fresh line observation verify recovery. Select **Sudah pulih** to confirm and close the case through the existing policy.

## 2:25–3:30 · Billing and upgrade

1. Run **B01 · Pengingat sebelum jatuh tempo**. In the chat, select **Lihat tagihan**, **Simulasikan pembayaran**, and **Konfirmasi pembayaran simulasi**. The invoice becomes paid.
2. In **Perjalanan pelanggan**, set **Ubah penggunaan demo** to **Kerja dari rumah**. Select **Upgrade paket** in chat, or type `Saya ingin upgrade paket`. The recommendation uses the declared use and current subscription.
3. Select **Terima penawaran** and **Konfirmasi aktivasi simulasi**. The right panel shows the new demo subscription.

## Optional · Review the evidence

- Open **Dampak** to see the commercial outcomes and the recovery cohort for this run. Open **Ekonomi pilot** for planning assumptions and the three coverage tiers.
- To demonstrate customer-led detection, reset the session, choose **000001** and run **C04**. Show the pending candidate, then select **Setujui kandidat (NOC)**.
- The canonical checkpoints remain available under **S1**, **S2** and **S3**. Their results provide separate historical evidence.

## Production-bundle captures

| Screen              | Evidence                                                                                     |
| ------------------- | -------------------------------------------------------------------------------------------- |
| Desktop simulator   | [Fictional customer selection](../reports/screenshots/stage8/01_simulator_desktop.png)       |
| Mobile simulator    | [Conversation and drawers](../reports/screenshots/stage8/02_simulator_mobile.png)            |
| Core network outage | [Consent-checked notice](../reports/screenshots/stage8/03_core_outage.png)                   |
| Customer report     | [Report awaiting investigation](../reports/screenshots/stage8/04_customer_report.png)        |
| Technician updates  | [First and revised arrival windows](../reports/screenshots/stage8/05_technician_updates.png) |
| Verified recovery   | [Recovery and closure](../reports/screenshots/stage8/06_verified_recovery.png)               |
| Billing             | [Utility reminder](../reports/screenshots/stage8/07_billing_reminder.png)                    |
| Upgrade             | [Package details and response buttons](../reports/screenshots/stage8/08_package_upgrade.png) |
| Business dashboard  | [Run-level commercial outcomes](../reports/screenshots/stage8/09_business_impact.png)        |
