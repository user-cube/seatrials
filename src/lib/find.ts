// Search in the quick reference: every word must appear, in any order. Capitals and accents do not matter.
const plain = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

export function finder(words: string): (...texts: string[]) => boolean {
  const list = plain(words).split(/\s+/).filter(Boolean);
  return (...texts) => { const all = plain(texts.join(' ')); return list.every(w => all.includes(w)); };
}
