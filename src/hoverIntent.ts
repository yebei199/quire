// 悬停卡片的状态：一片内容里的触发处共用一份，同一时刻至多开着一个。只管「什么时候开、什么时候关」，不碰 React：
// 停一会儿才开，移开一会儿才关，期间移进卡片或移回来就不关；开着时移到另一个触发处，停够了直接换过去，不先关。

/** 卡片现在开在哪。 */
export interface HoverAt {
  readonly trigger: HTMLElement;
  /** 触发处给的值，卡片的内容按它算。 */
  readonly value: string;
  /** 贴着触发处的第几行：行内文字换行后是几段，外接矩形会横跨整栏，所以只贴其中一段。 */
  readonly line: number;
  /** 鼠标、键盘开的是贴着文字的卡片；手指点开的是贴底的抽屉。 */
  readonly surface: 'card' | 'sheet';
  /** 打开时焦点进卡片（回车、读屏的点按、手指）；悬停与 Tab 经过不动焦点。 */
  readonly focus: boolean;
}

/** 开着的那一张：card 每换一个触发处加一，同一处再按回车不变（里面的内容不重来）。 */
type OpenCard = HoverAt & { readonly card: number };

export interface HoverIntent {
  readonly at: () => OpenCard | null;
  readonly subscribe: (changed: () => void) => () => void;
  /** 马上开（或换过去）。 */
  readonly open: (at: HoverAt) => void;
  /** 停够了再开。 */
  readonly openSoon: (at: HoverAt, delay: number) => void;
  /** 离开一会儿就关；到点时 stay 说还在用（键盘焦点在里面）就不关。 */
  readonly closeSoon: (
    delay: number,
    stay: () => boolean,
  ) => void;
  /** 取消还没到点的开与关（移进了卡片）。 */
  readonly hold: () => void;
  readonly close: () => void;
}

export function hoverIntent(): HoverIntent {
  let now: OpenCard | null = null;
  let cards = 0;
  let timer: ReturnType<typeof setTimeout> | undefined;
  const listeners = new Set<() => void>();
  const hold = () => clearTimeout(timer);
  const set = (next: HoverAt | null) => {
    hold();
    if (next === now) return;
    if (next && next.trigger !== now?.trigger) cards += 1;
    now = next && { ...next, card: cards };
    for (const changed of listeners) changed();
  };
  return {
    at: () => now,
    subscribe: (changed) => {
      listeners.add(changed);
      return () => listeners.delete(changed);
    },
    open: set,
    openSoon: (at, delay) => {
      hold();
      timer = setTimeout(() => set(at), delay);
    },
    closeSoon: (delay, stay) => {
      hold();
      timer = setTimeout(() => {
        if (!stay()) set(null);
      }, delay);
    },
    hold,
    close: () => set(null),
  };
}

type Line = Pick<DOMRect, 'top' | 'bottom'>;

/** 纵坐标 y 落在哪一行（不在任何一行上时取最近的）。 */
export function lineAt(
  lines: ArrayLike<Line>,
  y: number,
): number {
  const away = (r: Line) =>
    Math.max(r.top - y, y - r.bottom, 0);
  return Array.from(lines).reduce(
    (best, r, i, all) =>
      away(r) < away(all[best] ?? r) ? i : best,
    0,
  );
}
