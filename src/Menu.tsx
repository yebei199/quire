// 按钮加弹出菜单（Radix DropdownMenu）：role=menu、↑↓ Home End 与首字母找项、Esc 与点外面关上并把焦点还给按钮、
// 子菜单 → 打开。打开时焦点在勾着的单选项或第一项上（enter）。项的外观在 float.ts，与右键菜单（ContextMenu.tsx）、下拉（Select.tsx）同一套。
// 弹出层默认进 document.body；挂在某个栏里（不进 body）时给 container，或在外面包一层 LayerRoot（layer.tsx）。
import { Check, ChevronRight } from 'lucide-react';
import { DropdownMenu as M } from 'radix-ui';
import {
  type ComponentProps,
  createContext,
  type ReactNode,
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { cn } from './cn.ts';
import {
  DANGER,
  FLOAT,
  INDICATOR,
  INSET,
  ITEM,
  LABEL,
  LIST,
  SEPARATOR,
  TRAIL,
} from './float.ts';
import { useLayer } from './layer.tsx';

export const Menu = M.Root;
export const MenuTrigger = M.Trigger;
export const MenuGroup = M.Group;
export const MenuRadioGroup = M.RadioGroup;
export const MenuSub = M.Sub;

/**
 * 打开时焦点进哪一项：勾着的单选项（收藏的状态），不然第一个能选的；键盘、鼠标打开都一样（WAI-ARIA 的菜单按钮），
 * 接着按 ↓、回车就从这里走。Radix 默认先把焦点给菜单本身，只在键盘打开时才挪到第一项（不看勾着的）。
 */
function enter(e: Event) {
  e.preventDefault();
  const menu = e.currentTarget as HTMLElement;
  const item =
    menu.querySelector<HTMLElement>(
      '[role=menuitemradio][aria-checked=true]:not([data-disabled])',
    ) ??
    menu.querySelector<HTMLElement>(
      '[role^=menuitem]:not([data-disabled])',
    );
  (item ?? menu).focus({ preventScroll: true });
}

/**
 * Radix 的 Menu 收 onOpenAutoFocus（打开时焦点放哪），DropdownMenu 的类型没列出它，照样往下传；以展开的写法给，
 * 不过多余属性的检查。
 */
const OPEN_FOCUS = { onOpenAutoFocus: enter };

/**
 * 共用的菜单最近贴着的那个元素（AnchoredMenu 提供）：关上时焦点还给它。关上那一刻菜单已不贴着谁，所以给的是一个
 * 记着最近一个的 ref。不在 AnchoredMenu 里是 null。
 */
const Anchored = createContext<{
  readonly current: HTMLElement | null;
} | null>(null);

export function MenuContent({
  className,
  container,
  sideOffset = 6,
  align = 'start',
  onCloseAutoFocus,
  ...props
}: ComponentProps<typeof M.Content> & {
  container?: HTMLElement | null;
}) {
  const layer = useLayer(container);
  const anchor = useContext(Anchored);
  return (
    <M.Portal container={layer}>
      <M.Content
        sideOffset={sideOffset}
        align={align}
        collisionPadding={8}
        {...OPEN_FOCUS}
        onCloseAutoFocus={(e) => {
          onCloseAutoFocus?.(e);
          const back = anchor?.current;
          if (!back || e.defaultPrevented) return;
          e.preventDefault();
          back.focus({ preventScroll: true });
        }}
        className={cn(
          FLOAT,
          LIST,
          'max-h-(--radix-dropdown-menu-content-available-height)',
          className,
        )}
        {...props}
      />
    </M.Portal>
  );
}

export function MenuItem({
  className,
  danger = false,
  inset = false,
  trail,
  children,
  ...props
}: ComponentProps<typeof M.Item> & {
  /** 有图标的菜单里没图标的项：让出图标位。 */
  inset?: boolean;
  /** 改不回来的（屏蔽、删除）：警示色。 */
  danger?: boolean;
  /** 右边的快捷键或补充。 */
  trail?: ReactNode;
}) {
  return (
    <M.Item
      className={cn(
        ITEM,
        inset && INSET,
        danger && DANGER,
        className,
      )}
      {...props}
    >
      {/* asChild（一项是链接）时只能有一个子元素：没有 trail 就不另包一层。 */}
      {trail === undefined ? (
        children
      ) : (
        <>
          {children}
          <span className={TRAIL}>{trail}</span>
        </>
      )}
    </M.Item>
  );
}

export function MenuCheckboxItem({
  className,
  children,
  ...props
}: ComponentProps<typeof M.CheckboxItem>) {
  return (
    <M.CheckboxItem
      className={cn(ITEM, INSET, className)}
      {...props}
    >
      <span className={INDICATOR}>
        <M.ItemIndicator>
          <Check className='text-accent' />
        </M.ItemIndicator>
      </span>
      {children}
    </M.CheckboxItem>
  );
}

export function MenuRadioItem({
  className,
  children,
  ...props
}: ComponentProps<typeof M.RadioItem>) {
  return (
    <M.RadioItem
      className={cn(ITEM, INSET, className)}
      {...props}
    >
      <span className={INDICATOR}>
        <M.ItemIndicator>
          <Check className='text-accent' />
        </M.ItemIndicator>
      </span>
      {children}
    </M.RadioItem>
  );
}

export function MenuLabel({
  className,
  ...props
}: ComponentProps<typeof M.Label>) {
  return (
    <M.Label className={cn(LABEL, className)} {...props} />
  );
}

export function MenuSeparator({
  className,
  ...props
}: ComponentProps<typeof M.Separator>) {
  return (
    <M.Separator
      className={cn(SEPARATOR, className)}
      {...props}
    />
  );
}

export function MenuSubTrigger({
  className,
  children,
  ...props
}: ComponentProps<typeof M.SubTrigger>) {
  return (
    <M.SubTrigger
      className={cn(
        ITEM,
        'data-[state=open]:bg-ink/8',
        className,
      )}
      {...props}
    >
      {children}
      <ChevronRight className='ml-auto' />
    </M.SubTrigger>
  );
}

export function MenuSubContent({
  className,
  ...props
}: ComponentProps<typeof M.SubContent>) {
  const layer = useLayer(undefined);
  return (
    <M.Portal container={layer}>
      <M.SubContent
        sideOffset={4}
        collisionPadding={8}
        className={cn(FLOAT, LIST, className)}
        {...props}
      />
    </M.Portal>
  );
}

/** 共用菜单现在开在哪：贴着哪个元素，给的是哪个键（调用方用它算内容，如一行的数据）。 */
type At<K> = {
  readonly anchor: HTMLElement;
  readonly key: K;
};

export interface AnchoredMenuState<K> {
  /** 开着时贴着的元素与键；关着是 null。 */
  readonly at: At<K> | null;
  /** 在 anchor 上开（已开着别处就换到这里）。 */
  readonly open: (anchor: HTMLElement, key: K) => void;
  readonly close: () => void;
  /**
   * 按钮的点击：开着的就是这个元素则关上，不然在它上面开。点外面会先把菜单关上再来点击，单靠 at 会立刻又开；
   * 所以按钮的 onPointerDown 接 press 记下按下时它开没开。
   */
  readonly toggle: (anchor: HTMLElement, key: K) => void;
  readonly press: (e: {
    currentTarget: HTMLElement;
  }) => void;
}

/**
 * 一列里只放一个菜单（AnchoredMenu）的状态：每一项只有一个普通按钮，点哪个菜单就贴到哪个、内容按它的键算，
 * 不为每一项挂一个 Menu 根（一屏几十上百项时，挂上的代价在滚动里很可观）。函数引用不变，项可以 memo。
 */
export function useAnchoredMenu<K>(): AnchoredMenuState<K> {
  const [at, setAt] = useState<At<K> | null>(null);
  const now = useRef(at);
  const pressedOpen = useRef(false);
  useLayoutEffect(() => {
    now.current = at;
  }, [at]);
  const open = useCallback(
    (anchor: HTMLElement, key: K) => setAt({ anchor, key }),
    [],
  );
  const close = useCallback(() => setAt(null), []);
  const press = useCallback(
    (e: { currentTarget: HTMLElement }) => {
      pressedOpen.current =
        now.current?.anchor === e.currentTarget;
    },
    [],
  );
  const toggle = useCallback(
    (anchor: HTMLElement, key: K) => {
      const wasOpen =
        pressedOpen.current ||
        now.current?.anchor === anchor;
      pressedOpen.current = false;
      setAt(wasOpen ? null : { anchor, key });
    },
    [],
  );
  return useMemo(
    () => ({ at, open, close, toggle, press }),
    [at, open, close, toggle, press],
  );
}

/**
 * 看不见的锚：跟着 anchor 的位置与大小（滚动、缩放时重对）。Radix 的菜单只认自己的 Trigger 当锚，
 * 这个替身就是那个 Trigger，真正的按钮留在列表里。
 */
function AnchorProxy({
  anchor,
  ...props
}: ComponentProps<'span'> & {
  anchor: HTMLElement | null;
}) {
  const ref = useRef<HTMLSpanElement | null>(null);
  useLayoutEffect(() => {
    const proxy = ref.current;
    if (!anchor || !proxy) return;
    const follow = () => {
      const r = anchor.getBoundingClientRect();
      proxy.style.inset = `${r.top}px auto auto ${r.left}px`;
      proxy.style.width = `${r.width}px`;
      proxy.style.height = `${r.height}px`;
    };
    follow();
    window.addEventListener('scroll', follow, true);
    window.addEventListener('resize', follow);
    return () => {
      window.removeEventListener('scroll', follow, true);
      window.removeEventListener('resize', follow);
    };
  }, [anchor]);
  return (
    <span
      {...props}
      ref={(el) => {
        ref.current = el;
        const forwarded = (props as { ref?: unknown }).ref;
        if (typeof forwarded === 'function') forwarded(el);
      }}
      aria-hidden
      className='pointer-events-none fixed'
    />
  );
}

/**
 * 一列项共用的那一个菜单：anchor 是列表里被点的按钮，菜单贴着它开；里面放 MenuContent 与项（按 menu.at.key 算）。
 * 焦点、Esc、方向键、读屏名都与 Menu 一样，关上时焦点还给那个按钮。
 */
export function AnchoredMenu<K>({
  menu,
  modal = true,
  children,
}: {
  menu: AnchoredMenuState<K>;
  modal?: boolean;
  children: ReactNode;
}) {
  const anchor = menu.at?.anchor ?? null;
  const last = useRef<HTMLElement | null>(null);
  const { close } = menu;
  useLayoutEffect(() => {
    if (anchor) last.current = anchor;
  }, [anchor]);
  // 贴着的那个元素从页面上没了（列表重读、行被卸掉）：菜单没处可贴，关上，不留在原位。
  useEffect(() => {
    if (!anchor) return;
    const watch = new MutationObserver(() => {
      if (!anchor.isConnected) close();
    });
    watch.observe(document.body, {
      childList: true,
      subtree: true,
    });
    return () => watch.disconnect();
  }, [anchor, close]);
  return (
    <M.Root
      open={anchor !== null}
      onOpenChange={(open) => {
        if (!open) menu.close();
      }}
      modal={modal}
    >
      <M.Trigger asChild>
        <AnchorProxy anchor={anchor} />
      </M.Trigger>
      <Anchored.Provider value={last}>
        {children}
      </Anchored.Provider>
    </M.Root>
  );
}
