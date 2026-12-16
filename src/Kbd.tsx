// 键帽：控件上写着的快捷键（「保存 S」），或说明里的一个键。描边跟着字色走，放在实底按钮、纸、边栏上都看得清。
// 有鼠标、触控板的设备（当作有键盘）才显示，触屏上不占地方；帮助页要一直显示就给 className='inline-flex'。
// 默认不念（否则按钮的名字成了「保存 S」）：读屏要的写在控件的 aria-keyshortcuts 上；键帽自己就是内容时给 aria-hidden={false}。
import type { ComponentProps } from 'react';
import { cn } from './cn.ts';

const LOOK = {
  cap: 'h-[22px] min-w-[22px] justify-center rounded-tight border border-current/40 px-1.5 font-sans font-medium',
  plain: 'font-mono opacity-75',
} as const;

export function Kbd({
  look = 'cap',
  className,
  ...props
}: ComponentProps<'kbd'> & {
  /** cap 画成键帽；plain 只是一个淡一点的等宽字母，给一排安静的操作用。 */
  look?: keyof typeof LOOK;
}) {
  return (
    <kbd
      aria-hidden
      className={cn(
        'hidden items-center text-sm leading-none pointer-fine:inline-flex',
        LOOK[look],
        className,
      )}
      {...props}
    />
  );
}
