// 拆词的排版（WordParts 用）：量好的宽度进来，字号、分行、每段的划线与小注的位置出去。纯计算，不碰 DOM。
//
// 词不断开：放不下先缩字号，缩到下限还放不下才在段与段之间折行。小注居中写在自己那段下面，三种排法依次试：
// - row：一行排开，挤了就互相让开，但不能让到别的段底下去；
// - stagger：一上一下错开，下面那行的用一根细线接到自己那段；
// - list：一段一行，写着段与注，注多长都行。
// 不管哪种，小注都不重叠、不出界。

export interface WordSizes {
  /** 能用的宽。 */
  readonly width: number;
  /** 下面这些是在这个字号（px）量的。 */
  readonly base: number;
  readonly parts: readonly {
    readonly left: number;
    readonly width: number;
  }[];
  /** 各段小注一行写完的宽；没有注是 null。 */
  readonly notes: readonly (number | null)[];
  /** 词右边的补充（读音）与末尾那句结论的宽；没有是 null。 */
  readonly aside: number | null;
  readonly conclusion: number | null;
}

interface PlacedNote {
  readonly part: number;
  readonly left: number;
  /** 第几行（0 起）；1 是 stagger 的下面那行。 */
  readonly tier: 0 | 1;
  /** 下面那行的：细线从哪（自己那段正中）经过哪（上面那行的空当）到哪（注的上沿）。 */
  readonly lead?: readonly [number, number, number];
}

export interface WordLine {
  /** 这一行是第几段到第几段（不含）。 */
  readonly from: number;
  readonly to: number;
  /** 各段划线的起止，按行首为 0。 */
  readonly strokes: readonly {
    readonly part: number;
    readonly x0: number;
    readonly x1: number;
  }[];
  readonly mode: 'row' | 'stagger' | 'list';
  /** list 时是空的。 */
  readonly notes: readonly PlacedNote[];
}

interface WordLayout {
  readonly size: number;
  /** 补充跟在词右边；否则写在词上面。 */
  readonly asideBeside: boolean;
  readonly lines: readonly WordLine[];
  /** 箭头的起止，接在最后一行小注后面；null 是另起一行。 */
  readonly arrow: readonly [number, number] | null;
}

/** 词缩到这么小还放不下才折行。 */
const FLOOR = 34;
const NOTE_GAP = 14;
const ASIDE_GAP = 20;
/** 箭头：离注多远、最短最长、离结论多远。 */
export const ARROW = {
  before: 16,
  min: 30,
  max: 72,
  after: 12,
} as const;

interface Item {
  readonly centre: number;
  readonly width: number;
}

/**
 * 一行里各占一段、不重叠、不出界、尽量靠近各自的正中：减掉前面几个占的宽以后，问题变成找最近的不降数列
 * （保序回归），再夹进两头。放不下返回 null。
 */
export function spread(
  items: readonly Item[],
  width: number,
  gap: number,
): number[] | null {
  let used = 0;
  const before = items.map((i) => {
    const at = used;
    used += i.width + gap;
    return at;
  });
  const room = width - (used - gap);
  if (room < 0) return null;
  const blocks: { sum: number; n: number }[] = [];
  items.forEach((item, i) => {
    let last = {
      sum: item.centre - item.width / 2 - (before[i] ?? 0),
      n: 1,
    };
    for (
      let prev = blocks.at(-1);
      prev && prev.sum / prev.n > last.sum / last.n;
      prev = blocks.at(-1)
    ) {
      blocks.pop();
      last = {
        sum: prev.sum + last.sum,
        n: prev.n + last.n,
      };
    }
    blocks.push(last);
  });
  return blocks
    .flatMap(({ sum, n }) =>
      Array<number>(n).fill(
        Math.min(room, Math.max(0, sum / n)),
      ),
    )
    .map((x, i) => x + (before[i] ?? 0));
}

type Part = Item & { readonly part: number };
interface Noted extends Part {
  /** 这一段字的左右。 */
  readonly x0: number;
  readonly x1: number;
}

/** 注还在自己那段底下：盖着那段的正中，或自己的正中在那段里。 */
const under = (n: Noted, left: number) => {
  const centre = left + n.width / 2;
  return (
    (left <= n.centre && n.centre <= left + n.width) ||
    (n.x0 <= centre && centre <= n.x1)
  );
};

function row(
  notes: readonly Noted[],
  width: number,
): PlacedNote[] | null {
  const at = spread(notes, width, NOTE_GAP);
  if (!at?.every((x, i) => notes[i] && under(notes[i], x)))
    return null;
  return notes.map((n, i) => ({
    part: n.part,
    left: at[i] ?? 0,
    tier: 0,
  }));
}

