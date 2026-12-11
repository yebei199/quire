// 分隔线（Radix Separator）：一道 1px 细线。decorative（默认）不进读屏；分开两组意义不同的内容时给 decorative={false}。
import { Separator as S } from 'radix-ui';
import type { ComponentProps } from 'react';
import { cn } from './cn.ts';

export function Separator({
  className,
  orientation = 'horizontal',
  decorative = true,
  ...props
}: ComponentProps<typeof S.Root>) {
  return (
    <S.Root
      orientation={orientation}
      decorative={decorative}
      className={cn(
        'flex-none bg-line data-[orientation=horizontal]:h-px data-[orientation=horizontal]:w-full data-[orientation=vertical]:w-px data-[orientation=vertical]:self-stretch',
        className,
      )}
      {...props}
    />
  );
}
