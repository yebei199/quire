// 数值（设置面板的一行）：名字在左；右边一个框里连着三段：−、数与单位、+，总宽固定，行与行右缘对齐。
// 可直接输入，也可用 −/+ 或方向键（原生 number 输入）按步长调整。输入中途的值（打 16 时先出现的 1）不越界才生效，
// 失焦后显示回规整的值。−/+ 到头停用。
import { Minus, Plus } from 'lucide-react';
import { type ReactNode, useId, useState } from 'react';
import { cn } from './cn.ts';
import { BOX, HEIGHT } from './control.ts';
import {
  decimals,
  type Range,
  snap,
  typed,
} from './snap.ts';

/** −、+ 在框里：焦点环画在框内（-2px），不和框的焦点环叠成两道。 */
const STEP =
  'flex h-full w-10 flex-none cursor-pointer items-center justify-center text-ink-2 not-disabled:hover:bg-ink/6 not-disabled:hover:text-ink not-disabled:active:bg-ink/10 disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent pointer-coarse:w-11';

export function NumberField({
  label,
  unit,
  range,
  value,
  onChange,
  hint,
  decrementLabel,
  incrementLabel,
  className,
}: {
  label: ReactNode;
  /** 数后面的单位，如 px、条；写在框里。 */
  unit?: ReactNode;
  range: Range;
  value: number;
  onChange: (v: number) => void;
  hint?: ReactNode;
  /** −、+ 的名字（按界面语言给，如「字号减小」）。 */
  decrementLabel: string;
  incrementLabel: string;
  className?: string;
}) {
  const id = useId();
  const [draft, setDraft] = useState<string | null>(null);
  const shown = value.toFixed(decimals(range.step));
  const stepper = (dir: 1 | -1, name: string) => (
    <button
      type='button'
      aria-label={name}
      title={name}
      disabled={
        dir < 0 ? value <= range.min : value >= range.max
      }
      onClick={() =>
        onChange(snap(value + dir * range.step, range))
      }
      className={STEP}
    >
      {dir < 0 ? (
        <Minus className='size-4' />
      ) : (
        <Plus className='size-4' />
      )}
    </button>
  );
  return (
    <div className={className}>
      <div className='flex items-center justify-between gap-6'>
        <label htmlFor={id} className='text-base text-ink'>
          {label}
        </label>
        <div
          className={cn(
            BOX,
            HEIGHT.md,
            'flex w-[184px] flex-none items-stretch overflow-hidden has-[input:focus-visible]:outline-2 has-[input:focus-visible]:outline-offset-2 has-[input:focus-visible]:outline-accent pointer-coarse:w-[200px]',
          )}
        >
          {stepper(-1, decrementLabel)}
          <span className='flex min-w-0 flex-1 items-baseline justify-center gap-1 self-center border-x border-line px-1'>
            <input
              id={id}
              type='number'
              inputMode='decimal'
              min={range.min}
              max={range.max}
              step={range.step}
              value={draft ?? shown}
              onChange={(e) => {
                setDraft(e.target.value);
                const v = typed(e.target.value, range);
                if (v !== null) onChange(v);
              }}
              onBlur={() => setDraft(null)}
              style={{
                width: `${Math.max(2, shown.length) + 0.5}ch`,
              }}
              className='min-w-0 rounded-sm border-0 bg-transparent p-0 text-right text-base text-ink tabular-nums outline-none [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none'
            />
            {unit !== undefined && (
              <span className='text-sm text-ink-3'>
                {unit}
              </span>
            )}
          </span>
          {stepper(1, incrementLabel)}
        </div>
      </div>
      {hint !== undefined && (
        <p className='m-0 mt-1 text-sm text-ink-3'>
          {hint}
        </p>
      )}
    </div>
  );
}
