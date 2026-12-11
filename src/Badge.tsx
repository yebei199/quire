// 标签与胶囊。
// Badge：只读的一小枚（类型「直播」、状态「已暂停」、没读过的条数），不能点。tone 分 neutral、accent、ok、warn、bad，
// 淡底加同色相的字（字在淡底上够 4.5:1）；count 是强调色实底的圆角数字（未读数）。字 14px，不再小。
// Note：一句只读的说明块（「读过」「原内容已删除…」），边栏色底、ink-2 字、control 圆角，能折行。
// Pill：可按下的一枚（筛选的值）：没按是细线框，按下（aria-pressed）是强调色淡底、强调色字与框（control.ts 的 PRESSED）。
// 给了 onRemove 的是去得掉的一个值（选上的人）：值不是状态，边栏色底、墨色字，带一个 ×。
import {
  cva,
  type VariantProps,
} from 'class-variance-authority';
import { X } from 'lucide-react';
import type { ComponentProps, ReactNode } from 'react';
import { cn } from './cn.ts';
import { DISABLED, HEIGHT, PRESSED } from './control.ts';

const badge = cva(
  'inline-flex h-6 flex-none items-center gap-1 rounded-full px-2 text-sm leading-none whitespace-nowrap',
  {
    variants: {
      tone: {
        neutral: 'bg-ink/7 text-ink-2',
        accent: 'bg-accent/12 text-accent',
        ok: 'bg-ok/12 text-ok',
        warn: 'bg-warn/12 text-warn',
        bad: 'bg-bad/12 text-bad',
        count:
          'min-w-6 justify-center bg-accent px-1.5 font-semibold text-paper tabular-nums',
      },
    },
    defaultVariants: { tone: 'neutral' },
  },
);

export function Badge({
  tone,
  className,
  ...props
}: ComponentProps<'span'> & VariantProps<typeof badge>) {
  return (
    <span
      className={cn(badge({ tone }), className)}
      {...props}
    />
  );
}

export function Note({
  className,
  ...props
}: ComponentProps<'p'>) {
  return (
    <p
      className={cn(
        'm-0 rounded-control bg-margin px-3 py-2 text-sm text-ink-2',
        className,
      )}
      {...props}
    />
  );
}

const PILL = `focus-ring inline-flex flex-none cursor-pointer items-center gap-2 rounded-full border border-line px-4 text-base whitespace-nowrap text-ink-2 transition-colors duration-150 select-none not-disabled:hover:border-ink-3/60 not-disabled:hover:text-ink ${PRESSED} ${DISABLED} ${HEIGHT.md}`;

export function Pill({
  pressed,
  onPressedChange,
  onRemove,
  removeLabel,
  disabled = false,
  children,
  className,
}: {
  /** 按下着；不给就是一枚只有 × 的（onRemove）。 */
  pressed?: boolean;
  onPressedChange?: (pressed: boolean) => void;
  /** 去掉这一枚（选上的人）；与 removeLabel 一起给。 */
  onRemove?: () => void;
  /** × 的名字（如「去掉 某某」）。 */
  removeLabel?: string;
  /** 停用（按不下、去不掉；如正在存）。 */
  disabled?: boolean;
  children: ReactNode;
  className?: string;
}) {
  if (onRemove)
    return (
      <span
        className={cn(
          'inline-flex h-control flex-none items-center gap-1 rounded-full border border-line bg-margin pr-1 pl-4 text-base text-ink pointer-coarse:h-control-lg',
          className,
        )}
      >
        {children}
        <button
          type='button'
          aria-label={removeLabel}
          disabled={disabled}
          onClick={onRemove}
          className={`focus-ring inline-flex size-8 cursor-pointer items-center justify-center rounded-full text-ink-2 not-disabled:hover:bg-ink/8 not-disabled:hover:text-ink not-disabled:active:bg-ink/12 ${DISABLED}`}
        >
          <X className='size-4' />
        </button>
      </span>
    );
  return (
    <button
      type='button'
      aria-pressed={pressed}
      disabled={disabled}
      onClick={() => onPressedChange?.(!pressed)}
      className={cn(PILL, className)}
    >
      {children}
    </button>
  );
}
