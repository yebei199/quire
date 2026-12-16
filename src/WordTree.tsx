// 词根树：几个词共有的那一部分在左，往右分出 2–4 支，枝上写着前缀与它的意思，枝头是完整的词（后缀的小注跟在后面）与
// 一行释义。词里按段上色（wordPart.ts）：共有的那一段和左边的词根同色，一眼看得出几个词都有它。
// 正在看的那个词枝条粗、字大，颜色和别的一样。枝条是手写的笔画（pen.ts），排法在 treeLayout.ts：窄的地方（手机）改成竖着长。
// 各支按给的先后从上到下排；单数支时把正在看的放中间，它那一笔就是直的。
//
// 字体用 --font-display（词）、--font-hand（枝条上的字）、--font-serif（释义），className 可以换词的字体。
// 读屏念共同的部分，再把各支当一个列表念：完整的词、前后缀、释义；笔画不念。
import {
  type ComponentProps,
  type ReactNode,
  useRef,
} from 'react';
import { cn } from './cn.ts';
import { type Spot, trace } from './pen.ts';
import {
  limb,
  offshoot,
  rootAt,
  shapeTree,
  type TreeSizes,
  WORD,
} from './treeLayout.ts';
import { unscaled, useMeasured } from './useMeasured.ts';
import { WordText } from './WordParts.tsx';
import {
  ROOT_TONE,
  spelled,
  tones,
  type WordPart,
  wordOf,
} from './wordPart.ts';

export interface WordBranch {
  /** 这个词的各段，接起来就是整个词；和左边共有的那一段标 role: 'root'，拼写按这个词里的写。 */
  readonly parts: readonly WordPart[];
  readonly gloss: string;
  /** 正在看的那个词。 */
  readonly current?: boolean | undefined;
}

/**
 * 各段的小注写在哪：词根前面的（前缀）在枝条上，后面的（后缀）跟在词后。词根的意思左边写着，只有在这个词里变了拼写
 * 才再写一遍。
 */
export function notesOf(
  parts: readonly WordPart[],
  root: string,
): {
  readonly limb: readonly WordPart[];
  readonly word: readonly WordPart[];
} {
  const at = parts.findIndex((p) => p.role === 'root');
  const before = (p: WordPart, i: number) =>
    p.role === 'prefix' || i < at;
  return {
    limb: parts.filter((p, i) => p.note && before(p, i)),
    word: parts.filter(
      (p, i) =>
        p.note &&
        !before(p, i) &&
        (p.role !== 'root' || p.text !== root),
    ),
  };
}

const ROOT = 34;
/** 几段小注排开；放不下时整段整段地折，不从「-ate 动词」中间断。 */
const LABEL =
  'flex flex-wrap gap-x-2.5 font-hand text-base leading-[22px]';
const ROOT_NOTE = `font-hand text-lg leading-[26px] ${ROOT_TONE}`;
const weight = (b: WordBranch) =>
  b.current && 'font-[520] tracking-[-0.01em]';
const wordSize = (b: WordBranch) =>
  b.current ? WORD.current : WORD.other;

/** 字的半高处离词那一行的顶多远（按字号）：枝条对着它。 */
const MID = 0.64;

export function WordTree({
  root,
  branches,
  aside,
  noteLang,
  className,
  ...props
}: Omit<ComponentProps<'div'>, 'children' | 'ref'> & {
  /** 共同的部分与它的意思。 */
  root: WordPart;
  /** 2–4 支。 */
  branches: readonly WordBranch[];
  /** 当前词的补充（读音），写在它的右上。 */
  aside?: ReactNode;
  /** 意思、释义的语言（lang 是词的语言）。 */
  noteLang?: string | undefined;
}) {
  const ruler = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const seen = useMeasured(
    ruler,
    (el) => read(el, list.current, branches),
    list,
  );
  const shape = seen && shapeTree(seen.sizes);
  const across = shape?.mode === 'across';
  const rootY =
    seen && across && seen.ends.length
      ? rootAt(seen.ends)
      : 0;
  return (
    <div
      data-word-tree
      className={cn(
        '[:where(&)]:font-display',
        'relative w-full min-w-0 text-ink',
        className,
      )}
      {...props}
    >
      <Ruler ref={ruler} root={root} branches={branches} />
      <span className='sr-only select-none'>
        {root.text}
      </span>
      <span className='sr-only select-none' lang={noteLang}>
        {root.note}
      </span>
      {shape && seen && (
        <>
          <Limbs
            branches={branches}
            ends={seen.ends}
            across={across}
            root={root.text}
            from={[seen.sizes.root + 6, rootY]}
            noteLang={noteLang}
          />
          <div
            aria-hidden
            className={
              across
                ? 'absolute left-0'
                : 'flex flex-wrap items-baseline gap-x-3'
            }
            style={
              across
                ? { top: rootY - ROOT * MID }
                : undefined
            }
          >
            <Root root={root} noteLang={noteLang} />
          </div>
          <ul
            ref={list}
            className={cn(
              'relative m-0 flex list-none flex-col p-0',
              across ? 'gap-9 py-1' : 'gap-5 pt-4',
            )}
            style={{ paddingLeft: shape.column }}
          >
            {branches.map((b) => (
              <Branch
                key={wordOf(b.parts)}
                branch={b}
                root={root.text}
                size={b.current ? shape.size : shape.other}
                labelled={!across}
                aside={b.current ? aside : undefined}
                noteLang={noteLang}
              />
            ))}
          </ul>
        </>
      )}
    </div>
  );
}

