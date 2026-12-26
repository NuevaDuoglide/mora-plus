import { credentialPatterns } from './check-secrets.mjs';
import { readFile, readdir } from 'node:fs/promises';
import { join } from 'node:path';

const names = await readdir('dist', { recursive: true, withFileTypes: true });
const allowed =
  /^(?:index\.html|mora-plus-mark\.svg|assets\/[\w-]+\.(?:js|css))$/;
let files = 0;
for (const entry of names) {
  if (entry.isSymbolicLink())
    throw new Error('Unexpected symbolic link in production build');
  if (!entry.isFile()) continue;
  const pathname = join(entry.parentPath, entry.name);
  const relative = pathname.slice('dist/'.length);
  if (!allowed.test(relative))
    throw new Error(`Unexpected build artifact: ${relative}`);
  const text = await readFile(pathname, 'utf8');
  const sensitive =
    /\b\w[\w.+-]*@[\w.-]+\.(?:com|net|org|id)\b|["'](?:prb_id|probe_ids?|src_addr|dst_addr|coordinates|latitude|longitude|subscriber_id|api_key)["']/i;
  if (
    sensitive.test(text) ||
    credentialPatterns.some((pattern) => pattern.test(text))
  )
    throw new Error(`Potential private field or credential in ${relative}`);
  files++;
}
if (files < 3) throw new Error('Production build is incomplete');
console.log(
  `Verified ${files} static artifacts against the file allowlist and privacy patterns`,
);
