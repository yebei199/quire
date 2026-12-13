// 范围滑条（Radix Slider，两个钮）：在一段里挑出起止，如在存下的一段声音里微调入点出点。拖着时 onValueChange 一直报，
// 松手（或键盘改完）才 onValueCommit 一次：要存的事放在 commit 里。两个钮各有名字（读屏念「入点」「出点」），
// 方向键按 step 走，PageUp/PageDown 走十步；两钮之间至少隔 minGap（按 step 取整）。
// 轨道 6px 高，选中的一段是强调色；钮 20px 圆，触屏上点得到的范围扩到 44px（伪元素，不改版式）。
import { Slider } from 'radix-ui';
import { cn } from './cn.ts';

export type RangeValue = readonly [number, number];

export function RangeSlider({
  value,
  min,
  max,
  step = 0.1,
  minGap = 0,
  onValueChange,
  onValueCommit,
  thumbLabels,
  disabled,
  className,
}: {
  value: RangeValue;
  min: number;
  max: number;
  step?: number;
  /** 起止至少隔多少（与 value 同单位）。 */
  minGap?: number;
  onValueChange: (v: RangeValue) => void;
  /** 松手、键盘改完时报一次。 */
  onValueCommit?: (v: RangeValue) => void;
  /** 两个钮的名字（按界面语言给）。 */
  thumbLabels: readonly [string, string];
  disabled?: boolean;
  className?: string;
}) {
  const pair = (v: number[]): RangeValue => [
    v[0] ?? value[0],
    v[1] ?? value[1],
  ];
  return (
    <Slider.Root
      className={cn(
        'relative flex h-11 w-full touch-none items-center select-none data-disabled:opacity-45',
        className,
      )}
      value={[...value]}
      min={min}
      max={max}
      step={step}
      minStepsBetweenThumbs={Math.ceil(minGap / step)}
      disabled={disabled}
      onValueChange={(v) => onValueChange(pair(v))}
      {...(onValueCommit
        ? {
            onValueCommit: (v: number[]) =>
              onValueCommit(pair(v)),
          }
        : {})}
    >
      <Slider.Track className='relative h-1.5 grow overflow-hidden rounded-full bg-ink-3/30'>
        <Slider.Range className='absolute h-full bg-accent' />
      </Slider.Track>
      {thumbLabels.map((label) => (
        <Slider.Thumb
          key={label}
          aria-label={label}
          className='focus-ring relative block size-5 cursor-grab rounded-full border-2 border-accent bg-paper shadow-lift after:absolute after:-inset-3 active:cursor-grabbing'
        />
      ))}
    </Slider.Root>
  );
}
