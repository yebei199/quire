// 占位：内容还没到时按它的样子先画淡墨色，慢慢明暗（减少动态时不动）。读屏由外层的 aria-busy 说「加载中」，占位本身不念。
// Skeleton 是一块（封面、头像），SkeletonLine 是一行字的位置：高是行高的 0.7、宽随要占的字数（ch），行内排、随正文的行高。
import type { ComponentProps } from 'react';
import { cn } from './cn.ts';

const SHADE = 'bg-ink/9 motion-safe:animate-shimmer';

export function Skeleton({
  className,
  ...props
}: ComponentProps<'div'>) {
  return (
    <div
      aria-hidden
      className={cn(SHADE, 'rounded-control', className)}
      {...props}
    />
  );
}

export function SkeletonLine({
  chars,
  className,
}: {
  /** 占几个字宽。 */
  chars: number;
  className?: string;
}) {
  return (
    <span
      aria-hidden
      style={{ width: `${chars}ch` }}
      className={cn(
        SHADE,
        'inline-block h-[0.7lh] max-w-full rounded-sm align-middle',
        className,
      )}
    />
  );
}
