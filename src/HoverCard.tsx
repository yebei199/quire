// 悬停卡片：正文里一个词、一个名字的详情。鼠标停一会儿打开，移进卡片不关，移开一会儿关上；Tab 停在触发处也打开，
// 回车打开并把焦点送进卡片；Esc 关上。手指点一下从底部升起成抽屉（Dialog 的 sheet），下拉、点外面关上。
//
// 一片内容包一个 HoverCard，里面几百个 HoverCardTrigger 共用这一个浮层，内容到打开时才按触发处的 value 算。
// 不用 Radix 的 HoverCard：它一个 Root 只认一个触发处，忽略触屏，也不让键盘进卡片。浮层的定位、避开边缘、Esc、
// 点外面关上用 Radix Popover，贴在一个虚拟的锚上（触发处被指着的那一行）；停多久开、移开多久关在 hoverIntent.ts。
//
// 卡片分两块：HoverCardBody（内容，高了自己滚）与 HoverCardFooter（底边的操作条）。
import { Popover as P } from 'radix-ui';
import {
  type ComponentProps,
  createContext,
  Fragment,
  type ReactNode,
  type RefObject,
  useContext,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from 'react';
import { cn } from './cn.ts';
import {
  Dialog,
  DialogBody,
  DialogContent,
  DialogTitle,
  focusBody,
} from './Dialog.tsx';
import { FLOAT } from './float.ts';
import {
  type HoverAt,
  type HoverIntent,
  hoverIntent,
  lineAt,
} from './hoverIntent.ts';
import { useLayer } from './layer.tsx';

interface Shared {
  readonly intent: HoverIntent;
  /** 触发处标着它属于哪一张卡片：点在自己的触发处上不算点外面。 */
  readonly id: string;
  readonly openDelay: number;
  readonly leave: () => void;
}

const Group = createContext<Shared | null>(null);

/** 键盘焦点在这里面（鼠标点过的按钮不算）：正在用，鼠标移开也不关。 */
const inUse = (el: HTMLElement | null) =>
  el !== null &&
  (el.matches(':focus-visible') ||
    el.querySelector(':focus-visible') !== null);

export function HoverCard({
  label,
  card,
  children,
  openDelay = 300,
  closeDelay = 200,
  container,
  boundary,
  className,
}: {
  /** 卡片的名字，读屏打开时念。 */
  label: (value: string) => string;
  /** 卡片的内容（HoverCardBody 与 HoverCardFooter），打开时才算；close 给操作条里做完就收起的按钮。 */
  card: (value: string, close: () => void) => ReactNode;
  /** 带着触发处的那片内容。 */
  children: ReactNode;
  /** 停多久打开（毫秒）。 */
  openDelay?: number;
  /** 移开多久关上（毫秒）。 */
  closeDelay?: number;
  container?: HTMLElement | null;
  /**
   * 贴着文字的卡片留在这个元素里（正文的那张纸），不盖到旁边的栏上；不给就只避开视口边。词在哪都不盖住它，
   * 这个元素上下摆不开时放开上下、只守左右，窄得放不下一张卡片时不算。抽屉不受它管。
   */
  boundary?: Boundary;
  className?: string;
}) {
  const [intent] = useState(hoverIntent);
  const id = useId();
  const surface = useRef<HTMLDivElement | null>(null);
  const shared = useMemo<Shared>(
    () => ({
      intent,
      id,
      openDelay,
      leave: () =>
        intent.closeSoon(
          closeDelay,
          () =>
            inUse(surface.current) ||
            inUse(intent.at()?.trigger ?? null),
        ),
    }),
    [intent, id, openDelay, closeDelay],
  );
  useEffect(() => intent.hold, [intent]);
  return (
    <Group.Provider value={shared}>
      {children}
      <Surface
        shared={shared}
        surface={surface}
        label={label}
        card={card}
        container={container}
        boundary={boundary}
        className={className}
      />
    </Group.Provider>
  );
}

/** 开着的那一张。单独一个组件：开关时只有它重画，正文不动。 */
function Surface({
  shared,
  surface,
  label,
  card,
  container,
  boundary,
  className,
}: {
  shared: Shared;
  surface: RefObject<HTMLDivElement | null>;
  container: HTMLElement | null | undefined;
  boundary: Boundary | undefined;
  className: string | undefined;
} & Pick<
  ComponentProps<typeof HoverCard>,
  'label' | 'card'
>) {
  const { intent, id, leave } = shared;
  const layer = useLayer(container);
  const at = useSyncExternalStore(
    intent.subscribe,
    intent.at,
    intent.at,
  );
  // 关上时焦点在不在卡片里：在才还给触发处，只是悬停看一眼的不动焦点。
  const back = useRef<HTMLElement | null>(null);
  // 卡片已经开着（悬停开的）再按回车：焦点这时进去；刚打开的由 onOpenAutoFocus 送。
  useEffect(() => {
    if (at?.focus && surface.current)
      focusBody(surface.current);
  }, [at, surface]);
  const anchor = useMemo(() => at && lineAnchor(at), [at]);
  const within = useMemo(
    () =>
      anchor &&
      roomIn(
        resolve(boundary),
        anchor.getBoundingClientRect(),
      ),
    [anchor, boundary],
  );
  const [strip, setStrip] = useState<HTMLElement | null>(
    null,
  );
  if (!at || !anchor) return null;

  const close = () => {
    back.current = surface.current?.contains(
      document.activeElement,
    )
      ? at.trigger
      : null;
    intent.close();
  };
  const common = {
    ref: surface,
    onCloseAutoFocus: (e: Event) => {
      e.preventDefault();
      // 点外面关上时焦点可能已经给了别处，不抢。
      if (document.activeElement === document.body)
        back.current?.focus({ preventScroll: true });
      back.current = null;
      // 还回来的焦点不算走到触发处，不再打开。
      intent.hold();
    },
    onInteractOutside: (e: Event) => {
      if (
        e.target instanceof Element &&
        e.target.closest(`[data-hover-card="${id}"]`)
      )
        e.preventDefault();
    },
  };
  const inner = (
    // 换了触发处就是另一张卡片：里面的状态、滚到哪都从头来。
    <Fragment key={at.card}>
      {card(at.value, close)}
    </Fragment>
  );
  if (at.surface === 'sheet')
    return (
      <Dialog
        open
        modal={false}
        onOpenChange={(open) => !open && close()}
      >
        <DialogContent
          place='sheet'
          container={layer ?? null}
          aria-describedby={undefined}
          {...common}
          className={cn('pb-0', className)}
        >
          <DialogTitle className='sr-only'>
            {label(at.value)}
          </DialogTitle>
          {inner}
          <KeepInView
            trigger={at.trigger}
            surface={surface}
          />
        </DialogContent>
      </Dialog>
    );
  return (
    <P.Root open onOpenChange={(open) => !open && close()}>
      <P.Anchor virtualRef={{ current: anchor }} />
      {within?.keep === 'sides' && (
        // 只守左右时的边界：和那个元素一样宽、上下到视口边的一条，看不见、不接事件。
        <span
          ref={setStrip}
          aria-hidden
          className='pointer-events-none invisible fixed inset-y-0'
          style={{ left: within.left, width: within.width }}
        />
      )}
      <P.Portal container={layer}>
        <P.Content
          aria-label={label(at.value)}
          align='start'
          // 内容区的左内边距：卡片里的字与触发处的字从同一条竖线起。
          alignOffset={-24}
          sideOffset={8}
          collisionPadding={8}
          collisionBoundary={
            within?.keep === 'all'
              ? within.element
              : within
                ? strip
                : []
          }
          {...common}
          onOpenAutoFocus={(e) => {
            e.preventDefault();
            if (
              at.focus &&
              e.currentTarget instanceof HTMLElement
            )
              focusBody(e.currentTarget);
          }}
          onPointerEnter={intent.hold}
          onPointerLeave={leave}
          className={cn(
            FLOAT,
            'flex max-h-(--radix-popover-content-available-height) w-[min(460px,var(--radix-popover-content-available-width))] flex-col text-base',
            className,
          )}
        >
          {inner}
        </P.Content>
      </P.Portal>
    </P.Root>
  );
}

type Boundary =
  HTMLElement | null | RefObject<HTMLElement | null>;

const resolve = (b: Boundary | undefined) =>
  b && 'current' in b ? b.current : (b ?? null);

/** 卡片至少要这么大才读得了（含两边各 8px 的空）。 */
const READABLE = { width: 296, height: 256 } as const;

/** 这个边界怎么守：上下总有一边摆得开就四边都守，不然只守左右，太窄就不守（null）。 */
function roomIn(
  element: HTMLElement | null,
  line: DOMRect,
) {
  if (!element) return null;
  const r = element.getBoundingClientRect();
  if (r.width < READABLE.width) return null;
  const above = line.top - Math.max(0, r.top);
  const below =
    Math.min(innerHeight, r.bottom) - line.bottom;
  return {
    element,
    left: r.left,
    width: r.width,
    keep:
      Math.max(above, below) >= READABLE.height
        ? ('all' as const)
        : ('sides' as const),
  };
}

/** 触发处的那一行，跟着滚动与重排走；contextElement 让定位知道哪几层滚动时要重对。 */
function lineAnchor({ trigger, line }: HoverAt) {
  return {
    contextElement: trigger,
    getBoundingClientRect: () =>
      trigger.getClientRects()[line] ??
      trigger.getBoundingClientRect(),
  };
}

/** 抽屉升起来会盖住下半屏：点的那个词在它底下时，把页面滚到词露在抽屉上面。内容后到、抽屉长高了再对一次。 */
function KeepInView({
  trigger,
  surface,
}: {
  trigger: HTMLElement;
  surface: RefObject<HTMLDivElement | null>;
}) {
  useEffect(() => {
    const sheet = surface.current;
    if (!sheet) return;
    const reveal = new ResizeObserver(() => {
      const was = trigger.style.scrollMarginBottom;
      trigger.style.scrollMarginBottom = `${sheet.offsetHeight + 16}px`;
      trigger.scrollIntoView({
        block: 'nearest',
        behavior: matchMedia(
          '(prefers-reduced-motion: reduce)',
        ).matches
          ? 'auto'
          : 'smooth',
      });
      trigger.style.scrollMarginBottom = was;
    });
    reveal.observe(sheet);
    return () => reveal.disconnect();
  }, [trigger, surface]);
  return null;
}

/**
 * 正文里的一处触发：行内的文字，照常换行。平时的样子由调用方给（mark-underline、mark-highlight）；
 * 开着时（data-state=open）是 mark-selected。
 */
export function HoverCardTrigger({
  value,
  className,
  ...props
}: Omit<
  ComponentProps<'span'>,
  | 'ref'
  | 'role'
  | 'onPointerEnter'
  | 'onPointerLeave'
  | 'onPointerDown'
  | 'onFocus'
  | 'onBlur'
  | 'onClick'
  | 'onKeyDown'
> & {
  /** 交给 HoverCard 的 label 与 card，说明是哪一个。 */
  value: string;
}) {
  const shared = useContext(Group);
  if (!shared)
    throw new Error(
      'HoverCardTrigger must be inside a HoverCard',
    );
  const { intent, id, openDelay, leave } = shared;
  const ref = useRef<HTMLSpanElement>(null);
  const touched = useRef(false);
  const isOpen = () =>
    ref.current !== null &&
    intent.at()?.trigger === ref.current;
  const open = useSyncExternalStore(
    intent.subscribe,
    isOpen,
    () => false,
  );
  // 这一处从页面上没了（列表重读、换了一篇）：卡片没处可贴，关上。
  useEffect(() => {
    const el = ref.current;
    return () => {
      if (intent.at()?.trigger === el) intent.close();
    };
  }, [intent]);

  /** y 是指针的高度；键盘打开时没有，贴最后一行，卡片不盖住词的后半截。 */
  const here = (
    trigger: HTMLElement,
    y: number | null,
    how: Pick<HoverAt, 'surface' | 'focus'>,
  ): HoverAt => {
    const lines = trigger.getClientRects();
    return {
      trigger,
      value,
      line:
        y === null ? lines.length - 1 : lineAt(lines, y),
      ...how,
    };
  };
  const enter = (trigger: HTMLElement) =>
    intent.open(
      here(trigger, null, { surface: 'card', focus: true }),
    );

  return (
    // biome-ignore lint/a11y/useSemanticElements: <button> 是一整块，不能在行间断开；正文里的词要照常换行。
    <span
      {...props}
      ref={ref}
      role='button'
      tabIndex={props.tabIndex ?? 0}
      aria-haspopup='dialog'
      aria-expanded={open}
      data-state={open ? 'open' : 'closed'}
      data-hover-card={id}
      className={cn(
        'focus-ring cursor-pointer rounded-tight data-[state=open]:mark-selected',
        className,
      )}
      onPointerEnter={(e) => {
        if (e.pointerType === 'touch') return;
        if (isOpen()) intent.hold();
        else
          intent.openSoon(
            here(e.currentTarget, e.clientY, {
              surface: 'card',
              focus: false,
            }),
            openDelay,
          );
      }}
      onPointerLeave={(e) => {
        if (e.pointerType !== 'touch') leave();
      }}
      onPointerDown={(e) => {
        touched.current = e.pointerType === 'touch';
      }}
      onFocus={(e) => {
        // 只认键盘走到的；点按带来的焦点由点击管。
        if (e.currentTarget.matches(':focus-visible'))
          intent.openSoon(
            here(e.currentTarget, null, {
              surface: 'card',
              focus: false,
            }),
            openDelay,
          );
      }}
      onBlur={() => {
        // 还没开就走了：不开。已经开着的，焦点去了卡片以外由浮层自己关。
        if (!isOpen()) intent.hold();
      }}
      onClick={(e) => {
        const touch = touched.current;
        touched.current = false;
        if (touch && isOpen()) intent.close();
        else if (touch)
          intent.open(
            here(e.currentTarget, e.clientY, {
              surface: 'sheet',
              focus: true,
            }),
          );
        // 读屏、语音控制的点按没有指针（detail 为 0），同回车。
        else if (e.detail === 0) enter(e.currentTarget);
        else if (!isOpen())
          intent.open(
            here(e.currentTarget, e.clientY, {
              surface: 'card',
              focus: false,
            }),
          );
      }}
      onKeyDown={(e) => {
        if (e.key !== 'Enter' && e.key !== ' ') return;
        e.preventDefault();
        enter(e.currentTarget);
      }}
    />
  );
}

/**
 * 卡片的内容：高出屏幕时自己滚，底边的操作条不动。最下面 32px 淡出，看得出底下还有；它正好是下内边距那么高，
 * 滚到底或本来就放得下时，淡掉的只是空白。
 */
export function HoverCardBody({
  className,
  ...props
}: ComponentProps<'div'>) {
  return (
    <DialogBody
      className={cn(
        'mask-b-from-[calc(100%-32px)] px-6 pt-6 pb-8',
        className,
      )}
      {...props}
    />
  );
}

/** 底边的操作：同一张纸上的一排，不另起底色；头一个是 ink 的胶囊，其余 ghost，键用 Kbd 的 plain。放不下就折到下一行。 */
export function HoverCardFooter({
  className,
  ...props
}: ComponentProps<'div'>) {
  return (
    <div
      className={cn(
        'flex flex-none flex-wrap items-center gap-x-1 gap-y-2 px-6 pb-[max(18px,env(safe-area-inset-bottom))]',
        className,
      )}
      {...props}
    />
  );
}
