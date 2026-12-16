// 拆词与词根树在真浏览器里：划线对着真的字，字体晚到后重新对上；从窄到宽，字不互相压、不出界、不被枝条穿过；
// 在放大着弹出的卡片里量得也准。
import { expect, type Page, test } from '@playwright/test';
import {
  open,
  SCHEMES,
  shot,
  standing,
  VIEWPORTS,
} from './helpers.ts';

/** 每一道划线的两头离它那一段字的两头最多差多少；划线数也给出来，免得一道没画也算对。 */
const misfit = (page: Page) =>
  page.evaluate(() => {
    const off = Array.from(
      document.querySelectorAll('[data-word-parts]'),
    ).flatMap((el) => {
      const texts = [...el.querySelectorAll('[data-text]')];
      return Array.from(
        el.querySelectorAll('[data-stroke]'),
        (stroke, i) => {
          const a = texts[i]?.getBoundingClientRect();
          const b = stroke.getBoundingClientRect();
          return a
            ? Math.max(
                Math.abs(a.left - b.left),
                Math.abs(a.right - b.right),
              )
            : Infinity;
        },
      );
    });
    return { strokes: off.length, worst: Math.max(...off) };
  });

/** 看得见的字两两有没有压着、有没有超出 scope 的左右；枝条有没有从字上穿过。 */
const clashes = (page: Page, scope: string) =>
  page.evaluate((scope) => {
    type Box = { text: string; r: DOMRect };
    const found: string[] = [];
    const boxes = (el: Element): Box[] => {
      const out: Box[] = [];
      const walk = document.createTreeWalker(
        el,
        NodeFilter.SHOW_TEXT,
      );
      while (walk.nextNode()) {
        const n = walk.currentNode;
        const p = n.parentElement;
        if (!p || p.closest('.sr-only, .invisible'))
          continue;
        const range = document.createRange();
        range.selectNodeContents(n);
        for (const r of range.getClientRects()) {
          // 字体自己的上下留白不算字：只看中间的六成。
          const trim = r.height * 0.2;
          out.push({
            text: n.textContent ?? '',
            r: new DOMRect(
              r.x + 1,
              r.y + trim,
              r.width - 2,
              r.height - trim * 2,
            ),
          });
        }
      }
      return out;
    };
    const hit = (a: DOMRect, b: DOMRect) =>
      a.left < b.right &&
      b.left < a.right &&
      a.top < b.bottom &&
      b.top < a.bottom;
    const crossing = (limb: SVGPathElement, all: Box[]) => {
      const m = limb.getScreenCTM();
      const length = limb.getTotalLength();
      for (let at = 0; m && at < length; at += 3) {
        const p = limb
          .getPointAtLength(at)
          .matrixTransform(m);
        const on = all.find((b) =>
          hit(b.r, new DOMRect(p.x, p.y, 0.1, 0.1)),
        );
        if (on) found.push(`line through ${on.text}`);
      }
    };
    for (const el of document.querySelectorAll(scope)) {
      const edge = el.getBoundingClientRect();
      const all = boxes(el);
      all.forEach((a, i) => {
        if (
          a.r.left < edge.left - 1 ||
          a.r.right > edge.right + 1
        )
          found.push(`${a.text} leaves the column`);
        for (const b of all.slice(i + 1))
          if (hit(a.r, b.r))
            found.push(`${a.text} × ${b.text}`);
      });
      for (const limb of el.querySelectorAll<SVGPathElement>(
        '[data-limb], [data-stroke]',
      ))
        crossing(limb, all);
    }
    return found;
  }, scope);

for (const [view, viewport] of Object.entries(VIEWPORTS))
  for (const scheme of SCHEMES)
    test(`words and trees pass the standing checks (${view}, ${scheme})`, async ({
      page,
    }) => {
      await page.setViewportSize(viewport);
      await open(page, scheme);
      for (const [name, title] of [
        ['parts', /拆词/],
        ['tree', /词根树/],
      ] as const) {
        await page
          .getByRole('region', { name: title })
          .scrollIntoViewIfNeeded();
        await shot(
          page,
          `${name}-${view}-${scheme}`,
          false,
        );
      }
      await standing(page);
    });

