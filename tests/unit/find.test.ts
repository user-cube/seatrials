import { expect, test } from 'vitest';
import { finder } from '../../src/lib/find';

test('finds every word, in any order, without accents or capitals', () => {
  expect(finder('  ')('anything')).toBe(true);
  expect(finder('memoria oom')('OOMKilled', 'Usou mais memória do que o limit')).toBe(true);
  expect(finder('oom disk')('OOMKilled', 'memory')).toBe(false);
});
