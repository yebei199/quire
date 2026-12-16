// 荧光笔刷底在真浏览器里：盖着自己的字、不碰别人的；字的位置不变；宽窄、字体、前文变了都跟得上；换句够快。
import { expect, type Page, test } from '@playwright/test';
import {
  open,
  SCHEMES,
  shot,
  standing,
  VIEWPORTS,
} from './helpers.ts';

/**
 * 每一笔对着字查：自己的字左右都在笔里、别人的字一个像素都没被盖到（按字符的矩形，高度去掉字体自己的留白）。
 * 返回笔数与出了错的字。
 */
const faults = (page: Page) =>
  page.evaluate(() => {
    const letters = (p: Element) => {
      const out: {
        node: Text;
        name: string;
        r: DOMRect;
      }[] = [];
      const walk = document.createTreeWalker(
        p,
        NodeFilter.SHOW_TEXT,
      );
      while (walk.nextNode()) {
        const node = walk.currentNode as Text;
        if (node.parentElement?.closest('rt, svg'))
          continue;
        for (const { index } of node.data.matchAll(/\S/g)) {
          const range = document.createRange();
          range.setStart(node, index);
          range.setEnd(node, index + 1);
          out.push({
            node,
            name: `${node.data[index]} in ${node.data.slice(0, 12)}`,
            r: range.getBoundingClientRect(),
          });
        }
      }
      return out;
    };
    const check = (p: Element) => {
      const own = p.querySelector('.isolate');
      const inks = Array.from(
        p.querySelectorAll('[data-brush]'),
        (b) => b.getBoundingClientRect(),
      );
      const wrong = letters(p).flatMap(
        ({ node, name, r }) => {
          const y = (r.top + r.bottom) / 2;
          const on = inks.filter(
            (k) => k.top < y && k.bottom > y,
          );
          if (own?.contains(node))
            return on.some(
              (k) =>
                k.left <= r.left + 1 &&
                k.right >= r.right - 1,
            )
              ? []
              : [`not covered: ${name}`];
          return on.some(
            (k) =>
              k.left < r.right - 0.5 &&
              k.right > r.left + 0.5,
          )
            ? [`covered: ${name}`]
            : [];
        },
      );
      return { strokes: inks.length, wrong };
    };
    const all = Array.from(
      document.querySelectorAll('[data-brush-text]'),
      check,
    );
    return {
      strokes: all.reduce((n, p) => n + p.strokes, 0),
      wrong: all.flatMap((p) => p.wrong),
    };
  });

const next = (page: Page) =>
  page
    .getByRole('region', { name: /荧光笔刷底/ })
    .getByRole('button', { name: '下一句' });

for (const [view, viewport] of Object.entries(VIEWPORTS))
  for (const scheme of SCHEMES)
    test(`brushed text passes the standing checks (${view}, ${scheme})`, async ({
      page,
    }) => {
      await page.setViewportSize(viewport);
      await open(page, scheme);
      await next(page).scrollIntoViewIfNeeded();
      await shot(
        page,
        `brushed-page-${view}-${scheme}`,
        false,
      );
      await standing(page);
    });

test('at every width and for every sentence, strokes cover their own letters and no others', async ({
  page,
}) => {
  await open(page, 'light');
  for (const width of [1400, 900, 640, 430, 390, 340]) {
    // 同一页上改宽窄：不重开，跟着重量。
    await page.setViewportSize({ width, height: 900 });
    for (let i = 0; i < 4; i += 1) {
      await expect
        .poll(async () => (await faults(page)).wrong, {
          message: `width ${width}, sentence ${i}`,
        })
        .toEqual([]);
      expect(
        (await faults(page)).strokes,
      ).toBeGreaterThanOrEqual(3);
      await next(page).click();
    }
  }
});

test('brushing a sentence moves no letters and adds nothing to its text', async ({
  page,
}) => {
  await open(page, 'light');
  const text = page.locator('[data-brush-text]').first();
  const state = () =>
    text.evaluate((p) => {
      const range = document.createRange();
      range.selectNodeContents(p);
      const r = range.getBoundingClientRect();
      return {
        text: p.textContent,
        box: [r.width, r.height, p.scrollWidth],
        word: p
          .querySelector('[role=button]')
          ?.getBoundingClientRect().x,
      };
    });
  const before = await state();
  for (let i = 0; i < 3; i += 1) {
    await next(page).click();
    const after = await state();
    expect(after.text).toBe(before.text);
    expect(after.box[1]).toBeCloseTo(before.box[1] ?? 0, 0);
    expect(after.word).toBeCloseTo(before.word ?? 0, 1);
  }
});

test('a late font, a bigger size and a change in the text before it are all followed', async ({
  page,
}) => {
  await open(page, 'light');
  const text = page.locator('[data-brush-text]').first();
  const settled = () =>
    expect
      .poll(async () => (await faults(page)).wrong)
      .toEqual([]);
  const path = () =>
    text.locator('[data-brush]').first().getAttribute('d');
  let was = await path();
  const changed = async () => {
    await expect.poll(path).not.toBe(was);
    await settled();
    was = await path();
  };
  await page.evaluate(async () => {
    const face = new FontFace(
      'Late',
      'local("DejaVu Sans Mono"), local("Liberation Mono"), local("Noto Sans Mono"), local("JetBrains Mono")',
    );
    document.documentElement.style.setProperty(
      '--font-display',
      'Late, Georgia, serif',
    );
    await new Promise((r) => setTimeout(r, 200));
    document.fonts.add(await face.load());
  });
  await changed();
  await text.evaluate((p) => {
    p.style.fontSize = '27px';
  });
  await changed();
  // 前一句少了几个字：段落的宽不变，这一句整个往前挪。
  await text.evaluate((p) => {
    const first = p.firstChild;
    if (first instanceof Text)
      first.data = 'A jar looks empty at first.';
  });
  await changed();
});

test('moving to another sentence paints in the same frame, well within its budget', async ({
  page,
}) => {
  await page.setViewportSize(VIEWPORTS.phone);
  await open(page, 'light');
  const button = next(page);
  await button.scrollIntoViewIfNeeded();
  const took = await button.evaluate(async (b) => {
    const p = document.querySelector('[data-brush-text]');
    const path = () =>
      p?.querySelector('[data-brush]')?.getAttribute('d');
    const times: number[] = [];
    let late = 0;
    for (let i = 0; i < 8; i += 1) {
      const was = path();
      const from = performance.now();
      b.dispatchEvent(
        new MouseEvent('click', { bubbles: true }),
      );
      // React 在微任务里画完；这时还没到下一帧，新的笔画就该在了。
      await Promise.resolve();
      p?.getBoundingClientRect();
      times.push(performance.now() - from);
      if (!path() || path() === was) late += 1;
    }
    return {
      late,
      median: times.sort((x, z) => x - z)[4] ?? 0,
    };
  });
  expect(took.late).toBe(0);
  expect(took.median).toBeLessThan(50);
  test.info().annotations.push({
    type: 'switch',
    description: `${took.median.toFixed(1)} ms`,
  });
});
