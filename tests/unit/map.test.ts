import { expect, test } from 'vitest';
import { look, PARTS, PATHS, unused, type Part } from '../../src/lib/map';

const parts = Object.keys(PARTS) as Part[];

test('every text is in both languages, with the same code', () => {
  const code = (text: string) => text.match(/`[^`]*`/g) ?? [];
  const texts = [...Object.values(PARTS).map(p => p.text), ...PATHS.flatMap(p => [p.name, p.end, ...p.steps.flatMap(s => [s.text, ...Object.values(s.without ?? {}).map(w => w.text)])])];
  for (const { en, pt } of texts) { expect(pt, en).toBeTruthy(); expect(code(pt).sort(), en).toEqual(code(en).sort()); }
});
test('a stopped part keeps the cluster as it was before the step', () => {
  const [deployment] = PATHS, at = deployment.steps.findIndex(s => s.without?.sched) + 1;
  expect(look(deployment, at, null)).toMatchObject({ blocked: false, scene: { web1: 'new' } });
  expect(look(deployment, at, 'sched')).toMatchObject({ blocked: true, scene: { waiting: 2 } });
  expect(look(deployment, 0, 'sched')).toMatchObject({ blocked: false, scene: {} });
});
test('without a part, a path stops, goes on or does not need it', () => {
  // Where each path ends without each part: the number of the step, "on" when it goes on, or "-" when it changes nothing.
  const ends = Object.fromEntries(PATHS.map(path => [path.id, parts.map(part => {
    const at = path.steps.findIndex((_, i) => look(path, i + 1, part).blocked) + 1;
    return at || (unused(path, part) ? '-' : 'on');
  }).join(' ')]));
  // api etcd sched ctrl kubelet runtime proxy dns
  expect(ends).toEqual({ deployment: '1 2 4 3 5 6 - -', service: '1 1 - 2 on on 3 on', node: '2 2 5 2 6 6 on -', etcd: 'on - - - on on - -' });
});
