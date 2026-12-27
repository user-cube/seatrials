import type { Lang } from './types';

// The videos and their captions come from videos/record.py of seatrials-lab. "no-inline", because the site only opens files of its own address.
const files = import.meta.glob<string>('../videos/*.{mp4,jpg,vtt}', { eager: true, query: '?url&no-inline', import: 'default' });

export interface Video { src: string; poster: string; captions: Record<Lang, string> }

/** The video with this name, such as "tour" or the id of a task. Most tasks have none yet. */
export function videoOf(name: string): Video | undefined {
  const file = (end: string) => files[`../videos/${name}.${end}`];
  const src = file('mp4'), poster = file('jpg'), en = file('en.vtt'), pt = file('pt.vtt');
  return src && poster && en && pt ? { src, poster, captions: { en, pt } } : undefined;
}
