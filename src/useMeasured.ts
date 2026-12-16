// 按量出来的尺寸排版的件共用（WordParts、WordTree）：画完、绘制之前量一次，算好位置再画；字体晚到、容器变宽时重新量。
// 要盯着的东西放在一个看不见的量尺层里（Ruler），里面的字不随排版结果变，所以量与画不会互相追着跑。
import {
  type RefObject,
  useCallback,
  useLayoutEffect,
  useRef,
  useState,
} from 'react';

/** 弹出动画会把整块缩放着放大，getBoundingClientRect 量到的是缩放后的；换算回排版的像素。 */
export function unscaled(ruler: HTMLElement) {
  const origin = ruler.getBoundingClientRect();
  const width = Number.parseFloat(
    getComputedStyle(ruler).width,
  );
  const k = origin.width / width || 1;
  return {
    width: width || 0,
    /** 元素（或量好的矩形）相对量尺左上角的位置与宽高。 */
    box: (of: Element | DOMRect) => {
      const r =
        of instanceof Element
          ? of.getBoundingClientRect()
          : of;
      const left = (r.left - origin.left) / k;
      const top = (r.top - origin.top) / k;
      const width = r.width / k;
      const height = r.height / k;
      return {
        left,
        top,
        width,
        height,
        right: left + width,
        bottom: top + height,
      };
    },
  };
}

/** read 量一遍给出结果（量不到给 null）；结果没变就不重画。 */
export function useMeasured<T>(
  ruler: RefObject<HTMLElement | null>,
  read: (ruler: HTMLElement) => T | null,
  /** 量尺之外也要盯着的一个（使用方给的内容，画不了两份）。 */
  also?: RefObject<HTMLElement | null>,
): T | null {
  const [seen, setSeen] = useState<{
    key: string;
    value: T | null;
  }>({ key: 'null', value: null });
  const reading = useRef(read);
  useLayoutEffect(() => {
    reading.current = read;
  });
  const measure = useCallback(() => {
    const el = ruler.current;
    if (!el) return;
    const value = reading.current(el);
    const key = JSON.stringify(value);
    setSeen((was) =>
      was.key === key ? was : { key, value },
    );
  }, [ruler]);
  // 每次画完都量：内容变了、排法换了，位置都可能变。
  useLayoutEffect(measure);
  useLayoutEffect(() => {
    const el = ruler.current;
    if (!el) return;
    const watch = new ResizeObserver(measure);
    const observe = () => {
      watch.disconnect();
      watch.observe(el);
      for (const child of el.children) watch.observe(child);
      if (also?.current) watch.observe(also.current);
    };
    observe();
    const changed = new MutationObserver(observe);
    changed.observe(el, { childList: true });
    return () => {
      watch.disconnect();
      changed.disconnect();
    };
  }, [ruler, also, measure]);
  return seen.value;
}
