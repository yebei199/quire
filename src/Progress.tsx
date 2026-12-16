// 细进度条（Radix Progress）：一件有头有尾的事走到哪（第几个、看了多少）。不知道还要多久的用 Spinner。
// 条的颜色是字色（默认书签带的赭色），换色给 className='text-accent'；粗细给 h-。旁边最好写着数，不单靠条的长短。
import { Progress as P } from 'radix-ui';
import { cn } from './cn.ts';

export function Progress({
  label,
  value,
  max = 100,
  valueText,
  className,
}: {
  /** 这是什么的进度（读屏念）。 */
  label: string;
  /** 走到哪：0 到 max，出了界按界算。 */
  value: number;
  max?: number;
  /** 读屏念的进度（「第 3 个，共 12 个」）；不给念百分比。 */
  valueText?: string;
  className?: string;
}) {
  const at = Math.min(max, Math.max(0, value));
  const percent = Math.round((at / max) * 100);
  return (
    <P.Root
      aria-label={label}
      value={at}
      max={max}
      getValueLabel={() => valueText ?? `${percent}%`}
      className={cn(
        'block h-1 w-full overflow-hidden rounded-full bg-ink/10 text-ribbon',
        className,
      )}
    >
      <P.Indicator
        className='block h-full origin-left rounded-full bg-current transition-[width] duration-200 ease-snap motion-reduce:transition-none'
        style={{ width: `${(at / max) * 100}%` }}
      />
    </P.Root>
  );
}
