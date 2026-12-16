// 键帽：控件上写着的快捷键（「保存 S」），或说明里的一个键。描边跟着字色走，放在实底按钮、纸、边栏上都看得清。
// 有鼠标、触控板的设备（当作有键盘）才显示，触屏上不占地方；帮助页要一直显示就给 className='inline-flex'。
// 默认不念（否则按钮的名字成了「保存 S」）：读屏要的写在控件的 aria-keyshortcuts 上；键帽自己就是内容时给 aria-hidden={false}。
import type { ComponentProps } from 'react';
import { cn } from './cn.ts';

export function Kbd({
  className,
  ...props
}: ComponentProps<'kbd'>) {
  return (
    <kbd
      aria-hidden
      className={cn(
        'hidden h-[22px] min-w-[22px] items-center justify-center rounded-tight border border-current/40 px-1.5 font-sans text-sm leading-none font-medium pointer-fine:inline-flex',
        className,
      )}
      {...props}
    />
  );
}
