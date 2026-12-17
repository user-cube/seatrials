import { expect, test } from 'vitest';
import { issueUrl, reportText } from '../../src/lib/report';
import { TEXT } from '../../src/lib/text';
import { bank } from './data';

test('every language has the same interface text', () => {
  for (const text of Object.values(TEXT)) expect(Object.keys(text).sort()).toEqual(Object.keys(TEXT.en).sort());
});
test('a problem report names the question and keeps special characters in the address', () => {
  const report = reportText('kcna', bank['mock1-03'], 'answer', 'See https://kubernetes.io/docs/#a & b', 'pt');
  expect(report.title).toBe('[kcna/mock1-03] The answer marked as correct is wrong');
  expect(new URLSearchParams(issueUrl(report).split('?')[1]).get('body')).toBe(report.body);
});