function Root({
  root,
  noteLang,
}: {
  root: WordPart;
  noteLang: string | undefined;
}) {
  return (
    <>
      <span className={cn('block font-[560]', ROOT_TONE)}>
        <WordText size={ROOT} parts={[root]} />
      </span>
      {root.note !== undefined && (
        <span
          lang={noteLang}
          className={cn(ROOT_NOTE, 'block max-w-[7em]')}
        >
          {root.note}
        </span>
      )}
    </>
  );
}

/** 几段的名字与小注，各用自己那段的颜色：「suc- 向下」「-ion 名词」。 */
function PartNotes({
  parts,
  of,
}: {
  parts: readonly WordPart[];
  /** 这几段所在的词。 */
  of: readonly WordPart[];
}) {
  const tone = tones(of);
  return parts.map((p) => (
    <span
      key={of.indexOf(p)}
      className={tone[of.indexOf(p)]}
    >
      {spelled(p)} {p.note}
    </span>
  ));
}

function Branch({
  branch: b,
  root,
  size,
  labelled,
  aside,
  noteLang,
}: {
  branch: WordBranch;
  root: string;
  size: number;
  /** 竖着排时前缀的小注写在词上面；横着排时写在枝条上。 */
  labelled: boolean;
  aside: ReactNode;
  noteLang: string | undefined;
}) {
  const notes = notesOf(b.parts, root);
  const label = labelled && notes.limb.length > 0;
  const tone = tones(b.parts);
  return (
    <li aria-current={b.current ? 'true' : undefined}>
      {(label || aside !== undefined) && (
        <div className='flex flex-wrap items-baseline justify-between gap-x-3'>
          <span
            aria-hidden
            className={LABEL}
            lang={noteLang}
          >
            {label && (
              <PartNotes parts={notes.limb} of={b.parts} />
            )}
          </span>
          {aside !== undefined && (
            <span className='text-base leading-[22px] text-ink-3'>
              {aside}
            </span>
          )}
        </div>
      )}
      <span className='sr-only select-none'>
        {wordOf(b.parts)}
      </span>
      {/* 后缀的小注跟在词后；这一栏放不下就整个折到词下面。 */}
      <div
        aria-hidden
        className='flex flex-wrap items-baseline gap-x-2.5'
      >
        <span data-end className={cn('block', weight(b))}>
          <WordText
            size={size}
            parts={b.parts.map((p, i) => ({
              text: p.text,
              className: tone[i] ?? '',
            }))}
          />
        </span>
        {notes.word.length > 0 && (
          <span
            data-word-notes
            lang={noteLang}
            className={LABEL}
          >
            <PartNotes parts={notes.word} of={b.parts} />
          </span>
        )}
      </div>
      <span className='sr-only select-none' lang={noteLang}>
        {[...notes.limb, ...notes.word]
          .map((p) => `${spelled(p)} ${p.note}`)
          .join('，')}
      </span>
      <span
        lang={noteLang}
        className={cn(
          'block font-serif text-balance',
          b.current
            ? 'mt-0.5 text-[19px] leading-[1.4] font-bold text-ink'
            : 'text-[15px] leading-[1.5] text-ink-3',
        )}
      >
        {b.gloss}
      </span>
    </li>
  );
}

function drawLimb(
  end: Seen['ends'][number],
  b: WordBranch,
  across: boolean,
  from: Spot,
  /** 最上或最下的一支。 */
  outer: boolean,
): { readonly d: string; readonly label: Spot | null } {
  const to: Spot = [end.x - 12, end.y];
  if (!across)
    return {
      label: null,
      d: trace(offshoot(end.top, to), b.current ? 5 : 3.4),
    };
  const { path, label, broken } = limb(
    from,
    to,
    end.label,
    outer && !b.current,
  );
  if (!end.label)
    return {
      label: null,
      d: trace(path, b.current ? 7 : 3.4),
    };
  const onLabel = ([x, y]: Spot) =>
    broken &&
    Math.abs(x - label[0]) < end.label / 2 + 3 &&
    Math.abs(y - label[1]) < 12;
  return {
    label,
    d: trace(path, b.current ? 7 : 3.4, onLabel),
  };
}

