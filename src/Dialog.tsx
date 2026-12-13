// 浮窗（Radix Dialog）：盖住页面、焦点锁在里面、Esc 与点遮罩关上、关上后焦点还给打开它的元素、开着时页面不滚。
// 四种摆法：center（宽屏正中一张纸，手机上占满整屏）、sheet（贴底的面板，手机上换页面、筛选；最高 88vh，
// 顶上一道 36×4 的抓手）、side（贴右边的一栏，440px 宽、满高：看着画面挑一样，如播放器的选集）与 panel（从右边滑进来的
// 一栏，宽到能读长文，size 定多宽、满高；手机上占满整屏：读一篇长文，列表留在原处）。panel 常配 Dialog 的
// modal={false}：没有遮罩，页面照常能滚、能点，Esc 照样关上；里面只有文字的 DialogBody 给 tabIndex={0}，键盘 Tab 得进去滚。关闭一律是右上角 44px 的 ×（名字给读屏）。
// 结构：DialogHeader（标题、可选的说明、右上角关闭）、DialogBody（自己滚，data-scroller）、DialogFooter（操作靠右；
// 面板里贴在底边）。标题一定要有（读屏念它）；不想显示就给 DialogTitle 加 sr-only。
import {
  cva,
  type VariantProps,
} from 'class-variance-authority';
import { X } from 'lucide-react';
import { Dialog as D } from 'radix-ui';
import type { ComponentProps, ReactNode } from 'react';
import { IconButton } from './Button.tsx';
import { cn } from './cn.ts';
import { useLayer } from './layer.tsx';

export const Dialog = D.Root;
export const DialogTrigger = D.Trigger;
export const DialogClose = D.Close;

const content = cva(
  'fixed z-50 flex flex-col bg-paper text-ink shadow-pop outline-none motion-reduce:animate-none',
  {
    variants: {
      place: {
        center:
          'inset-0 data-[state=open]:animate-fade sm:inset-auto sm:top-1/2 sm:left-1/2 sm:max-h-[min(88vh,960px)] sm:w-[calc(100vw-32px)] sm:-translate-x-1/2 sm:-translate-y-1/2 sm:rounded-sheet sm:data-[state=open]:animate-pop',
        sheet:
          'inset-x-0 bottom-0 max-h-[88vh] rounded-t-sheet pb-[env(safe-area-inset-bottom)] data-[state=open]:animate-rise sm:mx-auto sm:max-w-[640px]',
        side: 'inset-y-0 right-0 h-full w-full border-l border-line data-[state=open]:animate-fade sm:w-[440px]',
        panel:
          'inset-y-0 right-0 h-full w-full data-[state=open]:animate-slide sm:w-[calc(100vw-48px)] sm:border-l sm:border-line',
      },
      size: {
        sm: 'sm:max-w-[420px]',
        md: 'sm:max-w-[640px]',
        lg: 'sm:max-w-[960px]',
      },
    },
    defaultVariants: { place: 'center', size: 'md' },
  },
);

export function DialogContent({
  className,
  place,
  size,
  container,
  children,
  ...props
}: ComponentProps<typeof D.Content> &
  VariantProps<typeof content> & {
    container?: HTMLElement | null;
  }) {
  const layer = useLayer(container);
  return (
    <D.Portal container={layer}>
      <D.Overlay className='fixed inset-0 z-50 bg-black/40 data-[state=open]:animate-fade motion-reduce:animate-none' />
      <D.Content
        className={cn(content({ place, size }), className)}
        onOpenAutoFocus={(e) => {
          // 焦点放进主要滚动的那一栏（方向键、空格、PageDown 滚的是它），不落在右上角的关闭上。
          const body =
            e.currentTarget instanceof HTMLElement
              ? e.currentTarget.querySelector<HTMLElement>(
                  '[data-scroller]',
                )
              : null;
          if (!body) return;
          e.preventDefault();
          body.focus();
        }}
        {...props}
      >
        {place === 'sheet' && (
          <span
            aria-hidden
            className='mx-auto mt-2 block h-1 w-9 flex-none rounded-full bg-ink/20'
          />
        )}
        {children}
      </D.Content>
    </D.Portal>
  );
}

export function DialogHeader({
  title,
  description,
  closeLabel,
  className,
}: {
  title: ReactNode;
  description?: ReactNode;
  /** 关闭按钮的名字（按界面语言给）；不给就没有右上角的关闭。 */
  closeLabel?: string;
  className?: string;
}) {
  return (
    <div
      className={cn(
        'flex flex-none items-start gap-3 border-b border-line px-5 pt-4 pb-3',
        className,
      )}
    >
      <div className='min-w-0 flex-1'>
        <D.Title className='m-0 text-lg leading-snug font-semibold text-ink'>
          {title}
        </D.Title>
        {description !== undefined && (
          <D.Description className='m-0 mt-1 text-sm text-ink-3'>
            {description}
          </D.Description>
        )}
      </div>
      {closeLabel !== undefined && (
        <D.Close asChild>
          <IconButton
            label={closeLabel}
            size='lg'
            className='-mt-1.5 -mr-3'
          >
            <X />
          </IconButton>
        </D.Close>
      )}
    </div>
  );
}

export function DialogBody({
  className,
  ...props
}: ComponentProps<'div'>) {
  return (
    <div
      data-scroller
      tabIndex={-1}
      className={cn(
        'min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 py-4 text-base outline-none',
        className,
      )}
      {...props}
    />
  );
}

export function DialogFooter({
  className,
  ...props
}: ComponentProps<'div'>) {
  return (
    <div
      className={cn(
        'flex flex-none flex-wrap items-center justify-end gap-2 border-t border-line px-5 py-3',
        className,
      )}
      {...props}
    />
  );
}
