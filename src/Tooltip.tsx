// 提示（Radix Tooltip）：鼠标停留或键盘聚焦时浮出的一句补充（图标按钮的名字、快捷键）。只放补充：触屏上没有悬停，
// 要紧的话写在页面上。墨色底、纸色字（反色），14px；不带箭头。每个提示自带 Provider，不要求页面先包一层。
import { Tooltip as T } from 'radix-ui';
import type { ReactNode } from 'react';
import { cn } from './cn.ts';
import { useLayer } from './layer.tsx';

export function Tooltip({
  content,
  children,
  side = 'top',
  open,
  container,
  className,
}: {
  content: ReactNode;
  /** 触发的那个元素（一个，能拿焦点）。 */
  children: ReactNode;
  side?: 'top' | 'right' | 'bottom' | 'left';
  /** 受控地开着（样本页展示用）。 */
  open?: boolean;
  container?: HTMLElement | null;
  className?: string;
}) {
  const layer = useLayer(container);
  return (
    <T.Provider delayDuration={400} skipDelayDuration={200}>
      <T.Root {...(open === undefined ? {} : { open })}>
        <T.Trigger asChild>{children}</T.Trigger>
        <T.Portal container={layer}>
          <T.Content
            side={side}
            sideOffset={6}
            collisionPadding={8}
            className={cn(
              'z-50 max-w-[280px] rounded-control bg-ink px-2.5 py-1.5 text-sm text-paper shadow-float origin-(--radix-tooltip-content-transform-origin) data-[state=delayed-open]:animate-pop data-[state=instant-open]:animate-fade motion-reduce:animate-none',
              className,
            )}
          >
            {content}
          </T.Content>
        </T.Portal>
      </T.Root>
    </T.Provider>
  );
}
