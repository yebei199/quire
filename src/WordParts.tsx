// 拆词：一个大字的词，像被人拿笔批过。词不断开，每段底下一笔手写的划线，同色的小注写在线下，后面可以接一支箭头和
// 一句结论。只有一段、没有注就是一个大字的词。
//
// 字体三种角色各用一个变量，使用方在自己的样式里覆盖：--font-display（词）、--font-hand（小注、结论）、--font-serif
// （中文的衬线，本件不用）。别的文字（日文）用 className 换字体，字号也用 className 换，默认 66px。
// 放不下时怎么缩、怎么折、小注怎么让开在 wordLayout.ts；笔画在 pen.ts。
// 读屏念完整的词，再念各段的注与结论；拆开的字母与笔画不念。
import {
  type ComponentProps,
  Fragment,
  type ReactNode,
  useRef,
} from 'react';
import { cn } from './cn.ts';
import { arrow, bend, trace, underline } from './pen.ts';
import { unscaled, useMeasured } from './useMeasured.ts';
import {
  ARROW,
  layoutWord,
  type WordLine,
  type WordSizes,
} from './wordLayout.ts';

export interface WordPart {
  readonly text: string;
  /** 这一段的小注（意思、读音）；没有就只有划线。 */
  readonly note?: string | undefined;
}

/** 按先后取色，超过四段从头来：隔着三段不会认混，而且各段的注就写在自己底下。 */
const TONES = [
  'text-part-1',
  'text-part-2',
  'text-part-3',
  'text-part-4',
] as const;
const tone = (part: number) => TONES[part % TONES.length];

const NOTE =
  'font-hand text-[20px] leading-[28px] font-normal tracking-normal whitespace-nowrap';
/** 划线那一条的高，与一行小注的高（NOTE 的行高）。 */
const STROKE_H = 18;
const NOTE_H = 28;

/** 划线的正中离词那一行的底多远。 */
const STROKE_Y = 5;

export function WordParts({
  parts,
  conclusion,
  aside,
  noteLang,
  className,
  ...props
}: Omit<ComponentProps<'div'>, 'children' | 'ref'> & {
  parts: readonly WordPart[];
  /** 各段合起来得到的一句（「撑不住了」），写在箭头后面。 */
  conclusion?: string | undefined;
  /** 词右边的补充（读音、词性），和词同一条基线；放不下就写在词上面。 */
  aside?: ReactNode;
  /** 小注与结论的语言（lang 是词的语言）。 */
  noteLang?: string | undefined;
}) {
  const ruler = useRef<HTMLDivElement>(null);
  const side = useRef<HTMLSpanElement>(null);
  const sizes = useMeasured(
    ruler,
    (el) => read(el, side.current),
    side,
  );
  const layout = sizes && layoutWord(sizes);
  const word = parts.map((p) => p.text).join('');
  const [first, ...rest] = layout?.lines ?? [];
  const lineProps = { parts, noteLang };
  return (
    <div
      data-word-parts
      className={cn(
        // :where 的权重是 0：使用方自己起名的字体（cn 认不出，去不了重）照样压得过默认的。
        '[:where(&)]:font-display',
        'relative w-full min-w-0 text-[66px] font-[460] tracking-[-0.01em] text-ink',
        className,
      )}
      {...props}
    >
      <span className='sr-only select-none'>{word}</span>
      <span className='sr-only select-none' lang={noteLang}>
        {[...parts.map((p) => p.note), conclusion]
          .filter(Boolean)
          .join('，')}
      </span>
      <Ruler
        ref={ruler}
        parts={parts}
        conclusion={conclusion}
      />
      <div
        className={
          layout?.asideBeside
            ? 'flex items-baseline justify-between'
            : 'flex flex-col-reverse items-start'
        }
      >
        {layout && first && (
          <WordText
            size={layout.size}
            parts={parts.slice(first.from, first.to)}
          />
        )}
        {aside !== undefined && (
          <span
            ref={side}
            className='w-max max-w-full text-base leading-normal font-normal tracking-normal text-ink-3'
          >
            {aside}
          </span>
        )}
      </div>
      {layout && first && (
        <div aria-hidden>
          <Notes
            {...lineProps}
            size={layout.size}
            line={first}
          />
          {rest.map((line) => (
            <div key={line.from} className='mt-3'>
              <WordText
                size={layout.size}
                parts={parts.slice(line.from, line.to)}
              />
              <Notes
                {...lineProps}
                size={layout.size}
                line={line}
              />
            </div>
          ))}
          {conclusion !== undefined && (
            <Conclusion at={layout.arrow} lang={noteLang}>
              {conclusion}
            </Conclusion>
          )}
        </div>
      )}
    </div>
  );
}

/** 量尺：词按原字号、小注与结论各写成一行，看不见、不占地方。 */
function Ruler({
  ref,
  parts,
  conclusion,
}: {
  ref: ComponentProps<'div'>['ref'];
  parts: readonly WordPart[];
  conclusion: string | undefined;
}) {
  return (
    <div
      ref={ref}
      aria-hidden
      className='invisible absolute inset-x-0 top-0 h-0 overflow-hidden'
    >
      <span
        data-word
        className='inline-block whitespace-nowrap'
      >
        {parts.map((p, i) => (
          // biome-ignore lint/suspicious/noArrayIndexKey: 段没有别的身份，同一个词里可以有一样的两段。
          <span key={i}>{p.text}</span>
        ))}
      </span>
      {parts.map((p, i) => (
        <span
          // biome-ignore lint/suspicious/noArrayIndexKey: 同上。
          key={i}
          data-note={p.note === undefined ? 'none' : ''}
          className={cn(NOTE, 'inline-block')}
        >
          {p.note}
        </span>
      ))}
      {conclusion !== undefined && (
        <span
          data-conclusion
          className={cn(NOTE, 'inline-block')}
        >
          {conclusion}
        </span>
      )}
    </div>
  );
}

