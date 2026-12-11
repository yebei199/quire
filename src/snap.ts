// 数值框的取值：夹到范围内、对齐步长，浮点误差按步长的小数位数截掉。

export interface Range {
  readonly min: number;
  readonly max: number;
  readonly step: number;
}

/** 步长有几位小数（0.05 → 2）。 */
export const decimals = (step: number): number =>
  String(step).split('.')[1]?.length ?? 0;

export function snap(v: number, r: Range): number {
  const steps = Math.round((v - r.min) / r.step);
  const clamped = Math.min(
    r.max,
    Math.max(r.min, steps * r.step + r.min),
  );
  return Number(clamped.toFixed(decimals(r.step)));
}

/** 框里打的字：是范围内的数就是规整后的值，打到一半的（空、越界、不是数）是 null，先不生效。 */
export function typed(
  text: string,
  r: Range,
): number | null {
  const v = Number(text);
  if (text.trim() === '' || !(v >= r.min && v <= r.max))
    return null;
  return snap(v, r);
}
