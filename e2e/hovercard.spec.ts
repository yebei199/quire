// 悬停卡片在真浏览器里：鼠标停、移进、移开，换行的触发处贴哪一行，键盘进出，触屏点开、下拉、换词；
// 开着时同样过常设检查（字号、axe、不横向溢出），深浅两套、宽屏与手机。
import {
  type BrowserContextOptions,
  expect,
  type Page,
  test,
} from '@playwright/test';
import {
  open,
  SCHEMES,
  shot,
  standing,
  VIEWPORTS,
} from './helpers.ts';

const word = (page: Page, name: string) =>
  page
    .getByRole('article', { name: '样本正文' })
    .getByRole('button', {
      // 注了音的词，按钮的名字里带着读音（「約束 やくそく」）。
      name: new RegExp(`^${name}( |$)`),
    });
const card = (page: Page, name: string) =>
  page.getByRole('dialog', { name: `「${name}」的释义` });

async function show(page: Page, name: string) {
  await word(page, name).evaluate((el) =>
    el.scrollIntoView({ block: 'center' }),
  );
}

for (const scheme of SCHEMES)
  for (const name of ['succumb', '約束'])
    test(`hover card open on ${name} (${scheme})`, async ({
      page,
    }) => {
      await open(page, scheme);
      await show(page, name);
      await word(page, name).hover();
      await expect(card(page, name)).toBeVisible();
      await standing(page);
      await shot(
        page,
        `card-${name === '約束' ? 'ja' : 'en'}-${scheme}`,
        false,
        true,
      );
    });

test('resting opens it without moving focus, the way into the card keeps it, leaving closes it', async ({
  page,
}) => {
  await open(page, 'light');
  await show(page, 'succumb');
  const it = card(page, 'succumb');
  await word(page, 'succumb').hover();
  await expect(it).toBeVisible();
  await expect(word(page, 'succumb')).toHaveAttribute(
    'aria-expanded',
    'true',
  );
  expect(
    await page.evaluate(
      () => document.activeElement === document.body,
    ),
  ).toBe(true);
  await it.getByRole('button', { name: '我认识' }).hover();
  await page.waitForTimeout(500);
  await expect(it).toBeVisible();
  // 鼠标点过卡片里的按钮，移开照样关。
  await it.getByRole('button', { name: '我认识' }).click();
  await page.mouse.move(5, 5);
  await expect(it).toBeHidden();
});

test('opening does not move the text around it', async ({
  page,
}) => {
  await open(page, 'light');
  await show(page, 'succumb');
  const next = word(page, 'countless');
  const before = await next.boundingBox();
  await word(page, 'succumb').hover();
  await expect(card(page, 'succumb')).toBeVisible();
  expect(await next.boundingBox()).toEqual(before);
});

test('a trigger broken over two lines: the card sits at the line the pointer is on', async ({
  page,
}) => {
  await page.setViewportSize({ width: 700, height: 1000 });
  await open(page, 'light');
  const name =
    'sediment at the bottom of the jar, where the light hardly reaches';
  const value = 'sediment at the bottom';
  await show(page, name);
  const lines = await word(page, name).evaluate((el) =>
    [...el.getClientRects()].map((r) => ({
      x: r.x,
      y: r.y,
      width: r.width,
      height: r.height,
    })),
  );
  expect(lines.length).toBeGreaterThan(1);
  for (const [i, line] of lines.entries()) {
    await page.mouse.move(
      line.x + line.width / 2,
      line.y + line.height / 2,
    );
    await expect(card(page, value)).toBeVisible();
    await page.waitForTimeout(300);
    const box = await card(page, value).boundingBox();
    expect(box).toBeTruthy();
    if (box) {
      const below = box.y - (line.y + line.height);
      const above = line.y - (box.y + box.height);
      expect(Math.max(below, above)).toBeGreaterThan(0);
      expect(Math.max(below, above)).toBeLessThan(16);
    }
    await shot(
      page,
      `card-wrapped-line-${i + 1}`,
      false,
      true,
    );
    await page.mouse.move(5, 5);
    await expect(card(page, value)).toBeHidden();
  }
});

