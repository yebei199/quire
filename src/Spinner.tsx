// 转圈：加载中。读屏念 label（默认「加载中」由调用方按界面语言给）；放在按钮里时按钮自己带 aria-busy，转圈不再念。
import { cn } from './cn.ts';

export function Spinner({
  label,
  className,
}: {
  /** 读屏念的；按钮里的转圈不给（按钮已经是 aria-busy）。 */
  label?: string;
  className?: string;
}) {
  return (
    <svg
      viewBox='0 0 24 24'
      fill='none'
      role={label ? 'status' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      className={cn(
        'size-[1.15em] animate-spin motion-reduce:animate-[spin_1.6s_linear_infinite]',
        className,
      )}
    >
      <circle
        cx='12'
        cy='12'
        r='9'
        stroke='currentColor'
        strokeOpacity='0.25'
        strokeWidth='3'
      />
      <path
        d='M21 12a9 9 0 0 0-9-9'
        stroke='currentColor'
        strokeWidth='3'
        strokeLinecap='round'
      />
    </svg>
  );
}
