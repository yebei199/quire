// 右键菜单（Radix ContextMenu）：在一块区域上右键或触屏长按打开，项与按钮菜单（Menu.tsx）同一套外观与按键。
// 只放已经能从别处做到的操作（右键是捷径，不是唯一入口：触屏用户不一定知道长按）。
import { Check } from 'lucide-react';
import { ContextMenu as C } from 'radix-ui';
import type { ComponentProps, ReactNode } from 'react';
import { cn } from './cn.ts';
import {
  DANGER,
  FLOAT,
  INDICATOR,
  INSET,
  ITEM,
  LABEL,
  LIST,
  SEPARATOR,
  TRAIL,
} from './float.ts';
import { useLayer } from './layer.tsx';

export const ContextMenu = C.Root;
export const ContextMenuTrigger = C.Trigger;

export function ContextMenuContent({
  className,
  container,
  ...props
}: ComponentProps<typeof C.Content> & {
  container?: HTMLElement | null;
}) {
  const layer = useLayer(container);
  return (
    <C.Portal container={layer}>
      <C.Content
        collisionPadding={8}
        className={cn(
          FLOAT,
          LIST,
          'max-h-(--radix-context-menu-content-available-height)',
          className,
        )}
        {...props}
      />
    </C.Portal>
  );
}

export function ContextMenuItem({
  className,
  danger = false,
  inset = false,
  trail,
  children,
  ...props
}: ComponentProps<typeof C.Item> & {
  /** 有图标的菜单里没图标的项：让出图标位。 */
  inset?: boolean;
  danger?: boolean;
  trail?: ReactNode;
}) {
  return (
    <C.Item
      className={cn(
        ITEM,
        inset && INSET,
        danger && DANGER,
        className,
      )}
      {...props}
    >
      {/* asChild（一项是链接）时只能有一个子元素：没有 trail 就不另包一层。 */}
      {trail === undefined ? (
        children
      ) : (
        <>
          {children}
          <span className={TRAIL}>{trail}</span>
        </>
      )}
    </C.Item>
  );
}

export function ContextMenuCheckboxItem({
  className,
  children,
  ...props
}: ComponentProps<typeof C.CheckboxItem>) {
  return (
    <C.CheckboxItem
      className={cn(ITEM, INSET, className)}
      {...props}
    >
      <span className={INDICATOR}>
        <C.ItemIndicator>
          <Check className='text-accent' />
        </C.ItemIndicator>
      </span>
      {children}
    </C.CheckboxItem>
  );
}

export function ContextMenuLabel({
  className,
  ...props
}: ComponentProps<typeof C.Label>) {
  return (
    <C.Label className={cn(LABEL, className)} {...props} />
  );
}

export function ContextMenuSeparator({
  className,
  ...props
}: ComponentProps<typeof C.Separator>) {
  return (
    <C.Separator
      className={cn(SEPARATOR, className)}
      {...props}
    />
  );
}
