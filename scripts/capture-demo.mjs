import { spawnSync } from 'node:child_process';

const npm = process.env.npm_execpath;
if (!npm) throw new Error('Run this command using npm run capture:demo');
const options = { stdio: 'inherit' };
const build = spawnSync(process.execPath, [npm, 'run', 'build'], options);
if (build.error) throw build.error;
if (build.status !== 0) process.exit(build.status ?? 1);
const stage8 = process.argv.includes('--stage8');
const tests = spawnSync(
  process.execPath,
  [npm, 'run', 'test:e2e', ...(stage8 ? ['--', 'stage8.spec.ts'] : [])],
  {
    ...options,
    env: {
      ...process.env,
      ...(stage8
        ? { CAPTURE_STAGE_8: '1' }
        : {
            CAPTURE_STAGE_2: '1',
            CAPTURE_STAGE_3: '1',
            CAPTURE_STAGE_4: '1',
            CAPTURE_STAGE_5: '1',
          }),
    },
  },
);
if (tests.error) throw tests.error;
process.exitCode = tests.status ?? 1;
