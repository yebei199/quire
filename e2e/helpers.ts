import { mkdirSync } from 'node:fs';
import { join } from 'node:path';
import AxeBuilder from '@axe-core/playwright';
import { expect, type Page } from '@playwright/test';

const SHOTS = process.env.QUIRE_SHOTS;
if (SHOTS) mkdirSync(SHOTS, { recursive: true });

export const VIEWPORTS = {
  wide: { width: 3182, height: 1601 },
  phone: { width: 390, height: 844 },
} as const;

export const SCHEMES = ['light', 'dark'] as const;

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
async function smallestText(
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

async function axe(page: Page) {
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

export async function open(
  page: Page,
  scheme: (typeof SCHEMES)[number],
  query = '',
) {
  await page.emulateMedia({ colorScheme: scheme });
  await page.goto(`/${query}`);
  // 下拉、浮窗开着时页面其余部分 aria-hidden，按 CSS 的可见等页面画出来。
  await expect(
    page.locator('h1', { hasText: 'quire 组件库' }),
  ).toBeVisible();
}

/**
 * allow：这一页上可以不算的 axe 规则。只有下拉开着时用：Radix Select 把列表以外的都标 aria-hidden，焦点锁在列表里、
 * Tab 出不去，背后能聚焦的按钮键盘够不着，aria-hidden-focus 在这里是误报。
 */
export async function standing(
  page: Page,
  allow: string[] = [],
) {
  expect(await smallestText(page)).toBeGreaterThanOrEqual(
    14,
  );
  expect(
    (await axe(page)).filter(
      (v) => !allow.some((id) => v.startsWith(`${id}:`)),
    ),
  ).toEqual([]);
  const overflow = await page.evaluate(
    () =>
      document.documentElement.scrollWidth -
      document.documentElement.clientWidth,
  );
  expect(overflow).toBeLessThanOrEqual(0);
}

/** hold：鼠标留在原处（悬停才开着的东西，挪走就关了）。 */
export async function shot(
  page: Page,
  name: string,
  full = true,
  hold = false,
) {
  if (!SHOTS) return;
  if (!hold) await page.mouse.move(0, 0);
  await page.screenshot({
    path: join(SHOTS, `${name}.png`),
    fullPage: full,
    animations: 'disabled',
  });
}
