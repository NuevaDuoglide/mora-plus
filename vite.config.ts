import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';
import deployment from './vercel.json';

const previewHeaders = Object.fromEntries(
  deployment.headers
    .flatMap((rule) => rule.headers)
    // The loopback preview runs over HTTP. HSTS is verified on the hosted HTTPS gate.
    .filter(({ key }) => key !== 'Strict-Transport-Security')
    .map(({ key, value }) => [key, value]),
);

export default defineConfig({
  plugins: [react()],
  preview: { headers: previewHeaders },
  test: { include: ['tests/{unit,integration}/**/*.test.ts'] },
});
