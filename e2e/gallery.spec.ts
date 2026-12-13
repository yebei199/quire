// 组件库（quire）的样本页（examples/）：每个基础件的每种变体 × 状态，在用户的宽屏（3182×1601）与 390px 手机上，
// 深浅两套，量项目的常设检查：可见字不小于 14px、axe WCAG AA（悬停、聚焦、按下的强制状态也在内）、不横向溢出；
// 弹出的几样（菜单、右键菜单、下拉、组合框、浮层、提示、浮窗、面板、轻提示）各开着量一遍；再查键盘与读屏的行为。
// 给了 QUIRE_SHOTS（目录）就把每一页截图存进去，打磨时看图用。
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { expect, type Page, test } from '@playwright/test';
import { axe, root, smallestText } from './helpers.ts';

const SHOTS = process.env.QUIRE_SHOTS;
if (SHOTS) mkdirSync(SHOTS, { recursive: true });

const VIEWPORTS = {
  wide: { width: 3182, height: 1601 },
  phone: { width: 390, height: 844 },
} as const;

const SCHEMES = ['light', 'dark'] as const;

/** 样本页上 data-force 标的控件强制成那个伪类（悬停、键盘聚焦、按下），用的是真的样式表。 */
async function forceStates(page: Page) {
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('DOM.enable');
  await cdp.send('CSS.enable');
  const { root: doc } = await cdp.send('DOM.getDocument', {
    depth: -1,
  });
  for (const state of [
    'hover',
    'focus-visible',
    'active',
  ]) {
    const { nodeIds } = await cdp.send(
      'DOM.querySelectorAll',
      {
        nodeId: doc.nodeId,
        selector: `[data-force="${state}"]`,
      },
    );
    for (const nodeId of nodeIds)
      await cdp.send('CSS.forcePseudoState', {
        nodeId,
        forcedPseudoClasses:
          state === 'focus-visible'
            ? ['focus', 'focus-visible']
            : [state],
      });
  }
  return cdp;
}

