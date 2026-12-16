// 拆词与词根树的排版：任意宽度下小注不重叠、不出界、认得出是哪一段；枝条上的字不被线穿过；同样的输入画出同样的笔画。
import { expect, test } from 'vitest';
import { underline } from '../src/pen.ts';
import {
  limb,
  rootAt,
  shapeTree,
} from '../src/treeLayout.ts';
import { notesOf } from '../src/WordTree.tsx';
import {
  layoutWord,
  spread,
  type WordSizes,
} from '../src/wordLayout.ts';
import {
  spelled,
  tones,
  type WordPart,
} from '../src/wordPart.ts';

const word = (
  width: number,
  parts: readonly number[],
  notes: readonly (number | null)[],
  more: Partial<WordSizes> = {},
): WordSizes => {
  let left = 0;
  return {
    width,
    base: 66,
    parts: parts.map((w) => {
      const p = { left, width: w };
      left += w;
      return p;
    }),
    notes,
    aside: null,
    conclusion: null,
    ...more,
  };
};

test('notes sit under their parts when there is room, and make way for each other when there is not', () => {
  expect(
    spread(
      [
        { centre: 50, width: 40 },
        { centre: 150, width: 40 },
      ],
      400,
      10,
    ),
  ).toEqual([30, 130]);
  expect(
    spread(
      [
        { centre: 50, width: 60 },
        { centre: 70, width: 60 },
      ],
      400,
      10,
    ),
  ).toEqual([0, 70]);
  expect(spread([{ centre: 0, width: 90 }], 80, 10)).toBe(
    null,
  );
});

/** 一行里的注按先后的左右两头。 */
const extents = (s: WordSizes, tier: 0 | 1) =>
  layoutWord(s).lines.map((line) => ({
    notes: line.notes
      .filter((n) => n.tier === tier)
      .map(
        (n) =>
          [
            n.left,
            n.left + (s.notes[n.part] ?? 0),
          ] as const,
      ),
    leads: line.notes.flatMap((n) =>
      n.lead ? [n.lead[1]] : [],
    ),
  }));

const WIDTHS = Array.from(
  { length: 21 },
  (_, i) => 240 + i * 11,
);
const LONG = [20, 60, 100, 140, 180, 220];

test.each([
  [[90, 160]],
  [[30, 34, 100]],
  [[140, 60, 130]],
  [[200, 50, 110, 100, 90]],
])(
  'parts %j: at any width and any note length, notes never overlap, leave the column or meet a lead line',
  (parts) => {
    const all = WIDTHS.flatMap((width) =>
      LONG.map((long) =>
        word(
          width,
          parts,
          parts.map((_, i) => (i % 2 ? long : 40)),
        ),
      ),
    );
    for (const s of all) {
      const rows = [...extents(s, 0), ...extents(s, 1)];
      for (const { notes } of rows)
        notes.forEach(([from, to], i) => {
          expect(from).toBeGreaterThanOrEqual(
            notes[i - 1]?.[1] ?? 0,
          );
          expect(to).toBeLessThanOrEqual(s.width + 0.01);
        });
      const crossed = extents(s, 0).some(
        ({ notes, leads }) =>
          leads.some((x) =>
            notes.some(
              ([from, to]) => from <= x && x <= to,
            ),
          ),
      );
      expect(crossed).toBe(false);
    }
  },
);

test('crowded notes are staggered, hopeless ones become a list', () => {
  const mode = (s: WordSizes) =>
    layoutWord(s).lines.map((l) => l.mode);
  expect(mode(word(412, [90, 160], [40, 40]))).toEqual([
    'row',
  ]);
  expect(
    mode(word(342, [140, 70, 130], [80, 170, 80])),
  ).toEqual(['stagger']);
  expect(mode(word(342, [90, 160], [300, 300]))).toEqual([
    'list',
  ]);
});

test('a long word shrinks to fit before it breaks between parts', () => {
  const fits = layoutWord(
    word(
      342,
      [200, 60, 120, 110, 100],
      [40, 20, 20, 40, 40],
    ),
  );
  expect(fits.lines.length).toBe(1);
  expect(fits.size).toBeCloseTo((66 * 342) / 590);
  const breaks = layoutWord(
    word(200, [300, 300], [40, 40]),
  );
  expect(breaks.lines.map((l) => [l.from, l.to])).toEqual([
    [0, 1],
    [1, 2],
  ]);
  for (const l of breaks.lines)
    for (const s of l.strokes)
      expect(s.x1).toBeLessThanOrEqual(200);
});

