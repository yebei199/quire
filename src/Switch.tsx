// 开关（Radix Switch，role=switch）：立刻生效的二选一（设置里的「开着 / 关着」）。要等「保存」才算的勾选用 Checkbox。
// 轨道 40×24：关着是淡墨色、开着是强调色，圆钮纸色；触屏上点得到的范围扩到 44px 高（伪元素，不改版式）。
import { Switch as S } from 'radix-ui';
import type { ComponentProps } from 'react';
import { cn } from './cn.ts';

export function Switch({
  className,
  ...props
}: ComponentProps<typeof S.Root>) {
  return (
    <S.Root
      className={cn(
        'focus-ring relative inline-flex h-6 w-10 flex-none cursor-pointer items-center rounded-full bg-ink-3/45 p-0.5 transition-colors duration-150 after:absolute after:-inset-x-1 after:-inset-y-2.5 hover:bg-ink-3/60 data-[state=checked]:bg-accent data-[state=checked]:hover:bg-accent/90 disabled:pointer-events-none disabled:opacity-45',
        className,
      )}
      {...props}
    >
      <S.Thumb className='block size-5 rounded-full bg-paper shadow-lift transition-transform duration-150 ease-snap data-[state=checked]:translate-x-4 motion-reduce:transition-none' />
    </S.Root>
  );
}
