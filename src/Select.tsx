// 下拉选一项（Radix Select）：取代原生 <select>。按钮同输入框的框与高（control.ts 的 BOX），右边一个向下的箭头；
// 弹出的一列同菜单（float.ts），选中的那项打勾。弹出层贴在按钮下面（popper），不盖住按钮
// （Radix 默认的 item-aligned 在触屏上把列表叠在按钮上，手指一抬就点中了别的项）。
import { Check, ChevronDown } from 'lucide-react';
import { Select as S } from 'radix-ui';
import type { ComponentProps } from 'react';
import { cn } from './cn.ts';
import {
  BOX,
  DISABLED,
  HEIGHT,
  type Size,
} from './control.ts';
import {
  FLOAT,
  INDICATOR,
  INSET,
  ITEM,
  LABEL,
  LIST,
  SEPARATOR,
} from './float.ts';
import { useLayer } from './layer.tsx';

export const Select = S.Root;
export const SelectValue = S.Value;
export const SelectGroup = S.Group;

export function SelectTrigger({
  className,
  size = 'md',
  children,
  ...props
}: ComponentProps<typeof S.Trigger> & { size?: Size }) {
  return (
    <S.Trigger
      className={cn(
        BOX,
        DISABLED,
        HEIGHT[size],
        size === 'sm' ? 'text-sm' : 'text-base',
        'focus-ring inline-flex w-fit min-w-0 cursor-pointer items-center justify-between gap-2 px-3 text-left whitespace-nowrap aria-expanded:border-accent data-[placeholder]:text-ink-3 [&_svg]:size-4 [&_svg]:shrink-0 *:[span]:truncate',
        className,
      )}
      {...props}
    >
      {children}
      <S.Icon asChild>
        <ChevronDown className='text-ink-3' />
      </S.Icon>
    </S.Trigger>
  );
}

export function SelectContent({
  className,
  container,
  children,
  ...props
}: ComponentProps<typeof S.Content> & {
  container?: HTMLElement | null;
}) {
  const layer = useLayer(container);
  return (
    <S.Portal container={layer}>
      <S.Content
        position='popper'
        sideOffset={6}
        collisionPadding={8}
        className={cn(
          FLOAT,
          LIST,
          'max-h-(--radix-select-content-available-height) min-w-(--radix-select-trigger-width)',
          className,
        )}
        {...props}
      >
        <S.Viewport>{children}</S.Viewport>
      </S.Content>
    </S.Portal>
  );
}

export function SelectItem({
  className,
  children,
  ...props
}: ComponentProps<typeof S.Item>) {
  return (
    <S.Item
      className={cn(ITEM, INSET, className)}
      {...props}
    >
      <span className={INDICATOR}>
        <S.ItemIndicator>
          <Check className='text-accent' />
        </S.ItemIndicator>
      </span>
      <S.ItemText>{children}</S.ItemText>
    </S.Item>
  );
}

export function SelectLabel({
  className,
  ...props
}: ComponentProps<typeof S.Label>) {
  return (
    <S.Label className={cn(LABEL, className)} {...props} />
  );
}

export function SelectSeparator({
  className,
  ...props
}: ComponentProps<typeof S.Separator>) {
  return (
    <S.Separator
      className={cn(SEPARATOR, className)}
      {...props}
    />
  );
}
