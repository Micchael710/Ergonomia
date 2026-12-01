import { test as base } from '@playwright/test';
import { readFile } from 'node:fs/promises';
import { extname, join, resolve, sep } from 'node:path';

const mime = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.mp4': 'video/mp4',
  '.webp': 'image/webp',
  '.png': 'image/png',
};

export async function serveBuiltFiles(context) {
  if (process.env.PAUSA_TEST_DIST !== '1') return;
  const dist = resolve('dist');
  await context.route('http://127.0.0.1:5173/**', async (route) => {
    const pathname = new URL(route.request().url()).pathname;
    const file = join(dist, pathname === '/' ? 'index.html' : pathname);
    if (!file.startsWith(dist + sep)) return route.fulfill({ status: 404 });
    let bytes;
    try {
      bytes = await readFile(file);
    } catch {
      return route.fulfill({ status: 404 });
    }

    const contentType = mime[extname(file)] ?? 'application/octet-stream';
    const range = /^bytes=(\d+)-(\d*)$/.exec(
      route.request().headers().range ?? '',
    );
    if (range && contentType === 'video/mp4') {
      const from = Number(range[1]);
      const to = Math.min(
        bytes.length - 1,
        range[2] ? Number(range[2]) : Infinity,
      );
      if (from > to) return route.fulfill({ status: 416 });
      return route.fulfill({
        status: 206,
        contentType,
        body: bytes.subarray(from, to + 1),
        headers: {
          'accept-ranges': 'bytes',
          'content-range': 'bytes ' + from + '-' + to + '/' + bytes.length,
        },
      });
    }
    return route.fulfill({ contentType, body: bytes });
  });
}

export const test = base.extend({
  page: async ({ context, page }, use) => {
    await serveBuiltFiles(context);
    await use(page);
  },
});
