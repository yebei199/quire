// 组合框：输入框连着一列候选（找人、找条目），打字筛、方向键挑、回车选。按键见 comboKeys.ts，
// 弹出层用 Radix Popover 锚在输入框上：焦点留在输入框、不进弹出层；点输入框以外才收起。
// 已选的（多选时）由 chips 画在框里、输入框前面；空框里退格交给 onPop（去掉最后一个）。只选一个的（closeOnPick）选了就收起，
// 框下面露出选了之后的那一步（确认、说明）。给了 selected 是勾选式的多选（按人筛条目）：列表 aria-multiselectable，
// 选上的项前打勾、aria-selected，点一个是加上或去掉，已选的另写在别处时不必给 chips。
// icon 是框里输入框前的图标（放大镜）；disabled 时整个框停用（选够了），placeholder 写为什么。
import { Check } from 'lucide-react';
import { Popover as P } from 'radix-ui';
import {
  type ReactNode,
  type RefObject,
  useId,
  useRef,
  useState,
} from 'react';
import { cn } from './cn.ts';
import { type ComboEffect, comboKey } from './comboKeys.ts';
import { DISABLED, HEIGHT } from './control.ts';
import {
  FLOAT,
  INDICATOR,
  INSET,
  ITEM,
  LIST,
} from './float.ts';
import { useLayer } from './layer.tsx';

/**
 * 候选列表的弹出层：给了 container 挂在那里，不然挂在最近的 LayerRoot 上（layer.tsx）。焦点留在输入框；点在框里不算点外面。
 */
function ListPortal({
  container,
  anchor,
  children,
}: {
  container: HTMLElement | null | undefined;
  anchor: RefObject<HTMLDivElement | null>;
  children: ReactNode;
}) {
  return (
    <P.Portal container={useLayer(container)}>
      <P.Content
        align='start'
        sideOffset={6}
        collisionPadding={8}
        onOpenAutoFocus={(e) => e.preventDefault()}
        onInteractOutside={(e) => {
          if (anchor.current?.contains(e.target as Node))
            e.preventDefault();
        }}
        className={cn(
          FLOAT,
          LIST,
          'max-h-[min(320px,var(--radix-popover-content-available-height))] w-(--radix-popover-trigger-width) max-w-none',
        )}
      >
        {children}
      </P.Content>
    </P.Portal>
  );
}

/** 框里的输入框：role=combobox，按键交给 onKey（用掉了就不再往外传）。 */
function ComboInput({
  label,
  listId,
  activeId,
  open,
  query,
  placeholder,
  disabled,
  maxLength,
  onChange,
  onOpen,
  onKey,
}: {
  label: string;
  listId: string;
  activeId: string | undefined;
  open: boolean;
  query: string;
  placeholder: string | undefined;
  disabled: boolean;
  maxLength: number | undefined;
  onChange: (q: string) => void;
  onOpen: () => void;
  onKey: (key: string) => boolean;
}) {
  return (
    <input
      role='combobox'
      aria-label={label}
      aria-expanded={open}
      aria-controls={listId}
      aria-autocomplete='list'
      aria-activedescendant={activeId}
      value={query}
      placeholder={placeholder}
      disabled={disabled}
      maxLength={maxLength}
      onChange={(e) => onChange(e.target.value)}
      onClick={onOpen}
      onKeyDown={(e) => {
        if (!onKey(e.key)) return;
        e.preventDefault();
        e.stopPropagation();
      }}
      className={cn(
        HEIGHT.sm,
        'min-w-[120px] flex-1 border-0 bg-transparent px-1.5 text-base text-ink outline-none placeholder:text-ink-3',
        DISABLED,
      )}
    />
  );
}

/** 开没开、当前是第几个，与按键（comboKeys.ts）、选中后的收起。 */
function useComboState<T>({
  items,
  query,
  closeOnPick,
  onPick,
  onPop,
  onQueryChange,
}: {
  items: readonly T[];
  query: string;
  onQueryChange: (q: string) => void;
  closeOnPick: boolean;
  onPick: (item: T) => void;
  onPop: (() => void) | undefined;
}) {
  const [state, setState] = useState({
    open: false,
    active: 0,
  });
  const close = () => setState({ open: false, active: 0 });
  const pick = (item: T | undefined) => {
    if (item === undefined) return;
    onPick(item);
    if (closeOnPick) close();
  };
  const act = (effect: ComboEffect) => {
    if (effect === 'pick') pick(items[state.active]);
    if (effect === 'pop') onPop?.();
  };
  /** 按键用掉了没有（用掉了不再往外传）。 */
  const onKey = (key: string) => {
    const step = comboKey(
      key,
      state,
      items.length,
      query === '',
    );
    setState(step.state);
    act(step.effect);
    return step.used;
  };
  return {
    state,
    pick,
    onKey,
    onOpenChange: (open: boolean) => {
      if (!open) close();
    },
    onType: (q: string) => {
      onQueryChange(q);
      setState({ open: true, active: 0 });
    },
    onOpen: () => setState((s) => ({ ...s, open: true })),
    onHover: (i: number) =>
      setState((s) => ({ ...s, active: i })),
    /** 开着且有候选时，当前那一项（给 aria-activedescendant）。 */
    current: state.open && items.length > 0,
  };
}

/** 框：图标、已选的、输入框排在一行（放不下折行）；焦点在里面时整个框描边。 */
function Frame({
  ref,
  disabled,
  className,
  children,
}: {
  ref: RefObject<HTMLDivElement | null>;
  disabled: boolean;
  className: string | undefined;
  children: ReactNode;
}) {
  return (
    <div
      ref={ref}
      className={cn(
        'focus-ring-within flex min-h-control w-full flex-wrap items-center gap-1.5 rounded-control border border-line bg-paper px-1.5 py-1 transition-colors duration-150 hover:border-ink-3/60 pointer-coarse:min-h-control-lg [&>svg]:ml-1.5 [&>svg]:size-[18px] [&>svg]:shrink-0 [&>svg]:text-ink-3',
        disabled && 'cursor-not-allowed opacity-50',
        className,
      )}
    >
      {children}
    </div>
  );
}