test('keyboard: Tab rests on a word to open it, Enter goes in, Escape comes back and stays closed', async ({
  page,
}) => {
  await open(page, 'light');
  await show(page, 'succumb');
  const first = word(page, 'succumb');
  const it = card(page, 'succumb');
  await first.focus();
  // 由脚本聚焦不一定算键盘走到；来回 Tab 一次就是。
  await page.keyboard.press('Tab');
  await page.keyboard.press('Shift+Tab');
  await expect(it).toBeVisible();
  await expect(first).toBeFocused();
  await page.keyboard.press('Enter');
  expect(
    await it.evaluate((d) =>
      d.contains(document.activeElement),
    ),
  ).toBe(true);
  await page.keyboard.press('Tab');
  await expect(
    it.getByRole('button', { name: '收进列表' }),
  ).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(it).toBeHidden();
  await expect(first).toBeFocused();
  await page.waitForTimeout(500);
  await expect(it).toBeHidden();
  // Tab 到下一个词，卡片跟过去。
  await page.keyboard.press('Tab');
  await expect(card(page, 'countless')).toBeVisible();
});

/** 在「卡片的边界」那块里指着一个词，量卡片、词、边界各在哪。 */
async function bounded(
  page: Page,
  name: string,
  size: { width?: string; height?: string } = {},
) {
  await page.setViewportSize({ width: 1600, height: 1000 });
  await open(page, 'light');
  const paper = page.getByRole('note', {
    name: '卡片的边界',
  });
  await paper.evaluate((el, size) => {
    Object.assign(el.style, size);
    el.scrollIntoView({ block: 'center' });
  }, size);
  const trigger = paper.getByRole('button', {
    name,
    exact: true,
  });
  await trigger.hover();
  await expect(card(page, name)).toBeVisible();
  await page.waitForTimeout(300);
  const edges = async (l: ReturnType<Page['locator']>) => {
    const b = await l.boundingBox();
    if (!b) throw new Error('not on the page');
    return {
      left: b.x,
      top: b.y,
      right: b.x + b.width,
      bottom: b.y + b.height,
    };
  };
  const it = await edges(card(page, name));
  const word = await edges(trigger);
  // 不管边界怎样，都不盖住指着的词，也不出视口。
  expect(
    it.top >= word.bottom || it.bottom <= word.top,
  ).toBe(true);
  expect(it.left).toBeGreaterThanOrEqual(0);
  expect(it.top).toBeGreaterThanOrEqual(0);
  expect(it.right).toBeLessThanOrEqual(1600);
  expect(it.bottom).toBeLessThanOrEqual(1000);
  return { it, word, paper: await edges(paper) };
}

for (const name of ['first', 'second', 'third', 'fourth'])
  test(`the card stays inside its boundary, pointing at the ${name} corner`, async ({
    page,
  }) => {
    const { it, paper } = await bounded(page, name);
    expect(it.left).toBeGreaterThanOrEqual(paper.left);
    expect(it.right).toBeLessThanOrEqual(paper.right);
    expect(it.top).toBeGreaterThanOrEqual(paper.top);
    expect(it.bottom).toBeLessThanOrEqual(paper.bottom);
    if (name === 'fourth')
      await shot(page, 'card-bounded', false, true);
  });

test('a boundary narrower than the card narrows the card; one too narrow to read in is ignored', async ({
  page,
}) => {
  const narrow = await bounded(page, 'second', {
    width: '340px',
  });
  expect(narrow.it.left).toBeGreaterThanOrEqual(
    narrow.paper.left,
  );
  expect(narrow.it.right).toBeLessThanOrEqual(
    narrow.paper.right,
  );
  const sliver = await bounded(page, 'second', {
    width: '200px',
  });
  expect(sliver.it.right - sliver.it.left).toBeCloseTo(
    460,
    0,
  );
});

test('a word at the bottom of a boundary too short for the card: the card leaves it up or down, never sideways', async ({
  page,
}) => {
  const { it, paper } = await bounded(page, 'fourth', {
    height: '110px',
  });
  expect(it.left).toBeGreaterThanOrEqual(paper.left);
  expect(it.right).toBeLessThanOrEqual(paper.right);
  expect(it.bottom - it.top).toBeGreaterThan(150);
});