test('from a narrow phone to a wide column, nothing overlaps, sticks out or is crossed by a line', async ({
  page,
}) => {
  for (const width of [320, 360, 390, 430, 500, 620, 900]) {
    await page.setViewportSize({ width, height: 1000 });
    await open(page, 'light');
    for (const scope of [
      '[data-word-parts]',
      '[data-word-tree]',
    ])
      expect(
        await clashes(page, scope),
        `${scope} at ${width}`,
      ).toEqual([]);
    const { strokes, worst } = await misfit(page);
    expect(strokes).toBeGreaterThan(10);
    expect(worst).toBeLessThan(8);
  }
});

test('a font that arrives late moves the strokes with the letters', async ({
  page,
}) => {
  await open(page, 'light');
  const word = page.locator('[data-text]').first();
  const before = (await word.boundingBox())?.width;
  await page.evaluate(async () => {
    // 样本页没有自己的字体文件：拿系统里宽得多的等宽字体冒充晚到的网页字体，走的是同一条路（先用退路，后换上）。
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
  // 换上的字体真的宽了，划线在接下来的几帧里跟过去并停在那里。
  await expect
    .poll(async () => (await word.boundingBox())?.width)
    .not.toBe(before);
  await expect
    .poll(async () => (await misfit(page)).worst)
    .toBeLessThan(8);
  await page.waitForTimeout(300);
  expect((await misfit(page)).worst).toBeLessThan(8);
  expect(await clashes(page, '[data-word-parts]')).toEqual(
    [],
  );
  expect(await clashes(page, '[data-word-tree]')).toEqual(
    [],
  );
});

test('strokes fit inside a card that pops up scaled', async ({
  page,
}) => {
  await open(page, 'light');
  const word = page
    .getByRole('article', { name: '样本正文' })
    .getByRole('button', { name: 'succumb' });
  await word.evaluate((el) =>
    el.scrollIntoView({ block: 'center' }),
  );
  await word.hover();
  await expect(page.getByRole('dialog')).toBeVisible();
  await page.waitForTimeout(400);
  expect((await misfit(page)).worst).toBeLessThan(8);
});

test('a word is in the display font unless it is given another', async ({
  page,
}) => {
  await open(page, 'light');
  const font = (text: string) =>
    page
      .getByRole('region', { name: /拆词/ })
      .locator('[data-text]', { hasText: text })
      .first()
      .evaluate((el) => getComputedStyle(el).fontFamily);
  expect(await font('suc')).toContain('Georgia');
  expect(await font('約')).toContain('Noto Sans CJK JP');
});

test('one part has one colour: in the annotated word, on the root, and in every word of the tree', async ({
  page,
}) => {
  await open(page, 'light');
  const colours = await page.evaluate(() => {
    const of = (scope: Element | null, text: string) =>
      Array.from(
        scope?.querySelectorAll('[data-text]') ?? [],
      )
        .filter(
          (t) =>
            t.textContent === text &&
            !t.closest('.invisible'),
        )
        .map((t) => getComputedStyle(t).color);
    const ink = (el: Element | null | undefined) =>
      el ? getComputedStyle(el).fill : '';
    const tree = document.querySelector('[data-word-tree]');
    const word = document.querySelector(
      '[data-word-parts]',
    );
    return {
      // 左边的词根、三个词里的词根（第三个拼写不同）。
      roots: [...of(tree, 'cumb'), ...of(tree, 'cub')],
      prefixes: [...of(tree, 'suc'), ...of(tree, 'in')],
      suffixes: [...of(tree, 'ent'), ...of(tree, 'ate')],
      strokes: Array.from(
        word?.querySelectorAll('[data-stroke]') ?? [],
        ink,
      ),
    };
  });
  expect(colours.roots).toHaveLength(4);
  const [root] = new Set(colours.roots);
  const [prefix] = new Set(colours.prefixes);
  expect(new Set(colours.roots).size).toBe(1);
  expect(new Set(colours.prefixes).size).toBe(1);
  expect(new Set(colours.suffixes).size).toBe(1);
  expect(
    new Set([root, prefix, colours.suffixes[0]]).size,
  ).toBe(3);
  // 上面那一块的第一个词是 succumb：前缀、词根两道划线。
  expect(colours.strokes).toEqual([prefix, root]);
});
