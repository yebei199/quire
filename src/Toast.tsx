// 轻提示（Radix Toast）：做完一件事后的一句回执（「已复制」「已排进 3 条」「没存上：网络断了」），几秒后自己收起，
// 不抢焦点；读屏以 status 念（出错的 bad 以 alert）。宽屏在视口底边正中，手机上贴底占满宽；能横划掉。
// 页面挂一个 Toaster，各处调 toast()（toasts.ts）。
import { CircleAlert, CircleCheck, X } from 'lucide-react';
import { Toast as T } from 'radix-ui';
import { useSyncExternalStore } from 'react';
import { cn } from './cn.ts';
import { type ToastItem, toasts } from './toasts.ts';

const TONE = {
  neutral: '',
  ok: 'text-ok',
  bad: 'text-bad',
} as const;

function One({
  item,
  closeLabel,
}: {
  item: ToastItem;
  closeLabel: string;
}) {
  const Icon =
    item.tone === 'bad'
      ? CircleAlert
      : item.tone === 'ok'
        ? CircleCheck
        : null;
  return (
    <T.Root
      type={
        item.tone === 'bad' ? 'foreground' : 'background'
      }
      duration={item.duration}
      onOpenChange={(open) => {
        if (!open) toasts.dismiss(item.id);
      }}
      className='pointer-events-auto flex w-full items-start gap-3 rounded-float border border-line bg-paper py-3 pr-2 pl-4 text-ink shadow-pop data-[state=open]:animate-pop data-[swipe=move]:translate-x-(--radix-toast-swipe-move-x) data-[swipe=end]:animate-fade data-[swipe=cancel]:translate-x-0 data-[swipe=cancel]:transition-transform motion-reduce:animate-none'
    >
      {Icon && (
        <Icon
          aria-hidden
          className={cn(
            'mt-0.5 size-5 flex-none',
            TONE[item.tone],
          )}
        />
      )}
      <div className='min-w-0 flex-1 py-0.5'>
        <T.Title className='text-base font-semibold'>
          {item.title}
        </T.Title>
        {item.description !== undefined && (
          <T.Description className='mt-0.5 text-sm text-ink-2'>
            {item.description}
          </T.Description>
        )}
      </div>
      {item.action && (
        <T.Action
          altText={item.action.label}
          onClick={item.action.run}
          className='focus-ring h-control-sm flex-none cursor-pointer rounded-full px-3 text-sm font-semibold text-accent hover:bg-accent/10 pointer-coarse:h-control-lg'
        >
          {item.action.label}
        </T.Action>
      )}
      <T.Close
        aria-label={closeLabel}
        className='focus-ring inline-flex size-control-sm flex-none cursor-pointer items-center justify-center rounded-full text-ink-3 hover:bg-ink/6 hover:text-ink pointer-coarse:size-control-lg'
      >
        <X className='size-4' />
      </T.Close>
    </T.Root>
  );
}

export function Toaster({
  label,
  closeLabel,
}: {
  /** 提示区的名字（读屏，如「通知」）。 */
  label: string;
  closeLabel: string;
}) {
  const items = useSyncExternalStore(
    toasts.subscribe,
    toasts.list,
    toasts.list,
  );
  return (
    <T.Provider swipeDirection='right' label={label}>
      {items.map((item) => (
        <One
          key={item.id}
          item={item}
          closeLabel={closeLabel}
        />
      ))}
      <T.Viewport className='pointer-events-none fixed inset-x-0 bottom-0 z-[60] m-0 flex list-none flex-col items-stretch gap-2 p-3 pb-[max(12px,env(safe-area-inset-bottom))] outline-none sm:left-1/2 sm:w-[420px] sm:-translate-x-1/2 sm:p-4' />
    </T.Provider>
  );
}
