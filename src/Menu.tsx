// 按钮加弹出菜单（Radix DropdownMenu）：role=menu、↑↓ Home End 与首字母找项、Esc 与点外面关上并把焦点还给按钮、
// 子菜单 → 打开。打开时焦点在勾着的单选项或第一项上（enter）。项的外观在 float.ts，与右键菜单（ContextMenu.tsx）、下拉（Select.tsx）同一套。
// 弹出层默认进 document.body；挂在某个栏里（不进 body）时给 container，或在外面包一层 LayerRoot（layer.tsx）。
import { Check, ChevronRight } from 'lucide-react';
import { DropdownMenu as M } from 'radix-ui';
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

export const Menu = M.Root;
export const MenuTrigger = M.Trigger;
export const MenuGroup = M.Group;
export const MenuRadioGroup = M.RadioGroup;
export const MenuSub = M.Sub;

/**
 * 打开时焦点进哪一项：勾着的单选项（收藏的状态），不然第一个能选的；键盘、鼠标打开都一样（WAI-ARIA 的菜单按钮），
 * 接着按 ↓、回车就从这里走。Radix 默认先把焦点给菜单本身，只在键盘打开时才挪到第一项（不看勾着的）。
 */
function enter(e: Event) {
  e.preventDefault();
  const menu = e.currentTarget as HTMLElement;
  const item =
    menu.querySelector<HTMLElement>(
      '[role=menuitemradio][aria-checked=true]:not([data-disabled])',
    ) ??
    menu.querySelector<HTMLElement>(
      '[role^=menuitem]:not([data-disabled])',
    );
  (item ?? menu).focus({ preventScroll: true });
}

/**
 * Radix 的 Menu 收 onOpenAutoFocus（打开时焦点放哪），DropdownMenu 的类型没列出它，照样往下传；以展开的写法给，
 * 不过多余属性的检查。
 */
const OPEN_FOCUS = { onOpenAutoFocus: enter };

export function MenuContent({
  className,
  container,
  sideOffset = 6,
  align = 'start',
  ...props
}: ComponentProps<typeof M.Content> & {
  container?: HTMLElement | null;
}) {
  const layer = useLayer(container);
  return (
    <M.Portal container={layer}>
      <M.Content
        sideOffset={sideOffset}
        align={align}
        collisionPadding={8}
        {...OPEN_FOCUS}
        className={cn(
          FLOAT,
          LIST,
          'max-h-(--radix-dropdown-menu-content-available-height)',
          className,
        )}
        {...props}
      />
    </M.Portal>
  );
}

export function MenuItem({
  className,
  danger = false,
  inset = false,
  trail,
  children,
  ...props
}: ComponentProps<typeof M.Item> & {
  /** 有图标的菜单里没图标的项：让出图标位。 */
  inset?: boolean;
  /** 改不回来的（屏蔽、删除）：警示色。 */
  danger?: boolean;
  /** 右边的快捷键或补充。 */
  trail?: ReactNode;
}) {
  return (
    <M.Item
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
    </M.Item>
  );
}

export function MenuCheckboxItem({
  className,
  children,
  ...props
}: ComponentProps<typeof M.CheckboxItem>) {
  return (
    <M.CheckboxItem
      className={cn(ITEM, INSET, className)}
      {...props}
    >
      <span className={INDICATOR}>
        <M.ItemIndicator>
          <Check className='text-accent' />
        </M.ItemIndicator>
      </span>
      {children}
    </M.CheckboxItem>
  );
}

export function MenuRadioItem({
  className,
  children,
  ...props
}: ComponentProps<typeof M.RadioItem>) {
  return (
    <M.RadioItem
      className={cn(ITEM, INSET, className)}
      {...props}
    >
      <span className={INDICATOR}>
        <M.ItemIndicator>
          <Check className='text-accent' />
        </M.ItemIndicator>
      </span>
      {children}
    </M.RadioItem>
  );
}

export function MenuLabel({
  className,
  ...props
}: ComponentProps<typeof M.Label>) {
  return (
    <M.Label className={cn(LABEL, className)} {...props} />
  );
}

export function MenuSeparator({
  className,
  ...props
}: ComponentProps<typeof M.Separator>) {
  return (
    <M.Separator
      className={cn(SEPARATOR, className)}
      {...props}
    />
  );
}

export function MenuSubTrigger({
  className,
  children,
  ...props
}: ComponentProps<typeof M.SubTrigger>) {
  return (
    <M.SubTrigger
      className={cn(
        ITEM,
        'data-[state=open]:bg-ink/8',
        className,
      )}
      {...props}
    >
      {children}
      <ChevronRight className='ml-auto' />
    </M.SubTrigger>
  );
}

export function MenuSubContent({
  className,
  ...props
}: ComponentProps<typeof M.SubContent>) {
  const layer = useLayer(undefined);
  return (
    <M.Portal container={layer}>
      <M.SubContent
        sideOffset={4}
        collisionPadding={8}
        className={cn(FLOAT, LIST, className)}
        {...props}
      />
    </M.Portal>
  );
}
