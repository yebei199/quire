// 荧光笔刷底的排版（Brushed 用）：一段文字量出来的一块块矩形进来，每行一笔的左右、高低、粗细出去。纯计算，不碰 DOM。

export interface Box {
  readonly left: number;
  readonly right: number;
  readonly top: number;
  readonly bottom: number;
}

/** 这段字的字体：字号、行高，一行字的矩形有多高、基线在其中多深。 */
export interface Type {
  readonly size: number;
  readonly pitch: number;
  readonly height: number;
  readonly ascent: number;
  /** 方块字为主：字身比西文高，笔的正中也高一些。 */
  readonly square: boolean;
}

export interface Sweep {
  /** 一头到哪，圆头多长。 */
  readonly from: readonly [x: number, cap: number];
  readonly to: readonly [x: number, cap: number];
  readonly y: number;
  readonly size: number;
}

/** 都按字号：笔多粗；旁边没有字时两头多出多少。 */
const PEN = 1.125;
const SPARE = 0.42;
/** 笔最粗到行高的这么多，不刷到上下行的字上。 */
const WITHIN = 0.9;
/** 笔的正中在基线以上多高：西文从小写字母的顶刷到下伸部以下，方块字刷在字身正中偏下。 */
const RISE = { latin: 0.13, square: 0.3 } as const;

const middle = (b: Box) => (b.top + b.bottom) / 2;

/** 同一行：一块的正中落在另一块的上下之间。 */
const sameLine = (a: Box, b: Box) =>
  (middle(a) > b.top && middle(a) < b.bottom) ||
  (middle(b) > a.top && middle(b) < a.bottom);

/** 按先后给的矩形归成一行一行。 */
function linesOf(
  boxes: readonly Box[],
): readonly (readonly Box[])[] {
  const lines: Box[][] = [];
  for (const b of boxes) {
    const last = lines.at(-1);
    const before = last?.at(-1);
    if (last && before && sameLine(before, b)) last.push(b);
    else lines.push([b]);
  }
  return lines;
}

/**
 * 每行一笔。before、after 是紧挨在这段前后的字（别的句子），同一行上有它就只刷到空当的一小半，不碰它；edge 是左右
 * 最远到哪（视口边）。
 */
export function sweeps(
  boxes: readonly Box[],
  type: Type,
  around: {
    readonly before: Box | null;
    readonly after: Box | null;
    readonly edge: readonly [number, number];
  },
): readonly Sweep[] {
  const size = Math.min(
    type.size * PEN,
    type.pitch * WITHIN,
  );
  const spare = type.size * SPARE;
  const spareTo = (gap: number) =>
    Math.max(0, Math.min(spare, gap * 0.4));
  const { before, after, edge } = around;
  return linesOf(boxes).map((line) => {
    const left = Math.min(...line.map((b) => b.left));
    const right = Math.max(...line.map((b) => b.right));
    const [first] = line;
    const own = (b: Box | null) =>
      b && first && sameLine(b, first) ? b : null;
    const prev = own(before);
    const next = own(after);
    const out = [
      Math.min(
        prev ? spareTo(left - prev.right) : spare,
        Math.max(0, left - edge[0]),
      ),
      Math.min(
        next ? spareTo(next.left - right) : spare,
        Math.max(0, edge[1] - right),
      ),
    ] as const;
    // 圆头伸进字里一点点，免得平着切在字边上。
    const cap = (o: number) =>
      Math.min(size / 2, o + size * 0.16);
    // 一行里混着别的字号时，按和正文最像的那块定基线。
    const like = line.reduce((best, b) =>
      Math.abs(b.bottom - b.top - type.height) <
      Math.abs(best.bottom - best.top - type.height)
        ? b
        : best,
    );
    const baseline =
      like.top +
      (like.bottom - like.top) *
        (type.ascent / type.height || 0);
    return {
      from: [left - out[0], cap(out[0])],
      to: [right + out[1], cap(out[1])],
      y:
        baseline -
        type.size *
          (type.square ? RISE.square : RISE.latin),
      size,
    };
  });
}
