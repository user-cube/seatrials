import { VIDEOS } from '../config';
import versions from '../videos/versions.json';
import type { Lang } from './types';

// The pictures and the captions come from videos/record.py of seatrials-lab. "no-inline", because the site only opens files of its own address.
const files = import.meta.glob<string>('../videos/**/*.{jpg,vtt}', { eager: true, query: '?url&no-inline', import: 'default' });

export interface Video { src: string; poster: string; captions: Record<Lang, string> }

// By name, without the folder: a task that is in more than one exam has one video, in the folder of the exam that it comes from.
const byName = new Map(Object.entries(versions).map(([path, version]) => [path.slice(path.lastIndexOf('/') + 1), { path, version }]));

/** The video with this name, such as "tour" or the id of a task. Most tasks have none yet. */
export function videoOf(name: string): Video | undefined {
  const found = byName.get(name);
  if (!found) return;
  const { path, version } = found, file = (end: string) => files[`../videos/${path}.${end}`];
  const poster = file('jpg'), en = file('en.vtt'), pt = file('pt.vtt');
  return poster && en && pt ? { src: `${VIDEOS}/${path}.${version}.mp4`, poster, captions: { en, pt } } : undefined;
}
