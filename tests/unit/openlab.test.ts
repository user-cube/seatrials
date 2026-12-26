import { expect, test } from 'vitest';
import { openLab, VERSIONS } from '../../src/lib/openlab';

test('an open lab has a load balancer only with more than one master', () => {
  expect(openLab(1, 0, false)).toEqual({ balancer: false, machines: 1, memory: 2, command: 'seatrials open --masters 1 --workers 0' });
  expect(openLab(3, 2, true)).toEqual({ balancer: true, machines: 6, memory: 11, command: 'seatrials open --masters 3 --workers 2 --empty' });
  expect(openLab(1, 1, false, 'cks').command).toBe('seatrials open --masters 1 --workers 1 --tools cks');
  expect(openLab(1, 1, false, 'cnpe').command).toBe('seatrials open --masters 1 --workers 1 --tools cnpe');
  expect([openLab(1, 1, false, 'cnpe'), openLab(1, 1, true, 'cnpe'), openLab(1, 1, false, 'capa'), openLab(1, 1, false, 'cgoa'), openLab(3, 0, false, 'argocd,kyverno,prometheus')].map(x => x.memory)).toEqual([6, 4, 6, 4, 10]);
  expect(openLab(1, 1, true, 'cks').command).not.toContain('--tools');
  expect(openLab(1, 1, false, 'cks', VERSIONS[1]).command).toBe('seatrials open --masters 1 --workers 1 --kubernetes 1.36 --tools cks');
  expect(openLab(1, 1, false, '', VERSIONS[0]).command).not.toContain('--kubernetes');
  expect(openLab(1, 1, true, '', VERSIONS[1]).command).not.toContain('--kubernetes');
});
