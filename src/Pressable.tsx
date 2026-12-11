// 整块是一个按钮、没有按钮自己的样子：封面卡（点开详情）、列表里的一行。只给按钮的行为与焦点环、指针、停用，
// 长什么样（悬停时标题变色、封面放大）由里面的内容定。有自己样子的操作用 Button、IconButton。
import type { ComponentProps } from 'react';
import { cn } from './cn.ts';
import { DISABLED } from './control.ts';

export function Pressable({
  className,
  type = 'button',
  ...props
}: ComponentProps<'button'>) {
  return (
    <button
      type={type}
      className={cn(
        'focus-ring cursor-pointer border-0 bg-transparent p-0 text-left text-inherit',
        DISABLED,
        className,
      )}
      {...props}
    />
  );
}
