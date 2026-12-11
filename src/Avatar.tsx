// 头像（Radix Avatar）：图取到了显示图，取不到（或还没到）显示首字：淡墨底、墨色字。圆形；
// size 是边长（px），首字随边长缩放、不小于 14px。AvatarStack 叠几个（群成员、合卡的作者），后一个压前一个，
// 纸色描边隔开，多出的写「+N」。图的地址由调用方按显示大小给好（调用方的 sizedImage）。
import { Avatar as A } from 'radix-ui';
import { cn } from './cn.ts';

/** 名字的第一个字（跳过开头的符号，如 @）。 */
export function initial(name: string): string {
  const m = name.match(/[\p{L}\p{N}]/u);
  return (m?.[0] ?? '?').toUpperCase();
}

export function Avatar({
  name,
  src,
  size = 32,
  className,
}: {
  /** 是谁（图的 alt、取不到图时的首字）。 */
  name: string;
  src?: string;
  size?: number;
  className?: string;
}) {
  return (
    <A.Root
      style={{
        width: size,
        height: size,
        fontSize: Math.max(14, Math.round(size * 0.42)),
      }}
      className={cn(
        'relative inline-flex flex-none overflow-hidden rounded-full bg-ink/8 align-middle select-none',
        className,
      )}
    >
      {src && (
        <A.Image
          src={src}
          alt={name}
          className='size-full object-cover'
        />
      )}
      <A.Fallback
        delayMs={src ? 300 : 0}
        aria-label={name}
        role='img'
        className='flex size-full items-center justify-center leading-none font-semibold text-ink-2'
      >
        {initial(name)}
      </A.Fallback>
    </A.Root>
  );
}

export function AvatarStack({
  people,
  max = 4,
  size = 28,
  moreLabel,
  className,
}: {
  people: ReadonlyArray<{ name: string; src?: string }>;
  max?: number;
  size?: number;
  /** 「+N」的读屏说法（如「还有 3 人」）。 */
  moreLabel?: (n: number) => string;
  className?: string;
}) {
  const shown = people.slice(0, max);
  const more = people.length - shown.length;
  return (
    <span
      className={cn('inline-flex items-center', className)}
    >
      {shown.map((p) => (
        <Avatar
          key={`${p.name}|${p.src ?? ''}`}
          name={p.name}
          {...(p.src === undefined ? {} : { src: p.src })}
          size={size}
          className='ring-2 ring-paper not-first:-ml-2'
        />
      ))}
      {more > 0 && (
        <span
          role='img'
          aria-label={moreLabel?.(more) ?? `+${more}`}
          style={{ height: size, minWidth: size }}
          className='-ml-2 inline-flex items-center justify-center rounded-full bg-margin px-1.5 text-sm text-ink-2 tabular-nums ring-2 ring-paper'
        >
          +{more}
        </span>
      )}
    </span>
  );
}
