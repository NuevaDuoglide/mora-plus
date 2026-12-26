import { execFileSync } from 'node:child_process';
import { lstat, readFile } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';

export const credentialPatterns = [
  /-----BEGIN (?:[A-Z0-9]+ )*PRIVATE KEY-----/,
  /\b(?:AKIA|ASIA)[A-Z0-9]{16}\b/,
  /\b(?:github_pat_|gh[pousr]_|sk-(?:proj-)?)[\w-]{20,}\b/,
  /\bxox[abprs]-[\w-]{20,}\b/,
  /\bAIza[\w-]{35}\b/,
];

if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(process.argv[1]).href
) {
  const files = execFileSync(
    'git',
    ['ls-files', '--cached', '--others', '--exclude-standard', '-z'],
    { encoding: 'utf8' },
  )
    .split('\0')
    .filter(Boolean);
  let scanned = 0;
  let binary = 0;
  const matches = [];
  for (const file of new Set(files)) {
    const entry = await lstat(file).catch((error) => {
      if (error.code === 'ENOENT') return null;
      throw error;
    });
    if (!entry?.isFile()) continue;
    const data = await readFile(file);
    if (data.includes(0)) {
      binary++;
      continue;
    }
    scanned++;
    if (
      credentialPatterns.some((pattern) => pattern.test(data.toString('utf8')))
    )
      matches.push(file);
  }
  if (matches.length) {
    console.error('Potential credentials in: ' + matches.join(', '));
    process.exitCode = 1;
  } else
    console.log(
      `Scanned ${scanned} repository text files for credential patterns (${binary} binary files skipped)`,
    );
}
