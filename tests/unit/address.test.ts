import { readFileSync } from 'node:fs';
import { expect, test } from 'vitest';
import { nameOf, placeOf } from '../../src/lib/address';
import { SITE_PAGES, pagesOf } from '../../src/lib/plan';
import { TEXT } from '../../src/lib/text';
import { titleOf } from '../../src/lib/title';
import type { Exam, ExamEntry } from '../../src/lib/types';

const read = (path: string) => JSON.parse(readFileSync(new URL(`../../public/exams/${path}`, import.meta.url), 'utf8'));
const exams: ExamEntry[] = read('index.json');

test('the address of every page and topic leads back to it', () => {
  const names = new Set<string>(), places = [
    ...SITE_PAGES.map(page => ({ page })),
    ...exams.filter(e => !e.soon).flatMap(({ id, lab }) => [
      ...pagesOf(!!lab).map(page => ({ exam: id, page })),
      ...(read(`${id}/exam.json`) as Exam).domains.flatMap(d => d.topics.map(topic => ({ exam: id, page: 'notes' as const, topic }))),
    ]),
  ];
  for (const place of places) {
    const name = nameOf(place);
    expect(name).toMatch(/^[a-z0-9-]*$/); // the links that the site follows without loading the page again
    expect(placeOf(name, exams)).toEqual(place);
    names.add(name);
  }
  expect(names.size).toBe(places.length);
});
test('addresses keep the dashes of a topic, and unknown ones open the closest page', () => {
  expect(nameOf({ page: 'notes', exam: 'cka', topic: 'network-policies' })).toBe('cka-notes-network-policies');
  expect(nameOf({ page: 'home', exam: 'cka' })).toBe('cka');
  expect(placeOf('cka-mocks', exams)).toEqual({ exam: 'cka', page: 'home' }); // a hands-on exam has none
  expect(placeOf('kcna-mocks-storage', exams)).toEqual({ exam: 'kcna', page: 'mocks' });
  expect(placeOf('nothing-notes-storage', exams)).toEqual({ page: 'exams' });
});
test('the title of a topic names the exam and the topic in each language', () => {
  expect(titleOf('notes', TEXT.en, 'CKA', 'network-policies')).toBe('CKA notes: Network policies · Sea Trials');
  expect(titleOf('notes', TEXT.pt, 'CKA', 'network-policies')).toBe('Notas do CKA: Network policies · Sea Trials');
  expect(titleOf('notes', TEXT.en, 'CKA')).toBe('CKA: Notes by topic · Sea Trials');
});
