// 勾选框（Radix Checkbox，role=checkbox，可「部分勾选」）：一组里各自勾的、或表单里等保存的。立刻生效的开关用 Switch。
// 18px 方块、tight 圆角；没勾是 1px ink-3 框，勾上是强调色实底、纸色的勾，部分勾选是一道横线。
// 给了 label 就是一整行（框加名字，可带一行说明），整行可点、至少 44px 高；不给时名字由外面的 <label> 或 aria-label 给。
import { Check, Minus } from 'lucide-react';
import { Checkbox as C } from 'radix-ui';
import {
  type ComponentProps,
  type ReactNode,
  useId,
} from 'react';
import { cn } from './cn.ts';
import { DISABLED } from './control.ts';

const BOX = `group focus-ring relative inline-flex size-[18px] flex-none cursor-pointer items-center justify-center rounded-tight border border-ink-3 bg-paper text-paper transition-colors duration-150 not-disabled:hover:border-ink-2 data-[state=checked]:border-accent data-[state=checked]:bg-accent data-[state=indeterminate]:border-accent data-[state=indeterminate]:bg-accent aria-invalid:border-bad ${DISABLED}`;

export function Checkbox({
  className,
  label,
  description,
  ...props
}: ComponentProps<typeof C.Root> & {
  label?: ReactNode;
  description?: ReactNode;
}) {
  const id = useId();
  const box = (
    <C.Root
      id={label === undefined ? props.id : id}
      className={cn(BOX, label === undefined && className)}
      {...(description === undefined
        ? {}
        : { 'aria-describedby': `${id}-d` })}
      {...props}
    >
      <C.Indicator className='flex'>
        <Check
          strokeWidth={3}
          className='size-3.5 group-data-[state=indeterminate]:hidden'
        />
        <Minus
          strokeWidth={3}
          className='hidden size-3.5 group-data-[state=indeterminate]:block'
        />
      </C.Indicator>
    </C.Root>
  );
  if (label === undefined) return box;
  return (
    <div
      className={cn(
        'flex min-h-control-lg items-start gap-3 py-2.5',
        props.disabled === true && 'opacity-50',
        className,
      )}
    >
      <span className='flex h-6 items-center'>{box}</span>
      <span className='min-w-0'>
        <label
          htmlFor={id}
          className='block cursor-pointer text-base leading-6 text-ink'
        >
          {label}
        </label>
        {description !== undefined && (
          <span
            id={`${id}-d`}
            className='block text-sm text-ink-3'
          >
            {description}
          </span>
        )}
      </span>
    </div>
  );
}
