import { readFileSync } from 'node:fs';
import { expect, test } from 'vitest';
import { entries, search } from '../../src/lib/palette';
import { TEXT } from '../../src/lib/text';
import type { Notes, Reference, Text } from '../../src/lib/types';
import { exam } from './data';

const read = (file: string) => JSON.parse(readFileSync(new URL(`../../public/exams/kcna/${file}.json`, import.meta.url), 'utf8'));
const t = { ...TEXT.en, ...exam.text.en } as Text;
const all = entries(exam, t, read('notes') as Notes, read('reference') as Reference, x => x.en);

test('with nothing typed, the quick search offers the pages and the mocks', () => {
  expect(search(all, '').map(e => e.group)).toEqual([...Array(6).fill('page'), ...Array(Object.keys(t.mocks).length).fill('mock')]);
});
test('a title match comes before a match in the text, and every target is complete', () => {
  const found = search(all, 'oomkilled');
  expect(found[0].title).toBe('OOMKilled');
  expect(found[0].to).toEqual({ page: 'reference', part: 'failures', item: expect.any(String) });
  expect(search(all, 'storage')[0]).toMatchObject({ group: 'topic', to: { page: 'notes', part: 'storage' } });
  expect(search(all, 'final boss')[0].to).toEqual({ begin: 'all' });
  expect(search(all, 'zzzz')).toEqual([]);
});
test('search ignores capitals and accents and needs every word', () => {
  expect(search(all, 'GAUGE counter').length).toBeGreaterThan(0);
  expect(search(all, 'gauge zzzz')).toEqual([]);
});
