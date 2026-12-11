// 文字输入：单行（Input）与多行（Textarea，随字长高，到 max-h 后自己滚）。圆角是 control 级（8px）：输入的是
// 一块地方，按钮才是胶囊。纸色底、细线框（control.ts 的 BOX），悬停框线深一点，聚焦框线换强调色再加焦点环；
// aria-invalid 时框线换警示色。trail 是框里右侧的按钮（搜索框的「找」、清空），框与按钮是一体的。
// 名字、说明、错误由 Field 接上（label 的 for、aria-describedby、aria-invalid），不靠占位字说明。
import {
  cva,
  type VariantProps,
} from 'class-variance-authority';
import {
  type ComponentProps,
  type ReactNode,
  useId,
} from 'react';
import { cn } from './cn.ts';
import { BOX, DISABLED, HEIGHT } from './control.ts';

const FIELD = `focus-ring w-full min-w-0 placeholder:text-ink-3 ${BOX} ${DISABLED}`;

/** 只读的框是边栏色。只写在 input、textarea 上：:read-only 也认得出所有不能编辑的元素，带尾随按钮时外层的 div 会被染上。 */
const READ_ONLY = 'read-only:bg-margin';

const input = cva(`${FIELD} px-3`, {
  variants: {
    size: {
      sm: `${HEIGHT.sm} text-sm`,
      md: `${HEIGHT.md} text-base`,
      lg: `${HEIGHT.lg} text-base`,
    },
  },
  defaultVariants: { size: 'md' },
});

export function Input({
  className,
  size,
  type = 'text',
  trail,
  ...props
}: Omit<ComponentProps<'input'>, 'size'> &
  VariantProps<typeof input> & {
    /** 框里右侧的按钮（Button 或 IconButton，size=sm）。 */
    trail?: ReactNode;
  }) {
  if (trail === undefined)
    return (
      <input
        type={type}
        className={cn(
          input({ size }),
          READ_ONLY,
          className,
        )}
        {...props}
      />
    );
  // 有尾随按钮：框画在外层，输入框本身无框透明，焦点环跟着外层。
  return (
    <div
      className={cn(
        input({ size }),
        'focus-ring-within flex items-center gap-1 px-0 pr-1 has-[input:read-only]:bg-margin',
        className,
      )}
    >
      <input
        type={type}
        className='h-full min-w-0 flex-1 border-0 bg-transparent px-3 text-inherit outline-none placeholder:text-ink-3'
        {...props}
      />
      {trail}
    </div>
  );
}

export function Textarea({
  className,
  ...props
}: ComponentProps<'textarea'>) {
  return (
    <textarea
      className={cn(
        FIELD,
        READ_ONLY,
        'block field-sizing-content min-h-[72px] max-h-[320px] resize-none px-3 py-2 text-base leading-relaxed',
        className,
      )}
      {...props}
    />
  );
}

/** Field 交给控件的：id 接 label，说明与错误的 id 接 aria-describedby。 */
type FieldProps = {
  id: string;
  'aria-describedby'?: string;
  'aria-invalid'?: true;
};

/**
 * 一个带名字的输入：名字在上、说明在下（ink-3），出错时说明换成错误（警示色，说清错在哪、怎么改）。
 * children 拿到要放到控件上的属性。
 */
export function Field({
  label,
  hint,
  error,
  className,
  children,
}: {
  label: ReactNode;
  hint?: ReactNode;
  error?: ReactNode;
  className?: string;
  children: (props: FieldProps) => ReactNode;
}) {
  const id = useId();
  const note = error ?? hint;
  const noteId = `${id}-note`;
  const props: FieldProps = {
    id,
    ...(note === undefined
      ? {}
      : { 'aria-describedby': noteId }),
    ...(error === undefined
      ? {}
      : { 'aria-invalid': true }),
  };
  return (
    <div className={cn('flex flex-col gap-1.5', className)}>
      <label
        htmlFor={id}
        className='text-sm font-semibold text-ink-2'
      >
        {label}
      </label>
      {children(props)}
      {note !== undefined && (
        <p
          id={noteId}
          className={cn(
            'm-0 text-sm',
            error === undefined ? 'text-ink-3' : 'text-bad',
          )}
        >
          {note}
        </p>
      )}
    </div>
  );
}
