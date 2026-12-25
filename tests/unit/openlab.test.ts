import { expect, test } from 'vitest';
import { openLab } from '../../src/lib/openlab';

test('an open lab has a load balancer only with more than one master', () => {
  expect(openLab(1, 0, false)).toEqual({ balancer: false, machines: 1, memory: 2, command: 'seatrials open --masters 1 --workers 0' });
  expect(openLab(3, 2, true)).toEqual({ balancer: true, machines: 6, memory: 11, command: 'seatrials open --masters 3 --workers 2 --empty' });
  expect(openLab(1, 1, false, 'cks').command).toBe('seatrials open --masters 1 --workers 1 --tools cks');
  expect(openLab(1, 1, true, 'cks').command).not.toContain('--tools');
});
