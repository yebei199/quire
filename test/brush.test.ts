// 荧光笔刷底的排版：一行一笔，不碰前后的字与上下行；墨正好停在给它的两头。
import { expect, test } from 'vitest';
import {
  type Box,
  sweeps,
  type Type,
} from '../src/brushLayout.ts';
import { brush } from '../src/pen.ts';

const TYPE: Type = {
  size: 32,
  pitch: 52,
  height: 40,
  ascent: 30,
  square: false,
};
const box = (
  left: number,
  right: number,
  line: number,
): Box => ({
  left,
  right,
  top: line * 52,
  bottom: line * 52 + 40,
});
const OPEN = {
  before: null,
  after: null,
  edge: [-100, 2000],
} as const;
/** 一条路径横着到哪。 */
const reach = (d: string) => {
  const xs = [...d.matchAll(/[ML](-?[\d.]+) /g)].map((m) =>
    Number(m[1]),
  );
  return [Math.min(...xs), Math.max(...xs)];
};

test('one stroke per line, however many pieces the line is made of', () => {
  const found = sweeps(
    [box(200, 300, 0), box(300, 380, 0), box(0, 90, 1)],
    TYPE,
    OPEN,
  );
  expect(found).toHaveLength(2);
  expect(found[0]?.size).toBe(36);
  expect(found[0]?.from[0]).toBeLessThan(200);
  expect(found[0]?.to[0]).toBeGreaterThan(380);
});

test('it stops in the gap before a neighbour on the same line, and ignores one on another line', () => {
  const [first, last] = sweeps(
    [box(200, 400, 0), box(0, 90, 1)],
    TYPE,
    {
      ...OPEN,
      before: box(100, 192, 0),
      after: box(98, 120, 1),
    },
  );
  expect(first?.from[0]).toBeGreaterThan(192);
  expect(first?.from[0]).toBeLessThan(200);
  expect(first?.to[0]).toBeGreaterThan(410);
  expect(last?.to[0]).toBeGreaterThan(90);
  expect(last?.to[0]).toBeLessThan(98);
});

test('letters set solid get no overhang, and the page edge is not crossed', () => {
  const [line] = sweeps([box(4, 400, 0)], TYPE, {
    before: null,
    after: box(400, 420, 0),
    edge: [0, 800],
  });
  expect(line?.from[0]).toBe(0);
  expect(line?.to[0]).toBe(400);
});

test('tight lines get a thinner pen', () => {
  const [line] = sweeps(
    [box(0, 400, 0)],
    { ...TYPE, pitch: 36 },
    OPEN,
  );
  expect(line?.size).toBeLessThan(36);
});

test.each([
  [0, 400, 18, 18],
  [10, 300, 18, 5],
  [0, 12, 18, 18],
  [50, 53, 6, 6],
])(
  'the ink runs exactly from %d to %d',
  (x0, x1, c0, c1) => {
    const [from = NaN, to = NaN] = reach(
      brush([x0, c0], [x1, c1], 20, 36),
    );
    expect(from).toBeCloseTo(x0, 0);
    expect(to).toBeCloseTo(x1, 0);
  },
);
