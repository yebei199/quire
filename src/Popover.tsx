// 浮层（Radix Popover）：贴着按钮弹出的一块自由内容（筛选、说明、表单），不是一列命令（那是 Menu）。
// 焦点进浮层、Esc 与点外面关上、焦点还给按钮；外观同菜单（float.ts）。
import { Popover as P } from 'radix-ui';
import type { ComponentProps } from 'react';
import { cn } from './cn.ts';
import { FLOAT } from './float.ts';
import { useLayer } from './layer.tsx';

export const Popover = P.Root;
export const PopoverTrigger = P.Trigger;
export const PopoverAnchor = P.Anchor;
export const PopoverClose = P.Close;

export function PopoverContent({
  className,
  container,
  sideOffset = 6,
  align = 'start',
  ...props
}: ComponentProps<typeof P.Content> & {
  container?: HTMLElement | null;
}) {
  const layer = useLayer(container);
  return (
    <P.Portal container={layer}>
      <P.Content
        sideOffset={sideOffset}
        align={align}
        collisionPadding={8}
        className={cn(
          FLOAT,
          'w-[min(360px,calc(100vw-16px))] p-4 text-base',
          className,
        )}
        {...props}
      />
    </P.Portal>
  );
}
