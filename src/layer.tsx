// 弹出层挂在哪：默认 document.body；一块区域要它里面的弹出层挂在自己身上时，用 LayerRoot 包住它，里面的 Menu、
// ContextMenu、Popover、Select、Combobox、Tooltip、Dialog 不另给 container 就挂到这里（给了 container 的照给的）。
// 两种场合要这样：
// - 进了顶层的元素（全屏的播放器是 popover，盖在整页之上）：挂在 body 的弹出层画在它后面，看不见；
// - 自己换了一套 token 的区域（复习页换成卡片的颜色）：挂在 body 的弹出层拿不到这套颜色。
// 每个件都读这一处，页面不用把 container 一层层传下去。
import {
  createContext,
  type ReactNode,
  useContext,
} from 'react';

const Layer = createContext<HTMLElement | null>(null);

export function LayerRoot({
  container,
  children,
}: {
  /** 弹出层挂进去的元素；还没挂上（null）时照旧进 body。 */
  container: HTMLElement | null;
  children: ReactNode;
}) {
  return (
    <Layer.Provider value={container}>
      {children}
    </Layer.Provider>
  );
}

/** 件里用：给了 container 用它，不然用最近的 LayerRoot，都没有是 undefined（Radix 放进 body）。 */
export function useLayer(
  container: HTMLElement | null | undefined,
): HTMLElement | undefined {
  const near = useContext(Layer);
  return container ?? near ?? undefined;
}
