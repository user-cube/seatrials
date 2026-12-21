// Builds the printable PDF: all questions first, all answers at the end. jsPDF is loaded only when someone asks for a PDF.
import { mockNames } from './engine';
import type { Bank, Exam, Lang, Question, Text } from './types';
import { locale, topicName } from './util';

type Colour = [number, number, number];
const COLOURS: Colour[] = [[255, 90, 79], [255, 189, 46], [20, 184, 156], [143, 107, 255], [47, 155, 232], [242, 119, 182]]; // --p0 to --p5
interface Place { n: number; page: number; y: number; answer: { page: number; y: number } }

// A stable pseudo-random order: the same question always gets the same letters, in every export.
const hash = (s: string) => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619); h ^= h >>> 15; h = Math.imul(h, 2246822507); h ^= h >>> 13; return h >>> 0; };
const stable = <T>(list: T[], key: (item: T) => string) => [...list].sort((a, b) => hash(key(a)) - hash(key(b)));
const letters = (q: Question) => stable([0, 1, 2, 3], o => q.id + '/' + o);

// what: 'all', 'practice' or the name of a mock
export async function buildPdf(exam: Exam, bank: Bank, t: Text, lang: Lang, what: string) {
  const { jsPDF } = await import('jspdf');
  const ids = Object.keys(bank), mocks = exam.text.en.mocks;
  const doc = new jsPDF({ unit: 'pt', format: 'a4', compress: true, putOnlyUsedFonts: true });
  const W = 595.28, H = 841.89, M = 54, WIDE = W - 2 * M, BOTTOM = H - 58, INK: Colour = [11, 35, 69], SOFT: Colour = [71, 96, 127], BLUE: Colour = [15, 85, 184], WHITE: Colour = [255, 255, 255];
  const clean = (s: string) => s.replaceAll('→', '->');
  const font = (size: number, style = 'normal', colour = INK) => { doc.setFont('helvetica', style); doc.setFontSize(size); doc.setTextColor(...colour); };
  const wrap = (s: string, width: number): string[] => doc.splitTextToSize(clean(s), width);
  let y = M;
  const page = () => { doc.addPage(); y = M; };
  const write = (lines: string[], x: number, lead: number) => { for (const l of lines) { doc.text(l, x, y); y += lead; } };

  const sets = what === 'all' ? [...mockNames(exam).filter(m => ids.some(id => bank[id].set === m)), 'practice'] : [what];
  const parts: [title: string, questions: Question[]][] = []; // [title, questions]
  for (const s of sets) {
    const list = ids.filter(id => bank[id].set === s).map(id => bank[id]);
    if (s !== 'practice') parts.push([mocks[s][0].split(':')[0], stable(list, q => q.id)]);
    else for (const x of new Set(list.map(q => q.topic))) parts.push([topicName(x), list.filter(q => q.topic === x)]);
  }
  const total = parts.reduce((n, p) => n + p[1].length, 0);

  // Cover
  doc.setFillColor(15, 85, 165); doc.rect(0, 0, W, 330, 'F');
  const cargo = exam.domains.flatMap((d, i) => Array<number>(d.perMock!).fill(i % COLOURS.length));
  cargo.forEach((k, i) => { doc.setFillColor(...COLOURS[k]); doc.rect(M + Math.floor(i / 4) * (WIDE / 15), 290 - i % 4 * 18, WIDE / 15 - 2, 16, 'F'); });
  doc.setFillColor(11, 35, 69); doc.rect(0, 308, W, 22, 'F');
  font(20, 'bold', WHITE); doc.text('Sea Trials', M, 84);
  font(34, 'bold', WHITE); y = 134; write(wrap(t.pdftitle(exam.name), WIDE), M, 40);
  font(14, 'normal', WHITE); doc.text(t.pdfcount(total), M, y - 8);
  y = 372; font(12); write(wrap(t.pdfhow, WIDE), M, 18); y += 10;
  const toc = y; y += 24 + parts.length * 19; // filled in when the pages are known
  y += 12; font(10, 'normal', SOFT); write(wrap(t.pdfnote(new Date().toLocaleDateString(locale(lang), { day: 'numeric', month: 'long', year: 'numeric' })), WIDE), M, 14.5);
  font(10, 'normal', SOFT); y += 6; write(wrap(t.disc, WIDE), M, 14.5);

  // Questions
  const at: Record<string, Place> = {}, starts: [title: string, page: number, from: number, to: number][] = []; let n = 0;
  const heading = (title: string, small = false) => { font(small ? 15 : 22, 'bold'); doc.text(clean(title), M, y + (small ? 6 : 12)); y += small ? 30 : 42; };
  let lastPractice = false;
  for (const [title, list] of parts) {
    const practice = list[0].set === 'practice';
    if (!practice || !lastPractice || y > BOTTOM - 170) page(); else y += 14;
    lastPractice = practice; starts.push([title, doc.getNumberOfPages(), n + 1, n + list.length]); heading(title, practice);
    for (const q of list) {
      n++; font(11.5, 'bold'); const lines = wrap(q.question, WIDE - 34);
      font(11); const opts = letters(q).map(o => wrap(q.options[o], WIDE - 62));
      const height = lines.length * 15.5 + 5 + opts.reduce((a, o) => a + o.length * 14.5 + 4, 0);
      if (y + height > BOTTOM) page();
      at[q.id] = { n, page: doc.getNumberOfPages(), y, answer: { page: 0, y: 0 } };
      font(11.5, 'bold', BLUE); doc.text(String(n), M, y); font(11.5, 'bold'); write(lines, M + 34, 15.5); y += 5;
      opts.forEach((o, i) => { doc.setDrawColor(...SOFT); doc.setLineWidth(.8); doc.circle(M + 40, y - 3.6, 4.6); font(11); doc.text('ABCD'[i], M + 50, y); write(o, M + 64, 14.5); y += 4; });
      y += 15;
    }
  }

  // Answers
  page(); const answersPage = doc.getNumberOfPages(); heading(t.pdfanswers); lastPractice = false;
  for (const [title, list] of parts) {
    if (y > BOTTOM - 90) page();
    heading(title, true);
    for (const q of list) {
      const a = at[q.id], good = letters(q).indexOf(0);
      font(10.5, 'bold'); const head = wrap(`${'ABCD'[good]}.  ${q.correct}`, WIDE - 110);
      font(10.5); const notes = letters(q).flatMap((o, i) => { const note = o ? q.whyNot?.[q.options[o]] : undefined; return note ? wrap(t.pdfnot('ABCD'[i], note[lang] ?? note.en), WIDE - 34) : []; });
      const why = [...wrap(q.explanation[lang] ?? q.explanation.en, WIDE - 34), ...notes];
      const source = q.source.replace('https://', '').replace('www.', '').replace(/\/$/, '');
      if (y + (head.length + why.length) * 14 + 11 > BOTTOM) page();
      a.answer = { page: doc.getNumberOfPages(), y };
      font(10.5, 'bold', BLUE); doc.text(String(a.n), M, y); doc.link(M - 4, y - 12, 30, 17, { pageNumber: a.page, top: Math.max(0, a.y - 20), magFactor: 'XYZ', zoom: 0 });
      font(10.5, 'bold'); write(head, M + 34, 14); font(10.5, 'normal', SOFT); write(why, M + 34, 14); font(8, 'normal', BLUE); doc.text(doc.splitTextToSize(source, WIDE - 34)[0], M + 34, y - 1); doc.link(M + 34, y - 10, WIDE - 34, 12, { url: q.source }); y += 11;
      font(8, 'normal', SOFT); doc.text(q.id, W - M, a.answer.y, { align: 'right' }); y += 9;
    }
    y += 12;
  }
  // Links from each question number to its answer
  for (const a of Object.values(at)) { doc.setPage(a.page); doc.link(M - 4, a.y - 12, 34, 17, { pageNumber: a.answer.page, top: Math.max(0, a.answer.y - 20), magFactor: 'XYZ', zoom: 0 }); }

  // Contents, page numbers and bookmarks
  doc.setPage(1); y = toc + 6; const rows: [title: string, range: string, page: number][] = starts.map(([title, p, from, to]) => [title, `${from}-${to}`, p]); rows.push([t.pdfanswers, '', answersPage]);
  for (const [title, range, p] of rows) { font(11.5, p === answersPage ? 'bold' : 'normal'); doc.text(clean(title), M, y); font(11.5, 'normal', SOFT); doc.text(range, M + 260, y); font(11.5, 'bold', BLUE); doc.text(String(p), W - M, y, { align: 'right' }); doc.link(M, y - 12, WIDE, 18, { pageNumber: p }); y += 19; doc.outline.add(null, title, { pageNumber: p }); }
  const pages = doc.getNumberOfPages();
  for (let i = 2; i <= pages; i++) { doc.setPage(i); font(9, 'normal', SOFT); doc.text(`Sea Trials · ${t.pdfunofficial}`, M, H - 30); doc.text(`${i} / ${pages}`, W - M, H - 30, { align: 'right' }); }
  doc.setProperties({ title: `Sea Trials: ${t.pdftitle(exam.name)}`, subject: exam.title, creator: 'Sea Trials' }); doc.setLanguage(lang);
  return doc;
}