/** 枝条与枝条上的字。当前那支最后画，压在别的上面。 */
function Limbs({
  branches,
  root,
  ends,
  across,
  from,
  noteLang,
}: {
  branches: readonly WordBranch[];
  root: string;
  ends: Seen['ends'];
  across: boolean;
  from: Spot;
  noteLang: string | undefined;
}) {
  const drawn = ends
    .flatMap((end, i) => {
      const b = branches[i];
      return b
        ? [
            {
              b,
              ...drawLimb(
                end,
                b,
                across,
                from,
                i === 0 || i === ends.length - 1,
              ),
            },
          ]
        : [];
    })
    .sort(
      (a, z) =>
        Number(a.b.current ?? false) -
        Number(z.b.current ?? false),
    );
  return (
    <div aria-hidden>
      <svg
        aria-hidden
        className='pointer-events-none absolute inset-0 size-full overflow-visible'
      >
        {drawn.map(({ b, d }) => (
          <path
            key={wordOf(b.parts)}
            data-limb={wordOf(b.parts)}
            d={d}
            className={
              b.current
                ? 'fill-ribbon'
                : 'fill-[color-mix(in_oklab,var(--color-ribbon)_50%,var(--color-paper))]'
            }
          />
        ))}
      </svg>
      {drawn.map(
        ({ b, label }) =>
          label && (
            <span
              key={wordOf(b.parts)}
              data-label
              lang={noteLang}
              className={cn(
                LABEL,
                'absolute w-max -translate-x-1/2 -translate-y-1/2',
              )}
              style={{ left: label[0], top: label[1] }}
            >
              <PartNotes
                parts={notesOf(b.parts, root).limb}
                of={b.parts}
              />
            </span>
          ),
      )}
    </div>
  );
}

function Ruler({
  ref,
  root,
  branches,
}: {
  ref: ComponentProps<'div'>['ref'];
  root: WordPart;
  branches: readonly WordBranch[];
}) {
  return (
    <div
      ref={ref}
      aria-hidden
      className='invisible absolute inset-x-0 top-0 h-0 overflow-hidden'
    >
      <div data-root className='w-max'>
        <Root root={root} noteLang={undefined} />
      </div>
      {branches.map((b) => (
        <div key={wordOf(b.parts)} className='w-max'>
          <span data-label className={cn(LABEL, 'w-max')}>
            <PartNotes
              parts={notesOf(b.parts, root.text).limb}
              of={b.parts}
            />
          </span>
          {/* 和画出来的一样一段一段地排：段与段之间不连字距，合起来量会短几个像素。 */}
          <span
            data-word
            className={cn('block w-max', weight(b))}
          >
            <WordText size={wordSize(b)} parts={b.parts} />
          </span>
          <span className='inline-block font-serif text-[15px]'>
            {b.gloss}
          </span>
        </div>
      ))}
    </div>
  );
}

interface Seen {
  readonly sizes: TreeSizes;
  /** 各支画出来以后词在哪：左边、半高处；top 是竖着排时主干的起点。 */
  readonly ends: readonly {
    readonly x: number;
    readonly y: number;
    readonly top: number;
    readonly label: number;
    readonly current: boolean;
  }[];
}

function read(
  ruler: HTMLElement,
  list: HTMLElement | null,
  branches: readonly WordBranch[],
): Seen | null {
  const { width, box } = unscaled(ruler);
  const root = ruler.querySelector('[data-root]');
  if (!width || !root) return null;
  const labels = Array.from(
    ruler.querySelectorAll('[data-label]'),
    (el) => box(el).width,
  );
  const words = Array.from(
    ruler.querySelectorAll('[data-word]'),
    (el) => box(el).width,
  );
  const top = list ? box(list).top + 8 : 0;
  return {
    sizes: {
      width,
      root: box(root).width,
      branches: branches.map((b, i) => ({
        label: labels[i] ?? 0,
        word: words[i] ?? 0,
        current: b.current ?? false,
      })),
    },
    ends: Array.from(
      list?.querySelectorAll('[data-end]') ?? [],
      (el, i) => {
        const b = box(el);
        return {
          x: b.left,
          y: b.top + (b.height / 1.16) * MID,
          top,
          label: labels[i] ?? 0,
          current: branches[i]?.current ?? false,
        };
      },
    ),
  };
}
