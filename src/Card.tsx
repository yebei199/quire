// 纸片：米色桌面上的一张纸（条目、页头、筛选栏、设置的一节）。宽屏上 sheet 级圆角、四周露桌面；
// 手机上（sm 以下）贴边不圆、靠细线分隔。
// tone：sheet 是放在桌面上的纸（不描边、不投影，靠纸与桌面的色差），inset 是纸里再分出的一块（边栏色、细线框），
// float 是浮在内容上的一张（float 级的影，浮着的操作、贴底的条）。
import {
  cva,
  type VariantProps,
} from 'class-variance-authority';
import { Slot } from 'radix-ui';
import type { ComponentProps } from 'react';
import { cn } from './cn.ts';

const card = cva('text-ink', {
  variants: {
    tone: {
      sheet:
        'bg-paper max-sm:rounded-none max-sm:border-b max-sm:border-line sm:rounded-sheet',
      inset: 'rounded-control border border-line bg-margin',
      float:
        'rounded-sheet border border-line bg-paper shadow-float',
    },
    pad: {
      none: '',
      sm: 'p-3',
      md: 'p-4 sm:p-5',
      lg: 'p-5 sm:p-7',
    },
  },
  defaultVariants: { tone: 'sheet', pad: 'md' },
});

export function Card({
  tone,
  pad,
  asChild = false,
  className,
  ...props
}: ComponentProps<'div'> &
  VariantProps<typeof card> & { asChild?: boolean }) {
  const Comp = asChild ? Slot.Root : 'div';
  return (
    <Comp
      className={cn(card({ tone, pad }), className)}
      {...props}
    />
  );
}

/** 纸片的标题行：标题加右边的操作。 */
export function CardHeader({
  className,
  ...props
}: ComponentProps<'div'>) {
  return (
    <div
      className={cn(
        'mb-3 flex items-start justify-between gap-3',
        className,
      )}
      {...props}
    />
  );
}

export function CardTitle({
  className,
  ...props
}: ComponentProps<'h3'>) {
  return (
    <h3
      className={cn(
        'm-0 text-lg leading-snug font-semibold text-ink',
        className,
      )}
      {...props}
    />
  );
}
