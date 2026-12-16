// 荧光笔刷过的一段正文：行内元素，里面放什么都行（字、HoverCardTrigger、按钮），照常换行，一行一笔手写的刷痕垫在字底下。
// 用在正在读的那一句这样长短不定、跨几行的文字上；一个词用 mark-highlight、mark-selected 就够。
//
// 颜色是 CSS 变量 --brush（默认荧光笔的 --color-mark），用 className='[--brush:…]' 换；字色不受影响。
// 笔只刷在这段自己的字上：和前后的句子挨着时停在空当里，两侧没有字才各多出一点；段首段尾的空白不算。
// 笔的粗细、高低按字号走，行距紧时变细，不压上下行。怎么排在 brushLayout.ts，笔画在 pen.ts。
// 画之前先量，量与画在同一帧里，不闪；字体换上、宽窄变了、前后的字变了都重新量。读屏不念。
import {
  type ComponentProps,
  useLayoutEffect,
  useReducer,
  useRef,
} from 'react';
import {
  type Box,
  type Sweep,
  sweeps,
  type Type,
} from './brushLayout.ts';
import { cn } from './cn.ts';
import { brush } from './pen.ts';
import { unscaled, useMeasured } from './useMeasured.ts';

export function Brushed({
  className,
  children,
  ...props
}: Omit<ComponentProps<'span'>, 'ref'>) {
  const root = useRef<HTMLSpanElement>(null);
  const origin = useRef<HTMLSpanElement>(null);
  const block = useRef<HTMLElement | null>(null);
  const [, again] = useReducer((n: number) => n + 1, 0);
  useLayoutEffect(() => {
    if (root.current) block.current = blockOf(root.current);
  });
  const strokes = useMeasured(
    origin,
    (el) =>
      root.current && block.current
        ? read(root.current, block.current, el)
        : null,
    block,
  );
  // 段落的大小没变，字也可能挪了（前面一个词换了字重、换了一句）；字体换上来同样。重画一次，画完就会重新量。
  useLayoutEffect(() => {
    if (!block.current) return;
    const moved = new MutationObserver(again);
    moved.observe(block.current, {
      subtree: true,
      childList: true,
      characterData: true,
      attributeFilter: ['class', 'style'],
    });
    document.fonts?.addEventListener('loadingdone', again);
    return () => {
      moved.disconnect();
      document.fonts?.removeEventListener(
        'loadingdone',
        again,
      );
    };
  }, []);
  return (
    <span
      ref={root}
      // isolate：笔画垫在自己的字底下，又不会沉到外面那张纸的底色后面去。
      className={cn('relative isolate', className)}
      {...props}
    >
      <span
        ref={origin}
        aria-hidden
        className='pointer-events-none absolute top-0 left-0 -z-1 -ml-[100px] h-0 w-[100px] select-none'
      >
        <span className='invisible absolute block h-0 w-full overflow-hidden whitespace-nowrap'>
          {/* 量字体用的样字：写在伪元素里，不混进这段的文字。后面那个零大小的块坐在基线上。 */}
          <span
            data-sample
            className="before:content-['Hxgp字']"
          />
          <span
            data-baseline
            className='inline-block size-0'
          />
        </span>
        <svg
          aria-hidden
          className='absolute top-0 left-0 size-px overflow-visible fill-[var(--brush,var(--color-mark))]'
        >
          {strokes?.map((s) => (
            <path
              key={s.y}
              data-brush
              d={brush(s.from, s.to, s.y, s.size)}
            />
          ))}
        </svg>
      </span>
      {children}
    </span>
  );
}

/** 这段文字排在哪个块里：往上第一个不是行内的。 */
function blockOf(el: HTMLElement): HTMLElement {
  let at = el.parentElement;
  while (at && getComputedStyle(at).display === 'inline')
    at = at.parentElement;
  return at ?? document.body;
}

/** 占着行里位置的字：注音、只给读屏的、量尺里的都不算。 */
function inFlow(node: Node, within: Element) {
  for (
    let el = node.parentElement;
    el && el !== within;
    el = el.parentElement
  ) {
    if (el.localName === 'rt') return false;
    const { position } = getComputedStyle(el);
    if (position === 'absolute' || position === 'fixed')
      return false;
  }
  return true;
}

function* texts(walker: TreeWalker, back = false) {
  for (
    let n = back
      ? walker.previousNode()
      : walker.nextNode();
    n;
    n = back ? walker.previousNode() : walker.nextNode()
  )
    yield n as Text;
}

/** 一段字符的矩形；第一个与最后一个不是空白的字符之间。 */
function ink(
  node: Text,
  pick: 'all' | 'first' | 'last',
): readonly DOMRect[] {
  const { data } = node;
  const first = data.search(/\S/);
  if (first < 0) return [];
  const last = data.trimEnd().length;
  const range = document.createRange();
  range.setStart(node, pick === 'last' ? last - 1 : first);
  range.setEnd(node, pick === 'first' ? first + 1 : last);
  return Array.from(range.getClientRects()).filter(
    (r) => r.width > 0,
  );
}

/** 这段前面（后面）挨着的第一个字，隔着多远都算；在不在同一行由排版去看。 */
function neighbour(
  root: Element,
  block: Element,
  back: boolean,
): DOMRect | null {
  const walker = document.createTreeWalker(
    block,
    NodeFilter.SHOW_TEXT,
  );
  walker.currentNode = root;
  for (const n of texts(walker, back)) {
    if (root.contains(n) || !inFlow(n, block)) continue;
    const rects = ink(n, back ? 'last' : 'first');
    const r = back ? rects.at(-1) : rects[0];
    if (r) return r;
  }
  return null;
}

const SQUARE =
  /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Hangul}]/gu;

function read(
  root: HTMLElement,
  block: HTMLElement,
  origin: HTMLElement,
): readonly Sweep[] | null {
  const sample = origin.querySelector('[data-sample]');
  const base = origin.querySelector('[data-baseline]');
  const { width, box } = unscaled(origin);
  if (!width || !sample || !base) return null;
  const own = Array.from(
    texts(
      document.createTreeWalker(root, NodeFilter.SHOW_TEXT),
    ),
  ).filter((n) => inFlow(n, root));
  const line = box(sample);
  const style = getComputedStyle(root);
  const size = Number.parseFloat(style.fontSize);
  const words = own.map((n) => n.data).join('');
  const type: Type = {
    size,
    pitch:
      Number.parseFloat(style.lineHeight) || size * 1.2,
    height: line.height,
    ascent: box(base).top - line.top,
    square:
      (words.match(SQUARE)?.length ?? 0) * 2 >
      words.replace(/\s/g, '').length,
  };
  const beside = (back: boolean): Box | null => {
    const r = neighbour(root, block, back);
    return r && box(r);
  };
  const view = document.documentElement.clientWidth;
  return sweeps(
    own.flatMap((n) => ink(n, 'all')).map(box),
    type,
    {
      before: beside(true),
      after: beside(false),
      edge: [
        box(new DOMRect(0, 0)).left,
        box(new DOMRect(view, 0)).left,
      ],
    },
  );
}
