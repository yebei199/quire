import AxeBuilder from '@axe-core/playwright';
import type { Page } from '@playwright/test';

/**
 * 等页上有限次的过渡与动画走完：axe 按某一帧的计算颜色量对比度，淡入淡出走到一半的元素
 * 半透明，量出的是那一刻的混色，不是元素的颜色。无限循环的（转圈）与停着的不等。
 */
async function settled(page: Page) {
  await page.evaluate(async () => {
    const roots: (Document | ShadowRoot)[] = [document];
    for (const r of roots)
      for (const el of r.querySelectorAll('*'))
        if (el.shadowRoot) roots.push(el.shadowRoot);
    const finite = roots
      .flatMap((r) => r.getAnimations())
      .filter(
        (a) =>
          a.playState === 'running' &&
          a.effect?.getComputedTiming().endTime !==
            Infinity,
      );
    await Promise.allSettled(finite.map((a) => a.finished));
  });
}

/**
 * 可见文字的最小字号：界面里任何能读的字都不低于 14px。界面在 scope 里：样本页的根是 #quire。
 */
export async function smallestText(
  page: Page,
  scope = '#quire',
): Promise<number> {
  return page.evaluate((scope) => {
    const host = document.querySelector(scope);
    const app = host?.shadowRoot ?? host;
    if (!app) return 0;
    let min = Number.POSITIVE_INFINITY;
    const walker = document.createTreeWalker(
      app,
      NodeFilter.SHOW_TEXT,
    );
    for (
      let n = walker.nextNode();
      n;
      n = walker.nextNode()
    ) {
      const el = n.parentElement;
      if (!el || !n.textContent?.trim()) continue;
      const r = el.getBoundingClientRect();
      if (r.width === 0 || r.height === 0) continue;
      min = Math.min(
        min,
        Number.parseFloat(getComputedStyle(el).fontSize),
      );
    }
    return min;
  }, scope);
}

export async function axe(page: Page) {
  await settled(page);
  const result = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa'])
    .analyze();
  return result.violations.map(
    (v) =>
      `${v.id}: ${v.nodes.map((n) => n.failureSummary?.split('\n').at(-1) ?? n.html).join(' | ')}`,
  );
}

export const root = (page: Page) => page.locator('#quire');