type ComboboxProps<T> = {
  /** 输入框的名字（读屏）。 */
  label: string;
  query: string;
  onQueryChange: (q: string) => void;
  /** 按 query 筛好的候选。 */
  items: readonly T[];
  itemKey: (item: T) => string;
  renderItem: (item: T) => ReactNode;
  onPick: (item: T) => void;
  onPop?: () => void;
  chips?: ReactNode;
  placeholder?: string;
  /** 没有候选时那一行（如「没有叫这个的」）。 */
  empty?: ReactNode;
  /** 列表底下的一句说明（如「还有 N 个，搜名字缩小」）；不给或给 false 就没有。 */
  footer?: ReactNode;
  container?: HTMLElement | null;
  /** 只选一个：选了就收起列表（多选时开着接着挑）。 */
  closeOnPick?: boolean;
  /** 勾选式的多选：这一项选上没有。 */
  selected?: (item: T) => boolean;
  /** 输入框前的图标。 */
  icon?: ReactNode;
  disabled?: boolean;
  maxLength?: number;
  className?: string;
};

export function Combobox<T>(props: ComboboxProps<T>) {
  const {
    label,
    query,
    onQueryChange,
    items,
    itemKey,
    renderItem,
    onPick,
    onPop,
    chips,
    placeholder,
    empty,
    footer,
    container,
    closeOnPick = false,
    selected,
    icon,
    disabled = false,
    maxLength,
    className,
  } = props;
  const id = useId();
  const anchor = useRef<HTMLDivElement>(null);
  const listId = `${id}-list`;
  const optionId = (i: number) => `${id}-o${i}`;
  const combo = useComboState({
    items,
    query,
    closeOnPick,
    onPick,
    onPop,
    onQueryChange,
  });
  return (
    <P.Root
      open={combo.state.open}
      onOpenChange={combo.onOpenChange}
    >
      <P.Anchor asChild>
        <Frame
          ref={anchor}
          disabled={disabled}
          className={className}
        >
          {icon}
          {chips}
          <ComboInput
            label={label}
            listId={listId}
            activeId={
              combo.current
                ? optionId(combo.state.active)
                : undefined
            }
            query={query}
            placeholder={placeholder}
            disabled={disabled}
            maxLength={maxLength}
            onChange={combo.onType}
            onOpen={combo.onOpen}
            onKey={combo.onKey}
            open={combo.state.open}
          />
        </Frame>
      </P.Anchor>
      <ListPortal container={container} anchor={anchor}>
        <Options
          listId={listId}
          label={label}
          items={items}
          active={combo.state.active}
          optionId={optionId}
          itemKey={itemKey}
          renderItem={renderItem}
          empty={empty}
          footer={footer}
          selected={selected}
          onHover={combo.onHover}
          onPick={combo.pick}
        />
      </ListPortal>
    </P.Root>
  );
}

/** 列表里的候选（没有时是 empty 那一行）；当前的由输入框的 aria-activedescendant 指。 */
function Options<T>({
  listId,
  label,
  items,
  active,
  optionId,
  itemKey,
  renderItem,
  empty,
  footer,
  selected,
  onHover,
  onPick,
}: {
  listId: string;
  label: string;
  items: readonly T[];
  active: number;
  optionId: (i: number) => string;
  itemKey: (item: T) => string;
  renderItem: (item: T) => ReactNode;
  empty: ReactNode;
  footer: ReactNode;
  selected: ((item: T) => boolean) | undefined;
  onHover: (i: number) => void;
  onPick: (item: T) => void;
}) {
  return (
    <>
      <div
        id={listId}
        role='listbox'
        aria-label={label}
        aria-multiselectable={selected && true}
      >
        {items.length === 0 ? (
          <div className='px-3 py-2 text-base text-ink-3'>
            {empty}
          </div>
        ) : (
          items.map((item, i) => (
            <Option
              key={itemKey(item)}
              id={optionId(i)}
              active={i === active}
              // 单选时选上的就是当前的；多选时是勾着的。
              ticked={selected?.(item)}
              onHover={() => onHover(i)}
              onPick={() => onPick(item)}
            >
              {renderItem(item)}
            </Option>
          ))
        )}
      </div>
      {footer && (
        <div className='px-3 py-2 text-base text-ink-3'>
          {footer}
        </div>
      )}
    </>
  );
}

/** 一个候选；ticked 有值时是勾选式多选的一行（前面留出勾的位置）。 */
function Option({
  id,
  active,
  ticked,
  onHover,
  onPick,
  children,
}: {
  id: string;
  active: boolean;
  ticked: boolean | undefined;
  onHover: () => void;
  onPick: () => void;
  children: ReactNode;
}) {
  const multi = ticked !== undefined;
  return (
    // biome-ignore lint/a11y/useKeyWithClickEvents: 键盘经输入框的 aria-activedescendant 操作。
    <div
      id={id}
      role='option'
      tabIndex={-1}
      aria-selected={ticked ?? active}
      data-highlighted={active ? '' : undefined}
      onPointerMove={onHover}
      onPointerDown={(e) => e.preventDefault()}
      onClick={onPick}
      className={cn(ITEM, multi && INSET)}
    >
      {multi && (
        <span className={INDICATOR}>
          {ticked && <Check className='text-accent' />}
        </span>
      )}
      {children}
    </div>
  );
}
