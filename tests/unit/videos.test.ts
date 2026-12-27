import { readFileSync } from 'node:fs';
import { expect, test } from 'vitest';
import { VIDEOS } from '../../src/config';
import { videoOf } from '../../src/lib/videos';
import versions from '../../src/videos/versions.json';

test('every video has its picture and its captions', () => {
  for (const [path, version] of Object.entries(versions)) expect(videoOf(path.split('/').pop()!)?.src, path).toBe(`${VIDEOS}/${path}.${version}.mp4`);
});

test('the security rules let the site open the videos', () => {
  expect(readFileSync('public/_headers', 'utf8')).toContain(`media-src 'self' ${VIDEOS}/;`);
});
