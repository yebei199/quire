// 分段：筛同一列表的一组互斥选项（「未看 / 看过的 / 全部」、排序、时间范围），连成一条胶囊：
// 淡墨色的槽、细线框，选中的那段是浮起的纸（纸色底、墨色字、lift 级的影加一圈淡墨线：深色下纸比槽暗，靠这圈线分出来），
// 不用纯墨色反色。换视图用 Tabs。
// 语义是单选组（Radix RadioGroup：role=radiogroup，方向键换段并选上），名字（legend）给读屏。
// 高同控件那一档（默认 40，sm 32，触屏 44）。layout=wrap 是手机筛选面板里的摆法：组名一行，每段一枚能折行的胶囊，
// 选上的同按下的 Pill（强调色淡底、字与框，control.ts 的 CHECKED）。layout=scroll 是同样的胶囊排成一行，窄屏（lg 以下）横着滑、
// 不折成一大片（几十个标签、集数分段），宽屏照样折行。
// 一段可带 meta：note 是名字后一句低调的旁注（「上次放不了」），hint 是悬停的说明，disabled 单独停用这一段（虚线框，hint 写为什么）。
import { RadioGroup as R } from 'radix-ui';
import { useId } from 'react';
import { cn } from './cn.ts';
import {
  CHECKED,
  DISABLED,
  HEIGHT,
  type Size,
} from './control.ts';

const SEGMENT = `focus-ring flex flex-none cursor-pointer items-center justify-center rounded-full whitespace-nowrap text-ink-2 transition-[background-color,color,box-shadow] duration-150 select-none ${DISABLED}`;

/** 一段的补充：旁注、悬停说明、单独停用。 */
export interface SegmentMeta {
  readonly note?: string;
  readonly hint?: string;
  readonly disabled?: boolean;
}

const ROW = {
  bar: 'flex w-fit max-w-full overflow-x-auto rounded-full border border-line bg-ink/6 p-0.5 [scrollbar-width:none]',
  wrap: 'flex flex-wrap gap-2',
  scroll:
    'flex gap-2 overflow-x-auto pb-1 max-lg:flex-nowrap lg:flex-wrap',
} as const;

/** 段在槽里：槽的细线与 2px 内边距占掉 6px，整条仍是控件的那一档高。 */
const INNER = {
  sm: 'h-[calc(var(--spacing-control-sm)-6px)] px-3 text-sm pointer-coarse:h-[calc(var(--spacing-control-lg)-6px)]',
  md: 'h-[calc(var(--spacing-control)-6px)] px-4 text-base pointer-coarse:h-[calc(var(--spacing-control-lg)-6px)]',
  lg: 'h-[calc(var(--spacing-control-lg)-6px)] px-4 text-base',
} as const;

export function Segmented<T extends string>({
  legend,
  options,
  value,
  onValueChange,
  size = 'md',
  layout = 'bar',
  disabled = false,
  hideLegend = false,
  className,
}: {
  /** 这一组叫什么（读屏念；wrap 时写在上面）。 */
  legend: string;
  options: ReadonlyArray<
    readonly [T, string] | readonly [T, string, SegmentMeta]
  >;
  value: T;
  onValueChange: (v: T) => void;
  size?: Size;
  layout?: keyof typeof ROW;
  disabled?: boolean;
  /** wrap、scroll 时组名也只给读屏：旁边已经写着（筛选条左边一列的组名）。 */
  hideLegend?: boolean;
  className?: string;
}) {
  const wrap = layout !== 'bar';
  const id = useId();
  return (
    <div className={cn('min-w-0', className)}>
      <span
        id={id}
        className={
          wrap && !hideLegend
            ? 'mb-2 block text-sm text-ink-3'
            : 'sr-only'
        }
      >
        {legend}
      </span>
      <R.Root
        aria-labelledby={id}
        value={value}
        disabled={disabled}
        orientation='horizontal'
        onValueChange={(v) => onValueChange(v as T)}
        className={ROW[layout]}
      >
        {options.map(([v, label, meta]) => (
          <R.Item
            key={v}
            value={v}
            disabled={meta?.disabled}
            title={meta?.hint}
            className={cn(
              SEGMENT,
              wrap
                ? `${HEIGHT.md} gap-2 border border-line px-4 text-base not-disabled:hover:border-ink-3/60 not-disabled:hover:text-ink data-[disabled]:border-dashed ${CHECKED}`
                : `${INNER[size]} not-disabled:hover:text-ink data-[state=checked]:bg-paper data-[state=checked]:text-ink data-[state=checked]:shadow-lift data-[state=checked]:ring-1 data-[state=checked]:ring-ink/12`,
            )}
          >
            {label}
            {meta?.note !== undefined && (
              <span className='text-sm opacity-80'>
                {meta.note}
              </span>
            )}
          </R.Item>
        ))}
      </R.Root>
    </div>
  );
}