async function open(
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
async function standing(page: Page, allow: string[] = []) {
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

async function shot(page: Page, name: string, full = true) {
  if (!SHOTS) return;
  await page.mouse.move(0, 0);
  await page.screenshot({
    path: join(SHOTS, `${name}.png`),
    fullPage: full,
    animations: 'disabled',
  });
}

for (const [view, viewport] of Object.entries(VIEWPORTS))
  for (const scheme of SCHEMES)
    test(`every primitive in every state passes the standing checks (${view}, ${scheme})`, async ({
      page,
    }) => {
      await page.setViewportSize(viewport);
      await open(page, scheme);
      await forceStates(page);
      await shot(page, `gallery-${view}-${scheme}`);
      await standing(page);
    });

test('the wide split shows both themes side by side', async ({
  page,
}) => {
  await page.setViewportSize(VIEWPORTS.wide);
  await open(page, 'light', '?split=1');
  await forceStates(page);
  await shot(page, 'gallery-wide-split');
  await standing(page);
});

const OPENED = [
  ['menu', 'menu'],
  ['select', 'listbox'],
  ['popover', 'dialog'],
  ['tooltip', 'tooltip'],
  ['dialog', 'dialog'],
  ['sheet', 'dialog'],
  ['toast', 'status'],
  ['speed', 'dialog'],
  ['side', 'dialog'],
  ['panel', 'dialog'],
] as const;

for (const [view, viewport] of Object.entries(VIEWPORTS))
  for (const scheme of SCHEMES)
    for (const [what, role] of OPENED)
      test(`${what} open (${view}, ${scheme})`, async ({
        page,
      }) => {
        await page.setViewportSize(viewport);
        await open(page, scheme, `?open=${what}`);
        await expect(
          page.getByRole(role).first(),
        ).toBeVisible();
        // 开着的那一样贴着按钮：把按钮滚到视口正中再截。
        await page.evaluate(() =>
          document
            .querySelector(
              '#quire button[data-state="open"], #quire button[data-state$="-open"]',
            )
            ?.scrollIntoView({ block: 'center' }),
        );
        await shot(
          page,
          `open-${what}-${view}-${scheme}`,
          false,
        );
        await standing(
          page,
          what === 'select' ? ['aria-hidden-focus'] : [],
        );
      });

for (const [view, viewport] of Object.entries(VIEWPORTS))
  test(`context menu and combobox open (${view})`, async ({
    page,
  }) => {
    await page.setViewportSize(viewport);
    await open(page, 'light');
    const area = page.getByText('在这里右键（触屏长按）');
    await area.scrollIntoViewIfNeeded();
    await area.click({ button: 'right' });
    await expect(page.getByRole('menu')).toBeVisible();
    await expect(
      page.getByRole('menuitem', { name: '去站点' }),
    ).toBeVisible();
    await standing(page);
    await shot(page, `open-context-${view}`, false);
    await page.keyboard.press('Escape');
    const combo = page.getByRole('combobox', {
      name: '只看这些人',
    });
    await combo.scrollIntoViewIfNeeded();
    await combo.focus();
    await page.keyboard.press('ArrowDown');
    await expect(page.getByRole('listbox')).toBeVisible();
    await standing(page);
    await shot(page, `open-combobox-${view}`, false);
  });

test('menu: keyboard opens it, arrows move, Escape returns focus to the button', async ({
  page,
}) => {
  await open(page, 'light');
  const trigger = page
    .getByRole('button', { name: '复制' })
    .first();
  await trigger.focus();
  await page.keyboard.press('Enter');
  const menu = page.getByRole('menu');
  await expect(menu).toBeVisible();
  await expect(
    page.getByRole('menuitem', { name: '复制当前语言' }),
  ).toBeFocused();
  await page.keyboard.press('ArrowDown');
  await expect(
    page.getByRole('menuitem', { name: '复制原文' }),
  ).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(menu).toBeHidden();
  await expect(trigger).toBeFocused();
});

test('one shared menu: it opens on the row pressed, shows that row, and Escape gives focus back to its button', async ({
  page,
}) => {
  await open(page, 'light');
  const second = page.getByRole('button', {
    name: '「合成会话二」的菜单',
  });
  const third = page.getByRole('button', {
    name: '「合成会话三」的菜单',
  });
  await second.click();
  const menu = page.getByRole('menu', {
    name: '合成会话二',
  });
  await expect(menu).toBeVisible();
  await expect(second).toHaveAttribute(
    'aria-expanded',
    'true',
  );
  // 贴在被点的那一行的按钮旁：右缘对齐，上下紧挨着。
  const at = await second.boundingBox();
  const box = await menu.boundingBox();
  expect(at && box).toBeTruthy();
  if (at && box) {
    expect(
      Math.abs(box.x + box.width - (at.x + at.width)),
    ).toBeLessThan(2);
    expect(
      Math.abs(box.y - (at.y + at.height)) < 12 ||
        Math.abs(box.y + box.height - at.y) < 12,
    ).toBe(true);
  }
  await expect(
    page.getByRole('menuitemcheckbox', {
      name: '收这个会话的新消息',
    }),
  ).toBeFocused();
  // 点同一个按钮是关，不是关了又开。
  await second.click();
  await expect(menu).toBeHidden();
  // 换一行：同一个菜单换到那一行上。
  await third.focus();
  await page.keyboard.press('Enter');
  await expect(
    page.getByRole('menu', { name: '合成会话三' }),
  ).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('menu')).toBeHidden();
  await expect(third).toBeFocused();
});

test('segmented is a radio group: arrows pick the next option', async ({
  page,
}) => {
  await open(page, 'light');
  const group = page.getByRole('radiogroup', {
    name: '看过没有',
    exact: true,
  });
  const unseen = group.getByRole('radio', { name: '未看' });
  await expect(unseen).toBeChecked();
  await unseen.focus();
  // Radix 在按着方向键时挪过去的焦点上才选上（keyup 前），press 太快：按下、等选上、再松开。
  await page.keyboard.down('ArrowRight');
  await expect(
    group.getByRole('radio', { name: '看过的' }),
  ).toBeChecked();
  await page.keyboard.up('ArrowRight');
});

test('tabs: arrows switch, the bold label does not move its neighbours or repeat its text', async ({
  page,
}) => {
  await open(page, 'light');
  const list = page.getByRole('tablist', {
    name: '视频页右栏',
  });
  const related = list.getByRole('tab', {
    name: '推荐',
    exact: true,
  });
  await expect(related).toHaveText('推荐');
  const left = async () => {
    const r = await related.boundingBox();
    return r && [r.x, r.width];
  };
  const before = await left();
  await list.getByRole('tab', { name: /评论/ }).focus();
  await page.keyboard.press('ArrowRight');
  await expect(related).toHaveAttribute(
    'aria-selected',
    'true',
  );
  expect(await left()).toEqual(before);
  await expect(page.getByRole('tabpanel')).toHaveText(
    '同一作者与相似的视频。',
  );
});

test('dialog: focus moves in and comes back; Escape closes', async ({
  page,
}) => {
  await open(page, 'light');
  const trigger = page.getByRole('button', {
    name: '屏蔽…',
  });
  await trigger.click();
  const dialog = page.getByRole('dialog', {
    name: '屏蔽这个作者？',
  });
  await expect(dialog).toBeVisible();
  await expect(dialog).toContainText('记录页里照样留着');
  expect(
    await dialog.evaluate((d) =>
      d.contains(document.activeElement),
    ),
  ).toBe(true);
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
  await expect(trigger).toBeFocused();
});

test('combobox: typing filters, Enter picks, Backspace on an empty field removes the last person', async ({
  page,
}) => {
  await open(page, 'light');
  const combo = page.getByRole('combobox', {
    name: '只看这些人',
  });
  await combo.fill('甲');
  await expect(page.getByRole('option')).toHaveText(['甲']);
  await page.keyboard.press('Enter');
  await expect(
    page.getByRole('button', { name: '去掉 甲' }),
  ).toBeVisible();
  await expect(combo).toHaveValue('');
  await page.keyboard.press('Backspace');
  await expect(
    page.getByRole('button', { name: '去掉 甲' }),
  ).toBeHidden();
});

test('a single-pick combobox closes its list once one is chosen', async ({
  page,
}) => {
  await open(page, 'light');
  const combo = page.getByRole('combobox', {
    name: '把谁加进来',
  });
  await combo.fill('甲');
  await expect(page.getByRole('option')).toHaveText(['甲']);
  await page.keyboard.press('Enter');
  await expect(page.getByRole('listbox')).toBeHidden();
  await expect(combo).toHaveAttribute(
    'aria-expanded',
    'false',
  );
  await expect(
    page.getByRole('status').filter({ hasText: '选了 甲' }),
  ).toBeVisible();
  await expect(combo).toBeFocused();
});

test('a loading button keeps its width and says it is busy', async ({
  page,
}) => {
  await open(page, 'light');
  const busy = root(page).locator('button[aria-busy=true]');
  await expect(busy).toHaveCount(3);
  await expect(busy.first()).toBeDisabled();
});

test('number field: steps clamp at the ends and typing snaps', async ({
  page,
}) => {
  await open(page, 'light');
  const size = page.getByLabel('正文字号', { exact: true });
  await expect(size).toHaveValue('18');
  await page
    .getByRole('button', { name: '正文字号增大' })
    .click();
  await expect(size).toHaveValue('19');
  await size.fill('99');
  await size.blur();
  await expect(size).toHaveValue('19');
  await expect(
    page.getByRole('button', { name: '到头的增大' }),
  ).toBeDisabled();
});

test('media controls ring in white, and a popover inside LayerRoot hangs in that element', async ({
  page,
}) => {
  await open(page, 'light');
  const screen = page.getByRole('region', { name: '画面' });
  const speed = screen.getByRole('button', {
    name: '倍速',
  });
  await speed.focus();
  await page.keyboard.press('Enter');
  const pop = page.getByRole('dialog', { name: '倍速' });
  await expect(pop).toBeVisible();
  // 挂在画面那一块里（全屏时它在顶层，挂在 body 的看不见）。
  expect(
    await pop.evaluate(
      (el) =>
        el.closest('section[aria-label="画面"]') !== null,
    ),
  ).toBe(true);
  await pop.getByRole('button', { name: '1.5×' }).click();
  await expect(pop).toBeHidden();
  await expect(speed).toBeFocused();
  await page.keyboard.press('Shift+Tab');
  await page.keyboard.press('Tab');
  expect(
    await speed.evaluate(
      (el) => getComputedStyle(el).outlineColor,
    ),
  ).toBe('rgb(255, 255, 255)');
  await speed.click();
  await expect(
    pop.getByRole('button', { name: '1.5×' }),
  ).toHaveAttribute('aria-pressed', 'true');
});

test('an input with a trailing button keeps the paper ground (:read-only also matches its wrapper)', async ({
  page,
}) => {
  await open(page, 'light');
  const [wrapper, sheet] = await page
    .getByRole('textbox', { name: '找条目' })
    .evaluate((el) =>
      [el.parentElement, el.closest('section')].map((e) =>
        e ? getComputedStyle(e).backgroundColor : '',
      ),
    );
  expect(wrapper).toBe(sheet);
});

test('menu opened with the pointer also puts focus on its first item, so ↓ and Enter go on from there', async ({
  page,
}) => {
  await open(page, 'light');
  await page
    .getByRole('button', { name: '复制' })
    .first()
    .click();
  await expect(
    page.getByRole('menuitem', { name: '复制当前语言' }),
  ).toBeFocused();
  await page.keyboard.press('ArrowDown');
  await expect(
    page.getByRole('menuitem', { name: '复制原文' }),
  ).toBeFocused();
});

test('segmented scroll row: a segment can carry a note, and be disabled on its own with a hint', async ({
  page,
}) => {
  await open(page, 'light');
  const group = page.getByRole('radiogroup', {
    name: '换源',
  });
  await expect(group.getByRole('radio')).toHaveText([
    '源甲 · 120 集',
    '源乙 · 9 集',
    '线路 1上次放不了',
    '源丙',
  ]);
  const off = group.getByRole('radio', { name: '源丙' });
  await expect(off).toBeDisabled();
  await expect(off).toHaveAttribute('title', '源站回 500');
  await group
    .getByRole('radio', { name: '源乙 · 9 集' })
    .click();
  await expect(
    group.getByRole('radio', { name: '源乙 · 9 集' }),
  ).toBeChecked();
});

test('combobox with selected is a ticked multi-select: picking toggles, the list stays open', async ({
  page,
}) => {
  await open(page, 'light');
  const combo = page.getByRole('combobox', {
    name: '找制作人员',
  });
  await combo.scrollIntoViewIfNeeded();
  await combo.click();
  const list = page.getByRole('listbox', {
    name: '找制作人员',
  });
  await expect(list).toHaveAttribute(
    'aria-multiselectable',
    'true',
  );
  const clip = list.getByRole('option', { name: '甲' });
  await expect(clip).toHaveAttribute(
    'aria-selected',
    'true',
  );
  const other = list.getByRole('option', {
    name: '乙',
  });
  await expect(other).toHaveAttribute(
    'aria-selected',
    'false',
  );
  await other.click();
  await expect(other).toHaveAttribute(
    'aria-selected',
    'true',
  );
  await clip.click();
  await expect(clip).toHaveAttribute(
    'aria-selected',
    'false',
  );
  await expect(combo).toBeFocused();
  await expect(
    page.getByRole('combobox', { name: '选够了的找人' }),
  ).toBeDisabled();
});
