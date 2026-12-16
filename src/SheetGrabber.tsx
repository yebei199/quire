// 贴底面板（Dialog 的 sheet）顶上的抓手，和它说好的那件事：手指往下拉，面板跟着走，拉过四分之一或甩得快就关上，
// 不够就弹回去。整个面板都能拉，不只是抓手；里面滚下去过的那一栏先滚回顶，到顶再拉才是拉面板。
// 只认触屏：鼠标有点外面、Esc 和关闭按钮。用 touchmove 而不是指针事件，因为要在浏览器开始滚动之前拦下来。
import { Dialog as D } from 'radix-ui';
import { useEffect, useRef } from 'react';

/** 松手时是不是关上：拉过高度的四分之一，或往下甩得够快（每毫秒 0.5px）。 */
export const dropped = (
  pulled: number,
  height: number,
  speed: number,
) => pulled > height / 4 || (pulled > 0 && speed > 0.5);

/** 从手指按着的地方往上到面板，有没有哪一层已经滚下去了。 */
function scrolledDown(
  from: EventTarget | null,
  to: Element,
) {
  let el = from instanceof Element ? from : null;
  while (el && el !== to) {
    if (el.scrollTop > 0) return true;
    el = el.parentElement;
  }
  return to.scrollTop > 0;
}

function followFinger(
  sheet: HTMLElement,
  close: () => void,
) {
  let start: Touch | null = null;
  let last = { y: 0, t: 0 };
  let speed = 0;
  let pulling = false;
  const pulled = () =>
    start ? Math.max(0, last.y - start.clientY) : 0;

  const down = (e: TouchEvent) => {
    start =
      e.touches.length === 1
        ? (e.touches[0] ?? null)
        : null;
    pulling = false;
    speed = 0;
    if (start) last = { y: start.clientY, t: e.timeStamp };
  };
  const move = (e: TouchEvent) => {
    const now = e.touches[0];
    if (!start || !now) return;
    if (!pulling) {
      const dx = now.clientX - start.clientX;
      const dy = now.clientY - start.clientY;
      // 第一下就定：往下、比横着多、里面没滚下去，才是拉面板；别的（滚动、横滑）整次都不管。
      pulling =
        e.cancelable &&
        dy > Math.abs(dx) &&
        !scrolledDown(e.target, sheet);
      if (!pulling) {
        start = null;
        return;
      }
    }
    e.preventDefault();
    speed =
      (now.clientY - last.y) /
      Math.max(1, e.timeStamp - last.t);
    last = { y: now.clientY, t: e.timeStamp };
    sheet.style.translate = `0 ${pulled()}px`;
  };
  const up = (e: TouchEvent) => {
    if (!pulling) return;
    const from = sheet.style.translate;
    const away =
      e.type === 'touchend' &&
      dropped(pulled(), sheet.offsetHeight, speed);
    start = null;
    pulling = false;
    const still = matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches;
    const rest = sheet.animate(
      { translate: [from, away ? '0 100%' : '0 0'] },
      {
        duration: still ? 0 : 180,
        easing: 'cubic-bezier(0.2, 0, 0, 1)',
      },
    );
    rest.onfinish = () => {
      if (away) close();
      // 使用方可以不让关（没存的草稿）：还在页面上就回原位。
      sheet.style.translate = '';
    };
  };

  sheet.addEventListener('touchstart', down, {
    passive: true,
  });
  sheet.addEventListener('touchmove', move, {
    passive: false,
  });
  sheet.addEventListener('touchend', up);
  sheet.addEventListener('touchcancel', up);
  return () => {
    sheet.removeEventListener('touchstart', down);
    sheet.removeEventListener('touchmove', move);
    sheet.removeEventListener('touchend', up);
    sheet.removeEventListener('touchcancel', up);
  };
}

/** 只放在 DialogContent 里、面板的最上面：它的父元素就是跟着手指走的面板。 */
export function SheetGrabber() {
  const close = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    const button = close.current;
    const sheet = button?.parentElement;
    if (!button || !sheet) return;
    return followFinger(sheet, () => button.click());
  }, []);
  return (
    <>
      <span
        aria-hidden
        className='mx-auto mt-2 block h-1 w-9 flex-none rounded-full bg-ink/20'
      />
      {/* 看不见的关闭：拉下去等于按它，走的是浮窗自己的 onOpenChange。 */}
      <D.Close ref={close} hidden />
    </>
  );
}
