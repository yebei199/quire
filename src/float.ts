// 弹出的一块（菜单、下拉、浮层、组合框的候选）共用的外观：纸色、细线、float 级圆角（12）、pop 级的影，
// 从按钮那边放大着出来。里面的一项：control 级圆角（外层 12 减内边距 4），高 36、触屏 44；
// 键盘或指针停在上面（data-highlighted）叠墨色。项前 16px 的图标位：有图标的项图标在那里，勾选式的项勾在那里，
// 没图标的项在有图标的菜单里给 inset，字都从同一条竖线起。

export const FLOAT =
  'z-50 overflow-hidden rounded-float border border-line bg-paper text-ink shadow-pop outline-none origin-(--radix-popper-transform-origin) data-[state=open]:animate-pop motion-reduce:animate-none';

/** 列表式的浮层（菜单、下拉）：内边距 4，最高到可用的高度，自己滚。 */
export const LIST =
  'min-w-[180px] max-w-[min(360px,calc(100vw-16px))] overflow-y-auto overscroll-contain p-1';

export const ITEM =
  "relative flex min-h-9 w-full cursor-pointer items-center gap-3 rounded-control px-3 py-1.5 text-left text-base text-ink outline-none select-none pointer-coarse:min-h-control-lg data-[highlighted]:bg-ink/8 data-[disabled]:cursor-not-allowed data-[disabled]:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4 [&_svg:not([class*='text-'])]:text-ink-3";

/** 让出项前的图标位（勾选式的项、有图标的菜单里没图标的项）：12 + 16 + 12。 */
export const INSET = 'pl-10';

export const INDICATOR =
  'pointer-events-none absolute left-3 flex size-4 items-center justify-center';

/** 改不回来的一项（屏蔽、删除）。 */
export const DANGER =
  'text-bad data-[highlighted]:bg-bad/10 [&_svg:not([class*=text-])]:text-bad';

export const LABEL =
  'px-3 pt-2 pb-1 text-sm font-semibold text-ink-3';

export const SEPARATOR = '-mx-1 my-1 h-px bg-line';

/** 项右边的快捷键或补充说明。 */
export const TRAIL =
  'ml-auto pl-4 text-sm text-ink-3 tabular-nums';
