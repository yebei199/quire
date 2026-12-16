// 词根树的排版（WordTree 用）：宽的横着分支（共同的部分在左，枝条往右散开），放不下就竖着（共同的部分在上，
// 枝条沿一根主干往下长）。纯计算：量好的宽度进来，排法、字号、枝条的路径出去。
import { bend, type Spot } from './pen.ts';

export interface TreeSizes {
  readonly width: number;
  /** 共同部分（连同它的注）的宽。 */
  readonly root: number;
  /** 每支：枝条上的字、词（当前的按大字、别的按小字量）、释义一行写完的宽。 */
  readonly branches: readonly {
    readonly label: number;
    readonly word: number;
    readonly current: boolean;
  }[];
}

/** 词的字号：当前的那支大，横着排时缩到 floor 还放不下就改竖着排。 */
export const WORD = {
  current: 42,
  floor: 30,
  other: 25,
} as const;
/** 枝条至少这么长才弯得好看；枝条上的字两头各要露出这么多线。 */
const REACH = 112;
const SHOW = 26;
/** 释义那一栏窄于这么多就读着费劲。 */
const READABLE = 150;
/** 竖着排时主干的位置与词离左边的距离。 */
const TRUNK = { x: 8, word: 46 } as const;

interface TreeShape {
  readonly mode: 'across' | 'down';
  /** 词那一栏从哪开始。 */
  readonly column: number;
  /** 当前词与别的词的字号。 */
  readonly size: number;
  readonly other: number;
}

export function shapeTree(s: TreeSizes): TreeShape {
  const label = Math.max(
    0,
    ...s.branches.map((b) => b.label),
  );
  const big = Math.max(
    0,
    ...s.branches
      .filter((b) => b.current)
      .map((b) => b.word),
  );
  const small = Math.max(
    0,
    ...s.branches
      .filter((b) => !b.current)
      .map((b) => b.word),
  );
  const currentSize = (room: number) =>
    Math.min(
      WORD.current,
      big ? (WORD.current * room) / big : WORD.current,
    );
  const column =
    s.root + Math.max(REACH, label + SHOW * 2) + 14;
  const room = s.width - column;
  if (
    room >= Math.max(READABLE, small) &&
    currentSize(room) >= WORD.floor
  )
    return {
      mode: 'across',
      column,
      size: currentSize(room),
      other: WORD.other,
    };
  const under = s.width - TRUNK.word;
  return {
    mode: 'down',
    column: TRUNK.word,
    size: currentSize(under),
    other: Math.min(
      WORD.other,
      small ? (WORD.other * under) / small : WORD.other,
    ),
  };
}

/** 共同的部分摆在多高：各支的正中；当前那支就在附近时和它齐平，那一笔就是直的。 */
export function rootAt(
  branches: readonly {
    readonly y: number;
    readonly current: boolean;
  }[],
): number {
  const ys = branches.map((b) => b.y);
  const middle = (Math.min(...ys) + Math.max(...ys)) / 2;
  const current = branches.find((b) => b.current)?.y;
  return current !== undefined &&
    Math.abs(current - middle) < 36
    ? current
    : middle;
}

interface Limb {
  readonly path: (t: number) => Spot;
  /** 枝条上的字的正中。 */
  readonly label: Spot;
  /** 字压在线上，线要给它让开。 */
  readonly broken: boolean;
}

/** 弯得够陡，字压在半路上才看得出线从它两头接过去。 */
const STEEP = 60;

/**
 * 横着的一支：从共同部分的右边出发，弯到词的左边。字写在哪：
 * - 最外面的陡枝：压在半路上，线给它让开；
 * - 别的（直的、平的、正在看的那支粗的、夹在中间的）：靠着词这一头写在线的上面，线不断。夹在中间的要是也写在半路，
 *   外面那支会从字上穿过去。
 */
export function limb(
  from: Spot,
  to: Spot,
  label: number,
  onLine: boolean,
): Limb {
  const dy = to[1] - from[1];
  const start: Spot = [
    from[0],
    from[1] + Math.max(-10, Math.min(10, dy / 5)),
  ];
  const path = bend(
    start,
    [from[0] + (to[0] - from[0]) * 0.28, to[1]],
    to,
  );
  if (onLine && label && Math.abs(dy) > STEEP)
    return { path, label: path(0.5), broken: true };
  // 直的一支写在正中。
  const left =
    Math.abs(dy) < 8
      ? (from[0] + to[0] - label) / 2
      : to[0] - label - 2;
  const over = Array.from({ length: 41 }, (_, i) =>
    path(i / 40),
  )
    .filter(([x]) => x >= left - 4)
    .map(([, y]) => y);
  return {
    path,
    label: [left + label / 2, Math.min(...over) - 17],
    broken: false,
  };
}

/** 竖着的一支：沿主干往下，到了词的高度拐过去。 */
export function offshoot(top: number, to: Spot) {
  const turn = Math.max(top, to[1] - 24);
  const corner = bend(
    [TRUNK.x, turn],
    [TRUNK.x + 1, to[1]],
    to,
  );
  const straight = turn - top;
  const share = straight / (straight + 44);
  return (t: number): Spot =>
    t < share
      ? [
          TRUNK.x + Math.sin((t / share) * Math.PI) * 0.8,
          top + (t / share) * straight,
        ]
      : corner((t - share) / (1 - share));
}