test('a card taller than the screen fades out where it is cut, and shows its last line whole once scrolled down', async ({
  page,
}) => {
  await page.setViewportSize({ width: 900, height: 570 });
  await open(page, 'light');
  await show(page, 'succumb');
  await word(page, 'succumb').hover();
  const it = card(page, 'succumb');
  await expect(it).toBeVisible();
  const body = it.locator('[data-scroller]');
  const state = () =>
    body.evaluate((el) => {
      const last = el.lastElementChild;
      return {
        mask: getComputedStyle(el).maskImage,
        more:
          el.scrollHeight - el.clientHeight - el.scrollTop,
        // 最后一块离底边多远：淡出的那 32px 里没有字。
        clear:
          el.getBoundingClientRect().bottom -
          (last?.getBoundingClientRect().bottom ?? 0),
      };
    });
  const cut = await state();
  expect(cut.mask).toContain('gradient');
  expect(cut.more).toBeGreaterThan(8);
  await shot(page, 'card-cut', false, true);
  await body.evaluate((el) =>
    el.scrollTo(0, el.scrollHeight),
  );
  expect((await state()).clear).toBeGreaterThanOrEqual(31);
  // 操作条一直在，不被内容挤出去。
  await expect(
    it.getByRole('button', { name: '我认识' }),
  ).toBeInViewport({ ratio: 1 });
});

const PHONE: BrowserContextOptions = {
  viewport: VIEWPORTS.phone,
  hasTouch: true,
  isMobile: true,
  deviceScaleFactor: 2,
};

test.describe('on a touch screen', () => {
  test.use(PHONE);

  for (const scheme of SCHEMES)
    test(`a tap raises the sheet, clear of the word (${scheme})`, async ({
      page,
    }) => {
      await open(page, scheme);
      // 把词放到屏幕下沿：抽屉升起来会盖住它。
      await word(page, 'suspended').evaluate((el) =>
        el.scrollIntoView({ block: 'end' }),
      );
      await word(page, 'suspended').tap();
      const it = card(page, 'suspended');
      await expect(it).toBeVisible();
      await expect
        .poll(async () => {
          const w = await word(
            page,
            'suspended',
          ).boundingBox();
          const s = await it.boundingBox();
          return w && s ? w.y + w.height <= s.y : false;
        })
        .toBe(true);
      await page.waitForTimeout(400);
      await standing(page);
      for (const b of await it.getByRole('button').all())
        expect(
          (await b.boundingBox())?.height,
        ).toBeGreaterThanOrEqual(44);
      await shot(page, `sheet-${scheme}`, false, true);
    });

  test('tapping another word swaps it, tapping outside closes it', async ({
    page,
  }) => {
    await open(page, 'light');
    await show(page, 'succumb');
    await word(page, 'succumb').tap();
    await expect(card(page, 'succumb')).toBeVisible();
    await page.waitForTimeout(500);
    await word(page, 'countless').tap();
    await expect(card(page, 'countless')).toBeVisible();
    await expect(card(page, 'succumb')).toBeHidden();
    await page.waitForTimeout(500);
    await page.touchscreen.tap(195, 40);
    await expect(card(page, 'countless')).toBeHidden();
  });

  test('pulled down a little it springs back, pulled far it closes', async ({
    page,
  }) => {
    await open(page, 'light');
    await show(page, 'succumb');
    await word(page, 'succumb').tap();
    const it = card(page, 'succumb');
    await expect(it).toBeVisible();
    await page.waitForTimeout(500);
    const cdp = await page.context().newCDPSession(page);
    const pull = async (by: number) => {
      const box = await it.boundingBox();
      if (!box) throw new Error('no sheet');
      const y = box.y + 60;
      const at = (
        type: 'touchStart' | 'touchMove' | 'touchEnd',
        dy: number,
      ) =>
        cdp.send('Input.dispatchTouchEvent', {
          type,
          touchPoints:
            type === 'touchEnd'
              ? []
              : [{ x: 200, y: y + dy }],
        });
      await at('touchStart', 0);
      for (let i = 1; i <= 10; i += 1) {
        await at('touchMove', (by * i) / 10);
        await page.waitForTimeout(40);
      }
      const moved = await it.boundingBox();
      await at('touchEnd', by);
      return moved && moved.y - box.y;
    };
    expect(await pull(40)).toBeGreaterThan(15);
    await page.waitForTimeout(400);
    await expect(it).toBeVisible();
    expect(
      await it.evaluate((el) => el.style.translate),
    ).toBe('');
    await pull(220);
    await expect(it).toBeHidden();
  });

  test('with reduced motion the sheet and the dialog appear without moving', async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    const animation = () =>
      page
        .getByRole('dialog')
        .evaluate((d) => getComputedStyle(d).animationName);
    await page.goto('/?open=sheet');
    await expect(page.getByRole('dialog')).toBeVisible();
    expect(await animation()).toBe('none');
    await page.goto('/');
    await show(page, 'succumb');
    await word(page, 'succumb').tap();
    await expect(card(page, 'succumb')).toBeVisible();
    expect(await animation()).toBe('none');
  });
});
