import { createHash, randomUUID } from 'node:crypto';
import { mkdir, rename, writeFile } from 'node:fs/promises';
import { get as httpsGet } from 'node:https';
import { Readable } from 'node:stream';
import { dirname } from 'node:path';
import { setTimeout as wait } from 'node:timers/promises';
import { publicHostnames } from '../src/data/provenance.mjs';

export const sha = (data) => createHash('sha256').update(data).digest('hex');
export const encode = (value) => JSON.stringify(value, null, 2) + '\n';

export async function atomicWrite(path, contents) {
  await mkdir(dirname(path), { recursive: true });
  const temporary = `${path}.${randomUUID()}.tmp`;
  await writeFile(temporary, contents, { mode: 0o600 });
  await rename(temporary, path);
}

function sourceUrl(value) {
  const url = new URL(value);
  if (
    url.protocol !== 'https:' ||
    !publicHostnames.includes(url.hostname) ||
    url.username ||
    url.password ||
    url.port
  )
    throw new Error('Source is outside the HTTPS allowlist');
  return url;
}

export async function readBounded(response, limit) {
  if (Number(response.headers.get('content-length')) > limit) {
    await response.body?.cancel();
    throw new Error('Content length exceeds cap');
  }
  if (!response.body) throw new Error('Missing response body');
  const chunks = [];
  let size = 0;
  const reader = response.body.getReader();
  try {
    for (;;) {
      const { value, done } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > limit) throw new Error('Response exceeds cap');
      chunks.push(value);
    }
  } finally {
    await reader.cancel();
  }
  return Buffer.concat(chunks, size);
}

function request(url) {
  return new Promise((resolve, reject) => {
    const upstream = httpsGet(
      url,
      {
        family: 4,
        signal: AbortSignal.timeout(12_000),
        headers: {
          accept: 'application/json',
          'user-agent': 'MoraPlus-Hackathon/0.1 (bounded public research)',
        },
      },
      (response) => {
        const status = response.statusCode ?? 502;
        const bodyless = [204, 205, 304].includes(status);
        const body = bodyless ? null : Readable.toWeb(response);
        if (bodyless) response.resume();
        const contentType = response.headers['content-type'] ?? '';
        const contentLength = response.headers['content-length'] ?? '';
        resolve(
          new Response(body, {
            status,
            headers: {
              'content-type': contentType,
              'content-length': contentLength,
              'retry-after': response.headers['retry-after'] ?? '',
            },
          }),
        );
      },
    );
    upstream.once('error', reject);
  });
}

export function acquisition(attempts) {
  return async function get(
    id,
    value,
    { maxBytes = 2_000_000, privateQuery = false } = {},
  ) {
    const url = sourceUrl(value);
    const visibleUrl = new URL(url);
    if (privateQuery) visibleUrl.searchParams.delete('probe_ids');
    for (let index = 0; index < 2; index++) {
      const attempt = {
        id,
        url: visibleUrl.href,
        attemptedAt: new Date().toISOString(),
        attempt: index + 1,
      };
      attempts.push(attempt);
      let retryDelay = 1_500;
      try {
        const response = await request(url);
        attempt.httpStatus = response.status;
        attempt.contentType = response.headers.get('content-type') ?? '';
        if (
          !response.ok ||
          !attempt.contentType.startsWith('application/json')
        ) {
          const retryAfter = response.headers.get('retry-after');
          if (retryAfter) {
            const seconds = Number(retryAfter);
            const waitTime = /^\d+$/.test(retryAfter)
              ? seconds * 1000
              : Date.parse(retryAfter) - Date.now();
            if (Number.isFinite(waitTime))
              retryDelay = Math.max(retryDelay, waitTime);
          } else if (response.status === 429) retryDelay = 6_000;
          await response.body?.cancel();
          throw new Error(
            response.ok ? 'Unexpected content type' : `HTTP ${response.status}`,
          );
        }
        const body = await readBounded(response, maxBytes);
        attempt.bytes = body.byteLength;
        attempt.sha256 = sha(body);
        const data = JSON.parse(body.toString('utf8'));
        attempt.receivedAt = new Date().toISOString();
        return { data, attempt };
      } catch (error) {
        attempt.error = privateQuery
          ? attempt.httpStatus
            ? `Results request failed (HTTP ${attempt.httpStatus})`
            : 'Results request failed'
          : error.message;
        if (
          index ||
          retryDelay > 5_000 ||
          (attempt.httpStatus &&
            ![429, 500, 502, 503, 504].includes(attempt.httpStatus))
        )
          throw new Error(attempt.error);
        await wait(retryDelay);
      }
    }
    throw new Error('Retry limit reached');
  };
}
