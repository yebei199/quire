// 一列「挑一个」里的一行（播放器的倍速、字幕、放完……）：外观同菜单里的单选项（float.ts 的 ITEM，选上的前面打勾），
// 但它是普通按钮（aria-pressed），不要求外面是 Radix 的 Menu：同一列在宽屏的 Popover 与手机的贴底 Dialog 里都能放。
// 方向键不挑、Tab 走，挑了就关的一列不会因为挪一下焦点就选上（单选组 RadioGroup 的方向键是「挪到就选」）。
import { Check } from 'lucide-react';
import type { ComponentProps } from 'react';
import { cn } from './cn.ts';
import { INDICATOR, INSET, ITEM } from './float.ts';

export function OptionRow({
  pressed,
  className,
  children,
  type = 'button',
  ...props
}: Omit<ComponentProps<'button'>, 'aria-pressed'> & {
  pressed: boolean;
}) {
  return (
    <button
      type={type}
      aria-pressed={pressed}
      className={cn(
        ITEM,
        INSET,
        'focus-ring hover:bg-ink/8 focus-visible:bg-ink/8 active:bg-ink/10 aria-pressed:font-semibold disabled:cursor-not-allowed disabled:opacity-50',
        className,
      )}
      {...props}
    >
      <span className={INDICATOR}>
        {pressed && <Check className='text-accent' />}
      </span>
      {children}
    </button>
  );
}