function read(
  ruler: HTMLElement,
  aside: HTMLElement | null,
): WordSizes | null {
  const { width, box } = unscaled(ruler);
  const word = ruler.querySelector('[data-word]');
  if (!width || !word) return null;
  const start = box(word).left;
  const conclusion = ruler.querySelector(
    '[data-conclusion]',
  );
  return {
    width,
    base: Number.parseFloat(
      getComputedStyle(word).fontSize,
    ),
    parts: Array.from(word.children, (el) => {
      const b = box(el);
      return { left: b.left - start, width: b.width };
    }),
    notes: Array.from(
      ruler.querySelectorAll<HTMLElement>('[data-note]'),
      (el) =>
        el.dataset.note === 'none' ? null : box(el).width,
    ),
    aside: aside && box(aside).width,
    conclusion: conclusion && box(conclusion).width,
  };
}

/**
 * 大字的一行。行高不用字体自己的（各家上下留白不一样，划线会忽远忽近）：字的行高归零，由一根看不见的柱子撑开，
 * 基线以上 0.86em、以下 0.3em。
 */
export function WordText({
  size,
  parts,
}: {
  size: number;
  parts: readonly {
    readonly text: string;
    readonly className?: string;
  }[];
}) {
  return (
    <span
      aria-hidden
      className='block leading-[0] whitespace-nowrap'
      style={{ fontSize: size }}
    >
      <span className='inline-block h-[1.16em] w-0 align-[-0.3em]' />
      {parts.map((p, i) => (
        // biome-ignore lint/suspicious/noArrayIndexKey: 段没有别的身份。
        <span key={i} data-text className={p.className}>
          {p.text}
        </span>
      ))}
    </span>
  );
}

/** 一行字底下的划线与小注。 */
function Notes({
  parts,
  line,
  size,
  noteLang,
}: {
  parts: readonly WordPart[];
  line: WordLine;
  size: number;
  noteLang: string | undefined;
}) {
  if (!line.strokes.length) return null;
  const tiers = line.notes.reduce(
    (most, n) => Math.max(most, n.tier + 1),
    0,
  );
  const top = (tier: number) => STROKE_H + tier * NOTE_H;
  const pen = Math.min(6, Math.max(4, size * 0.09));
  return (
    <div lang={noteLang}>
      <div
        className='relative'
        style={{ height: top(tiers) }}
      >
        <svg
          aria-hidden
          className='absolute inset-0 size-full overflow-visible'
        >
          {line.strokes.map((s, i) => (
            <path
              key={s.part}
              data-stroke={s.part}
              className={cn('fill-current', tone(s.part))}
              d={underline(
                s.x0,
                s.x1,
                STROKE_Y + (i % 2),
                pen,
              )}
            />
          ))}
          {line.notes.map(
            ({ part, lead }) =>
              lead && (
                <path
                  key={part}
                  className={cn('fill-current', tone(part))}
                  d={trace(
                    bend(
                      [lead[0], STROKE_Y + 9],
                      // 过上面那行的正中时正好在空当里：控制点取空当的两倍减去两头的平均。
                      [
                        2 * lead[1] -
                          (lead[0] + lead[2]) / 2,
                        top(0) + NOTE_H / 2,
                      ],
                      [lead[2], top(1) + 3],
                    ),
                    2,
                  )}
                />
              ),
          )}
        </svg>
        {line.notes.map((n) => (
          <span
            key={n.part}
            data-part-note={n.part}
            className={cn(NOTE, 'absolute', tone(n.part))}
            style={{ left: n.left, top: top(n.tier) }}
          >
            {parts[n.part]?.note}
          </span>
        ))}
      </div>
      {line.mode === 'list' && (
        <div className='grid grid-cols-[auto_1fr] items-baseline gap-x-3 gap-y-0.5'>
          {parts.slice(line.from, line.to).map(
            (p, i) =>
              p.note !== undefined && (
                <Fragment
                  // biome-ignore lint/suspicious/noArrayIndexKey: 段没有别的身份。
                  key={i}
                >
                  {/* 只有一段时注就写在词底下，不用再说是哪一段。 */}
                  {parts.length > 1 && (
                    <span className='text-[20px] leading-[28px]'>
                      {p.text}
                    </span>
                  )}
                  <span
                    className={cn(
                      NOTE,
                      'whitespace-normal',
                      parts.length === 1 && 'col-span-2',
                      tone(line.from + i),
                    )}
                  >
                    {p.note}
                  </span>
                </Fragment>
              ),
          )}
        </div>
      )}
    </div>
  );
}

/** 箭头与结论：接在最后一个注后面（拉回到那一行上），或者另起一行。 */
function Conclusion({
  at,
  lang,
  children,
}: {
  at: readonly [number, number] | null;
  lang: string | undefined;
  children: string;
}) {
  const [from, to] = at ?? [2, 2 + ARROW.min];
  return (
    <div
      data-conclusion-line
      lang={lang}
      className={cn(
        NOTE,
        'relative text-ink',
        at ? '' : 'mt-1 whitespace-normal',
      )}
      style={{
        paddingLeft: to + ARROW.after,
        ...(at ? { marginTop: -NOTE_H } : {}),
      }}
    >
      <svg
        aria-hidden
        className='absolute top-0 left-0 h-[28px] w-full overflow-visible fill-ink-3'
      >
        <path d={arrow(from, to, NOTE_H / 2 + 1)} />
      </svg>
      {children}
    </div>
  );
}
