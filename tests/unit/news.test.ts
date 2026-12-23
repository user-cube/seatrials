import { readFileSync } from 'node:fs';
import { expect, test } from 'vitest';
import { NEWS } from '../../src/lib/news';
import { isSitePage, pagesOf } from '../../src/lib/plan';
import type { ExamEntry } from '../../src/lib/types';

const exams: ExamEntry[] = JSON.parse(readFileSync('public/exams/index.json', 'utf8'));

test('the news are in order, the newest first', () => {
  const dates = NEWS.map(entry => entry.date);
  expect(dates).toEqual([...dates].sort().reverse());
});

test('each entry opens a page that exists', () => {
  for (const { exam, page, text } of NEWS) {
    if (!exam) expect(isSitePage(page), text.en[0]).toBe(true);
    else expect(pagesOf(!!exams.find(e => e.id === exam)!.lab), text.en[0]).toContain(page);
  }
});
