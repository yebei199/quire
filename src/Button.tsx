// 按钮与图标按钮。形状一律是胶囊（rounded-full），同信息流的操作胶囊；高度三档见 control.ts。
// 变体按分量排：ink（墨色实底、纸色字：读东西的页面与卡片上的主操作，不和正文里的强调色争；一处用了它就不再用 primary）、primary（一屏至多一个，强调色实底、纸色字；悬停、按下往墨色调深一档，字的对比只升不降）、secondary（边栏色底、细线框、墨色字）、
// ghost（只有字，悬停叠墨色；卡片与工具栏里的大多数操作）、danger（屏蔽、删除这类改不回来的：警示色字，悬停淡警示色底）、
// link（行内的文字按钮）、media（画在视频上的：白字、白色叠层与白的焦点环）。开关式的（收藏、看完了）给 aria-pressed：按着是强调色淡底、强调色字与框（control.ts 的 PRESSED），
// 不改字重（不让一行挪位）。
// 加载中：字留着位置但看不见（透明，读屏照样念名字），转圈叠在正中，按钮停用且 aria-busy，宽度不跳。
import {
  cva,
  type VariantProps,
} from 'class-variance-authority';
import { Slot } from 'radix-ui';
import type { ComponentProps } from 'react';
import { cn } from './cn.ts';
import {
  DISABLED,
  HEIGHT,
  ICON,
  PRESSED,
  SQUARE,
  WASH,
} from './control.ts';
import { Spinner } from './Spinner.tsx';

const BASE = `focus-ring relative inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 rounded-full border border-transparent whitespace-nowrap no-underline transition-[background-color,color,border-color] duration-150 select-none ${DISABLED} ${ICON}`;

const variant = {
  ink: 'bg-ink font-semibold text-paper not-disabled:hover:bg-ink/88 not-disabled:active:bg-ink/76',
  primary:
    'bg-accent font-semibold text-paper not-disabled:hover:bg-[color-mix(in_oklab,var(--color-accent)_88%,var(--color-ink))] not-disabled:active:bg-[color-mix(in_oklab,var(--color-accent)_76%,var(--color-ink))]',
  secondary:
    'border-line bg-margin text-ink not-disabled:hover:bg-ink/8 not-disabled:active:bg-ink/12 aria-expanded:bg-ink/8',
  ghost: `text-ink-2 not-disabled:hover:text-ink aria-expanded:text-ink ${WASH} ${PRESSED}`,
  danger:
    'text-bad not-disabled:hover:bg-bad/10 not-disabled:active:bg-bad/16 aria-expanded:bg-bad/10',
  link: 'rounded-sm text-accent underline decoration-accent/40 underline-offset-4 not-disabled:hover:decoration-accent',
  // 画在视频上的（播放器的控件、画面正中的问话）：底下是黑的渐变或画面，主题的墨色、强调色都看不清。
  // 白字，悬停、按下、开着、按着叠白色（同 WASH 的分量），焦点环换成白的；两套主题一样。
  media:
    'text-white [--ring:#fff] not-disabled:hover:bg-white/15 not-disabled:active:bg-white/25 aria-expanded:bg-white/20 aria-pressed:bg-white/20',
} as const;

export const buttonVariants = cva(BASE, {
  variants: {
    variant,
    size: {
      sm: `${HEIGHT.sm} px-3 text-sm`,
      md: `${HEIGHT.md} px-4 text-base`,
      lg: `${HEIGHT.lg} px-5 text-base`,
    },
  },
  compoundVariants: [
    // 行内的文字按钮不撑高、不留边距；触屏上照样长到 44px 高。
    { variant: 'link', class: 'h-auto min-h-6 px-0' },
  ],
  defaultVariants: { variant: 'secondary', size: 'md' },
});

type ButtonProps = ComponentProps<'button'> &
  VariantProps<typeof buttonVariants> & {
    /** 渲染成子元素（链接做成按钮的样子）。 */
    asChild?: boolean;
    /** 等结果：转圈、停用、aria-busy，宽度不变。 */
    loading?: boolean;
  };

export function Button({
  className,
  variant,
  size,
  asChild = false,
  loading = false,
  disabled,
  children,
  type = 'button',
  ...props
}: ButtonProps) {
  const cls = cn(
    buttonVariants({ variant, size }),
    loading &&
      'cursor-wait disabled:cursor-wait disabled:opacity-100',
    className,
  );
  if (asChild)
    return (
      <Slot.Root className={cls} {...props}>
        {children}
      </Slot.Root>
    );
  return (
    <button
      type={type}
      className={cls}
      disabled={disabled === true || loading}
      aria-busy={loading || undefined}
      {...props}
    >
      {loading ? (
        <>
          <span className='inline-flex items-center gap-2 opacity-0'>
            {children}
          </span>
          <span className='absolute inset-0 flex items-center justify-center'>
            <Spinner />
          </span>
        </>
      ) : (
        children
      )}
    </button>
  );
}

const square = cva(
  `${BASE} [&_svg:not([class*='size-'])]:size-5`,
  {
    variants: {
      variant: {
        ghost: variant.ghost,
        secondary: variant.secondary,
        primary: variant.primary,
        ink: variant.ink,
        danger: variant.danger,
        media: variant.media,
      },
      size: SQUARE,
    },
    compoundVariants: [
      {
        size: 'sm',
        class: "[&_svg:not([class*='size-'])]:size-[18px]",
      },
    ],
    defaultVariants: { variant: 'ghost', size: 'md' },
  },
);

/**
 * 只有图标的按钮：label 是它的名字（读屏念、鼠标停上去的提示），一定要给。
 * 默认 40px，sm 32、lg 44，触屏上都是 44；图标 20px（sm 18px）。
 */
export function IconButton({
  label,
  variant: tone,
  size,
  className,
  children,
  type = 'button',
  ...props
}: Omit<ComponentProps<'button'>, 'aria-label'> &
  VariantProps<typeof square> & {
    label: string;
  }) {
  return (
    <button
      type={type}
      aria-label={label}
      title={label}
      className={cn(
        square({ variant: tone, size }),
        className,
      )}
      {...props}
    >
      {children}
    </button>
  );
}
