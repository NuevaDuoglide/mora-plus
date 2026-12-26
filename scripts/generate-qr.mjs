import { execFileSync } from 'node:child_process';
import {
  mkdir,
  mkdtemp,
  readFile,
  readdir,
  rename,
  rm,
  writeFile,
} from 'node:fs/promises';
import { isIP } from 'node:net';
import { join } from 'node:path';
import { parseArgs } from 'node:util';
import { chromium } from '@playwright/test';
import jsQR from 'jsqr';
import pngjs from 'pngjs';
import qrcode from 'qrcode';

const { values } = parseArgs({
  options: {
    url: { type: 'string' },
    commit: { type: 'string' },
  },
});
const target = new URL(values.url ?? '');
if (
  target.protocol !== 'https:' ||
  target.username ||
  target.password ||
  target.port ||
  target.search ||
  target.pathname !== '/' ||
  target.hash !== '#/demo' ||
  isIP(target.hostname.replace(/^\[|\]$/g, '')) ||
  !target.hostname.includes('.') ||
  /(?:^|\.)(?:localhost|local|internal|test|invalid|example)$/.test(
    target.hostname,
  ) ||
  /-git-.*\.vercel\.app$/.test(target.hostname)
) {
  throw new Error(
    'Use the approved public production HTTPS alias ending in /#/demo',
  );
}

const commit = execFileSync('git', ['rev-parse', 'HEAD'], {
  encoding: 'utf8',
}).trim();
if (
  values.commit !== commit ||
  execFileSync('git', ['status', '--porcelain']).length
) {
  throw new Error(
    'Use a clean checkout of the exact production commit from Vercel',
  );
}

const npm = process.env.npm_execpath;
if (!npm) throw new Error('Run through npm run generate:qr');
for (const script of ['build', 'verify:build']) {
  execFileSync(process.execPath, [npm, 'run', script], { stdio: 'inherit' });
}

async function verifyFiles() {
  const config = JSON.parse(await readFile('vercel.json', 'utf8'));
  const files = (
    await readdir('dist', { recursive: true, withFileTypes: true })
  )
    .filter((entry) => entry.isFile())
    .map((entry) => join(entry.parentPath, entry.name).slice('dist/'.length));

  for (const file of files) {
    const pathname = file === 'index.html' ? '/' : '/' + file;
    const response = await fetch(new URL(pathname, target.origin), {
      redirect: 'error',
      signal: AbortSignal.timeout(15000),
    });
    if (response.status !== 200)
      throw new Error('Unexpected status for ' + pathname);
    if (file === 'index.html') {
      for (const { key, value } of config.headers[0].headers) {
        if (response.headers.get(key) !== value) {
          throw new Error(
            'Production response differs from the expected ' + key,
          );
        }
      }
    }
    if (
      !Buffer.from(await response.arrayBuffer()).equals(
        await readFile(join('dist', file)),
      )
    ) {
      throw new Error(
        'Deployed bytes differ from the checked build for ' + pathname,
      );
    }
  }
  return files.length;
}

async function makeQr(url) {
  const options = { errorCorrectionLevel: 'Q', margin: 4, width: 640 };
  const png = await qrcode.toBuffer(url, options);
  const svg = await qrcode.toString(url, { ...options, type: 'svg' });

  const browser = await chromium.launch();
  try {
    const page = await browser.newPage({
      viewport: { width: 640, height: 640 },
    });
    await page.setContent(svg);
    const raster = await page.locator('svg').screenshot();
    for (const image of [png, raster]) {
      const decoded = pngjs.PNG.sync.read(image);
      if (
        decoded.width < 512 ||
        jsQR(
          Uint8ClampedArray.from(decoded.data),
          decoded.width,
          decoded.height,
        )?.data !== url
      ) {
        throw new Error('QR did not decode to the exact verified URL');
      }
    }
  } finally {
    await browser.close();
  }
  return { png, svg };
}

const artifactCount = await verifyFiles();
const folder = await mkdtemp('demo-assets-staging-');
try {
  await mkdir(join(folder, 'evidence'));
  const evidenceFolder = join(folder, 'evidence');
  execFileSync(
    process.execPath,
    [
      npm,
      'run',
      'test:e2e',
      '--',
      '--project=chromium-desktop',
      '--project=chromium-mobile',
    ],
    {
      stdio: 'inherit',
      env: {
        ...process.env,
        MORA_HOSTED_ORIGIN: target.origin,
        MORA_HOSTED_EVIDENCE: evidenceFolder,
      },
    },
  );

  const { png, svg } = await makeQr(target.href);
  await Promise.all([
    writeFile(join(folder, 'demo-qr.png'), png),
    writeFile(join(folder, 'demo-qr.svg'), svg),
    writeFile(join(folder, 'demo-url.txt'), target.href + '\n'),
    writeFile(
      join(evidenceFolder, 'production-verification.json'),
      JSON.stringify(
        {
          commit,
          url: target.href,
          verifiedAt: new Date().toISOString(),
          matchingStaticFiles: artifactCount,
          hostedBrowserSuite: 'PASS_CHROMIUM_DESKTOP_AND_MOBILE',
          imageDecoding: 'PASS_PNG_AND_SVG',
          physicalDeviceAndProposalReview: 'PENDING',
        },
        null,
        2,
      ) + '\n',
    ),
  ]);
  await rename(folder, 'demo-assets');
} finally {
  await rm(folder, { recursive: true, force: true });
}
console.log('Verified production assets and decoded both QR output formats.');
