// 拆词：一个词横着排成几段，每段底下一道圆角托线、一行小注，颜色一段一种（托线与注同色，字还是墨色）。
// 字用 className 换：默认大号衬线；日文给 lang='ja' 与自己的日文字体。一行放不下时整段整段地折到下一行，
// 一段自己就比一行宽才在段内断开。读屏念一遍完整的词，再念各段的注；拆开的字母不念。
import type { ComponentProps } from 'react';
import { cn } from './cn.ts';

export interface WordPart {
  readonly text: string;
  /** 这一段的小注（意思、读音）；没有就只有托线。 */
  readonly note?: string;
}

/** 按先后取色，超过四段从头来：隔着三段不会认混，而且各段的注就写在自己底下。 */
const TONES = [
  'text-part-1',
  'text-part-2',
  'text-part-3',
  'text-part-4',
] as const;

export function WordParts({
  parts,
  className,
  ...props
}: Omit<ComponentProps<'div'>, 'children'> & {
  parts: readonly WordPart[];
}) {
  return (
    <div
      className={cn(
        // :where 的权重是 0：使用方自己起名的字体（cn 认不出，去不了重）照样压得过默认的衬线。
        '[:where(&)]:font-serif',
        'flex flex-wrap items-start gap-x-1.5 gap-y-3 text-[38px] leading-[1.15] text-ink',
        className,
      )}
      {...props}
    >
      <span className='sr-only select-none'>
        {parts.map((p) => p.text).join('')}
      </span>
      {parts.map((p, i) => (
        <span
          // biome-ignore lint/suspicious/noArrayIndexKey: 段没有别的身份，同一个词里可以有一样的两段。
          key={i}
          className={cn(
            'flex max-w-full flex-col items-start',
            TONES[i % TONES.length],
          )}
        >
          <span aria-hidden className='max-w-full'>
            <span className='block break-words text-ink'>
              {p.text}
            </span>
            {/* 托线和字一样宽，注再长也不跟着伸。 */}
            <span className='mt-1 block h-[7px] rounded-b-[5px] border-2 border-t-0 border-current' />
          </span>
          {p.note !== undefined && (
            <span className='mt-1 max-w-[10em] font-sans text-sm leading-snug font-medium'>
              {p.note}
            </span>
          )}
        </span>
      ))}
    </div>
  );
}
