// 轻提示的队列（不依赖 React）：toast() 放一条、dismiss() 收一条，Toaster 订阅着画。
// 同一句话（同 key）再来只换掉旧的那条、不叠两条；至多留 3 条，多了先收最早的。

export type ToastTone = 'neutral' | 'ok' | 'bad';

export interface ToastItem {
  readonly id: number;
  readonly key: string;
  readonly title: string;
  readonly description?: string;
  readonly tone: ToastTone;
  /** 毫秒；Infinity 是等人关。 */
  readonly duration: number;
  readonly action?: {
    readonly label: string;
    readonly run: () => void;
  };
}

export type ToastInput = Partial<
  Omit<ToastItem, 'id' | 'title'>
> & { readonly title: string };

const LIMIT = 3;

export class ToastQueue {
  #items: readonly ToastItem[] = [];
  #next = 1;
  readonly #listeners = new Set<() => void>();

  readonly list = (): readonly ToastItem[] => this.#items;

  readonly subscribe = (fn: () => void): (() => void) => {
    this.#listeners.add(fn);
    return () => this.#listeners.delete(fn);
  };

  readonly add = (input: ToastInput): number => {
    const id = this.#next++;
    const item: ToastItem = {
      tone: 'neutral',
      duration: 4000,
      key: input.title,
      ...input,
      id,
    };
    const rest = this.#items.filter(
      (t) => t.key !== item.key,
    );
    this.#set([...rest, item].slice(-LIMIT));
    return id;
  };

  readonly dismiss = (id: number): void => {
    if (!this.#items.some((t) => t.id === id)) return;
    this.#set(this.#items.filter((t) => t.id !== id));
  };

  #set(items: readonly ToastItem[]) {
    this.#items = items;
    for (const fn of this.#listeners) fn();
  }
}

/** 整页一个队列。 */
export const toasts = new ToastQueue();

/** 放一条轻提示，返回它的 id（给 dismiss）。 */
export const toast = (input: ToastInput): number =>
  toasts.add(input);