/** 细线在上面那行里也占一小格，上面的注给它让路。它只能歪一点点：绕着走的线比一段一行更难认。 */
const LEAD = 4;
const LEAN = 8;

function stagger(
  notes: readonly Noted[],
  width: number,
): PlacedNote[] | null {
  const isLow = (i: number) => i % 2 === 1;
  const top = spread(
    notes.map((n, i) =>
      isLow(i) ? { ...n, width: LEAD } : n,
    ),
    width,
    NOTE_GAP / 2,
  );
  const lower = spread(
    notes.filter((_, i) => isLow(i)),
    width,
    NOTE_GAP,
  );
  if (!top || !lower) return null;
  const placed = notes.map((n, i): PlacedNote => {
    const x = top[i] ?? 0;
    if (!isLow(i))
      return { part: n.part, left: x, tier: 0 };
    const left = lower[(i - 1) / 2] ?? 0;
    const gap = x + LEAD / 2;
    const end = Math.min(
      left + n.width - 6,
      Math.max(left + 6, gap),
    );
    return {
      part: n.part,
      left,
      tier: 1,
      lead: [n.centre, gap, end],
    };
  });
  return placed.every((p, i) =>
    p.lead
      ? Math.abs(p.lead[1] - p.lead[0]) <= LEAN &&
        Math.abs(p.lead[2] - p.lead[1]) <= LEAN
      : notes[i] && under(notes[i], p.left),
  )
    ? placed
    : null;
}

/** 段与段按宽折行；一段自己比一行宽时字号已经缩到放得下。 */
function breakLines(
  parts: WordSizes['parts'],
  width: number,
  scale: number,
): [number, number][] {
  const lines: [number, number][] = [];
  let from = 0;
  parts.forEach((p, i) => {
    const start = parts[from]?.left ?? 0;
    const end = (p.left + p.width - start) * scale;
    if (i > from && end > width + 0.5) {
      lines.push([from, i]);
      from = i;
    }
  });
  lines.push([from, parts.length]);
  return lines;
}

export function layoutWord(s: WordSizes): WordLayout {
  const { width, base, parts } = s;
  const last = parts.at(-1);
  const natural = last ? last.left + last.width : 0;
  const widest = Math.max(1, ...parts.map((p) => p.width));
  const size = Math.min(
    base,
    Math.max(FLOOR, (base * width) / Math.max(1, natural)),
    (base * width) / widest,
  );
  const scale = size / base;

  const lines = breakLines(parts, width, scale).map(
    ([from, to]): WordLine => {
      const start = parts[from]?.left ?? 0;
      const spans = parts.slice(from, to).map((p, i) => ({
        part: from + i,
        x0: (p.left - start) * scale,
        x1: (p.left - start + p.width) * scale,
      }));
      const notes = spans.flatMap((p): Noted[] => {
        const w = s.notes[p.part];
        return w == null
          ? []
          : [
              {
                ...p,
                centre: (p.x0 + p.x1) / 2,
                width: w,
              },
            ];
      });
      // 一个没拆开、也没有注的词，底下没什么可标。
      const marked = parts.length > 1 || notes.length > 0;
      const strokes = marked
        ? spans.map((p, i) => ({
            part: p.part,
            x0: p.x0 + (i ? 3 : 1),
            x1: p.x1 - (i < spans.length - 1 ? 3.5 : 1),
          }))
        : [];
      const flat = row(notes, width);
      if (flat)
        return {
          from,
          to,
          strokes,
          mode: 'row',
          notes: flat,
        };
      const tiers = stagger(notes, width);
      if (tiers)
        return {
          from,
          to,
          strokes,
          mode: 'stagger',
          notes: tiers,
        };
      return { from, to, strokes, mode: 'list', notes: [] };
    },
  );

  return {
    size,
    asideBeside:
      s.aside !== null &&
      lines.length === 1 &&
      natural * scale + ASIDE_GAP + s.aside <= width,
    lines,
    arrow: arrowAfter(s, lines.at(-1)),
  };
}

function arrowAfter(
  s: WordSizes,
  line: WordLine | undefined,
): readonly [number, number] | null {
  const end = line?.notes.at(-1);
  if (s.conclusion === null || !end || line?.mode !== 'row')
    return null;
  const from =
    end.left + (s.notes[end.part] ?? 0) + ARROW.before;
  const room = s.width - from - ARROW.after - s.conclusion;
  return room < ARROW.min
    ? null
    : [from, from + Math.min(ARROW.max, room)];
}
