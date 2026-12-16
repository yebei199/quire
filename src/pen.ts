// 手写的笔画：一笔顺滑、有笔压的粗细与圆头（perfect-freehand 把带笔压的点变成轮廓）。给标记层用：词下的划线、箭头、
// 枝条。没有随机：同样的起止画出来永远一样。返回 SVG path 的 d，填色不描边。
import { getStroke } from 'perfect-freehand';

/** 一个点：x、y、笔压（0–1）。 */
type Point = readonly [number, number, number];
export type Spot = readonly [number, number];

/** 沿路取这么多个点：短到十几像素、长到几百像素都顺。 */
const STEPS = 24;
const ALONG = Array.from(
  { length: STEPS + 1 },
  (_, i) => i / STEPS,
);

function ink(points: readonly Point[], size: number) {
  const outline = getStroke(
    points.map((p) => [...p]),
    {
      size,
      thinning: 0.55,
      smoothing: 0.6,
      streamline: 0.4,
      simulatePressure: false,
      last: true,
    },
  );
  return `${outline
    .map(
      ([x, y], i) =>
        `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`,
    )
    .join('')}Z`;
}

/** 词下的一道：往下微微兜着，收笔略抬；起笔轻、中间重。 */
export function underline(
  x0: number,
  x1: number,
  y: number,
  size: number,
): string {
  const bow = Math.min(4, 1.5 + (x1 - x0) / 60);
  return ink(
    ALONG.map((t) => [
      x0 + (x1 - x0) * t,
      y + Math.sin(t * Math.PI) * bow - t * 1.5,
      0.35 +
        0.45 * Math.sin(Math.PI * Math.min(1, t * 1.25)),
    ]),
    size,
  );
}

/** 二次曲线：从 a 出发、朝 c 弯、到 b。 */
export const bend =
  (a: Spot, c: Spot, b: Spot) =>
  (t: number): Spot => {
    const u = 1 - t;
    return [
      u * u * a[0] + 2 * u * t * c[0] + t * t * b[0],
      u * u * a[1] + 2 * u * t * c[1] + t * t * b[1],
    ];
  };

/** 沿一条路画一笔；skip 里的点不落笔（给压在线上的字让位），断开的两截各自收成圆头。 */
export function trace(
  path: (t: number) => Spot,
  size: number,
  skip: (p: Spot) => boolean = () => false,
): string {
  const runs: Point[][] = [[]];
  // 让位时按四倍的密度取点，断口才贴着字。
  for (let i = 0; i <= STEPS * 4; i += 1) {
    const t = i / (STEPS * 4);
    const p = path(t);
    if (skip(p)) {
      if (runs.at(-1)?.length) runs.push([]);
    } else
      runs
        .at(-1)
        ?.push([
          p[0],
          p[1],
          0.4 + 0.3 * Math.sin(t * Math.PI),
        ]);
  }
  return runs
    .filter((r) => r.length > 3)
    .map((r) => ink(r, size))
    .join('');
}

/** 一支往右的箭头：杆加两笔头，尖在 x1。 */
export function arrow(
  x0: number,
  x1: number,
  y: number,
  size = 3,
): string {
  const tip: Spot = [x1, y];
  return [
    trace(
      bend([x0, y], [(x0 + x1) / 2, y + 0.8], tip),
      size,
    ),
    trace(
      bend([x1 - 9, y - 7], [x1 - 4, y - 3], tip),
      size,
    ),
    trace(
      bend([x1 - 9, y + 7], [x1 - 4, y + 4], tip),
      size,
    ),
  ].join('');
}
