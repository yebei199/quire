// 控件共用的几段 class：三档高度（粗指针上长到 44px）、悬停与按下的墨色叠层、停用。
// 叠层用半透明的墨色而不是某个底色：同一个按钮放在纸、边栏、桌面上，悬停都是「深一档」（纸上 6% 墨色 ≈ 边栏色，
// 按下 10% ≈ 细线色），深浅两套主题也一样，不用为每种底色另配一套。

/** 单行控件的高度：sm 32、md 40、lg 44；触屏上 sm、md 也是 44。 */
export const HEIGHT = {
  sm: 'h-control-sm pointer-coarse:h-control-lg',
  md: 'h-control pointer-coarse:h-control-lg',
  lg: 'h-control-lg',
} as const;

/** 见方的图标按钮，边长同高度。 */
export const SQUARE = {
  sm: 'size-control-sm pointer-coarse:size-control-lg',
  md: 'size-control pointer-coarse:size-control-lg',
  lg: 'size-control-lg',
} as const;

export type Size = keyof typeof HEIGHT;

/** 透明底的东西悬停、按下、开着（菜单、浮层）时叠一层墨色；停用的不叠。 */
export const WASH =
  'not-disabled:hover:bg-ink/6 not-disabled:active:bg-ink/10 aria-expanded:bg-ink/8 data-[state=open]:bg-ink/8';

/** 停用：原样变淡一半、指针是「不能」；不换成另一种颜色。为什么停用由调用方写在旁边。 */
export const DISABLED =
  'disabled:cursor-not-allowed disabled:opacity-50 data-[disabled]:cursor-not-allowed data-[disabled]:opacity-50';

/** 控件里的图标随字号：16px 字配 18px 图标、14px 字配 16px。 */
export const ICON =
  "[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-[1.15em]";

/** 方框式的输入（输入框、下拉、数值、组合框）：纸色底、细线框、control 圆角，悬停框线深一点，聚焦框线强调色加焦点环。 */
export const BOX =
  'rounded-control border border-line bg-paper text-ink transition-colors duration-150 not-disabled:hover:border-ink-3/60 focus-visible:border-accent has-[:focus-visible]:border-accent aria-invalid:border-bad';

/**
 * 「选上了」只有三种说法，各管一种：
 * - 一排里选一个（Segmented 的槽、Tabs 的下划线）：在槽里浮起一块纸，见各自的件；
 * - 按下式的一枚（Pill、面板里的 Segmented、aria-pressed 的按钮）：强调色淡底、强调色字与 1px 强调色框，就是这里的两条
 *   （属性写法不同：aria-pressed 与 Radix 的 data-state=checked），悬停时淡底深一点；
 * - 去得掉的一个值（组合框里选上的人）：是值不是状态，边栏色底、墨色字加 ×（Badge.tsx 的 Pill onRemove）。
 * 强调色实底只给 primary 按钮与 count 标签，库里没有墨色实底的「选中」。
 */
export const PRESSED =
  'aria-pressed:border-accent aria-pressed:bg-accent/12 aria-pressed:text-accent not-disabled:aria-pressed:hover:bg-accent/18 not-disabled:aria-pressed:hover:text-accent';

export const CHECKED =
  'data-[state=checked]:border-accent data-[state=checked]:bg-accent/12 data-[state=checked]:text-accent not-disabled:data-[state=checked]:hover:bg-accent/18 not-disabled:data-[state=checked]:hover:text-accent';