test('the conclusion follows the last note on its line, or takes its own', () => {
  const s = word(412, [90, 160], [40, 40], {
    conclusion: 80,
  });
  const [from = 0, to = 0] = layoutWord(s).arrow ?? [];
  expect(from).toBeGreaterThan(190);
  expect(to + 80).toBeLessThan(412);
  expect(layoutWord({ ...s, conclusion: 300 }).arrow).toBe(
    null,
  );
});

test('a word with one part and no note is left unmarked', () => {
  expect(
    layoutWord(word(412, [200], [null])).lines[0]?.strokes,
  ).toEqual([]);
});

test('the tree branches across when the words fit, and grows down when they do not', () => {
  const sizes = {
    root: 82,
    branches: [
      { label: 70, word: 110, current: false },
      { label: 70, word: 160, current: true },
    ],
  };
  expect(shapeTree({ ...sizes, width: 412 })).toMatchObject(
    {
      mode: 'across',
      size: 42,
    },
  );
  expect(shapeTree({ ...sizes, width: 320 }).mode).toBe(
    'down',
  );
});

test('the root lines up with the current branch when that one is near the middle', () => {
  const at = (ys: number[], current: number) =>
    rootAt(
      ys.map((y, i) => ({ y, current: i === current })),
    );
  expect(at([0, 110, 200], 1)).toBe(110);
  expect(at([0, 100, 200], 0)).toBe(100);
});

test('a label beside its branch clears the line', () => {
  for (const y of [-140, -50, 0, 50, 140]) {
    const { path, label, broken } = limb(
      [90, 0],
      [230, y],
      80,
      false,
    );
    expect(broken).toBe(false);
    for (let t = 0; t <= 1; t += 0.02) {
      const [px, py] = path(t);
      if (Math.abs(px - label[0]) < 40)
        expect(py - label[1]).toBeGreaterThan(14);
    }
  }
});

const PARTS: readonly WordPart[] = [
  { text: 'in', note: '在上面', role: 'prefix' },
  { text: 'cub', note: '躺', role: 'root' },
  { text: 'ate', note: '动词', role: 'suffix' },
];

test('notes before the root go on the limb, the rest after the word; the root is explained again only where its spelling differs', () => {
  const notes = (root: string) => {
    const { limb, word } = notesOf(PARTS, root);
    return [limb.map(spelled), word.map(spelled)];
  };
  expect(notes('cumb')).toEqual([['in-'], ['cub', '-ate']]);
  expect(notes('cub')).toEqual([['in-'], ['-ate']]);
  const kanji = [
    { text: '約', note: '约定' },
    { text: '束', role: 'root' as const },
  ];
  expect(notesOf(kanji, '束').limb.map(spelled)).toEqual([
    '約',
  ]);
});

test('colour follows the role, not the place; only a word with no roles takes turns', () => {
  const [prefix, root, suffix] = tones(PARTS);
  expect(new Set([prefix, root, suffix]).size).toBe(3);
  expect(tones(PARTS.slice(1))).toEqual([root, suffix]);
  const plain = tones([{ text: '約' }, { text: '束' }]);
  expect(new Set(plain).size).toBe(2);
  const joined = tones([
    { text: 'speed', role: 'root' },
    { text: 'o' },
    { text: 'meter', role: 'root' },
  ]);
  expect(joined[0]).toBe(joined[2]);
  expect(joined[1]).not.toBe(joined[0]);
});

test('sounds marked plain all look alike, and the one marked stands out', () => {
  const [a, b, long] = tones([
    { text: 'お', role: 'plain' },
    { text: 'い', role: 'plain' },
    { text: 'ー', role: 'marked' },
  ]);
  expect(a).toBe(b);
  expect(long).not.toBe(a);
});

test('the same stroke is drawn the same every time', () => {
  expect(underline(0, 120, 4, 6)).toBe(
    underline(0, 120, 4, 6),
  );
});
