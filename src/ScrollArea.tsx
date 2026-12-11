// 自己滚的一块（Radix ScrollArea）：浮层、侧栏里的长列表。滚动条细（6px）、淡墨色，悬停时深一点；
// 原生滚动照旧（键盘、触屏、读屏不受影响），只换了滚动条的样子。整页的滚动不用它。
import { ScrollArea as S } from 'radix-ui';
import type { ComponentProps } from 'react';
import { cn } from './cn.ts';

export function ScrollArea({
  className,
  children,
  label,
  ...props
}: ComponentProps<typeof S.Root> & {
  /** 能用键盘滚的区域要有名字。 */
  label?: string;
}) {
  return (
    <S.Root
      type='hover'
      className={cn('relative overflow-hidden', className)}
      {...props}
    >
      <S.Viewport
        tabIndex={0}
        aria-label={label}
        className='focus-ring size-full rounded-[inherit] overscroll-contain'
      >
        {children}
      </S.Viewport>
      <S.Scrollbar
        orientation='vertical'
        className='flex w-2.5 touch-none p-0.5 select-none'
      >
        <S.Thumb className='relative flex-1 rounded-full bg-ink/25 hover:bg-ink/40' />
      </S.Scrollbar>
    </S.Root>
  );
}
