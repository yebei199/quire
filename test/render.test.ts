// @vitest-environment happy-dom
// 基础件在 DOM 上的样子与行为：按钮的加载中与 asChild、勾选框带名字与说明、Field 接上名字与说明、轻提示、组合框的按键。
// 外观（颜色、尺寸、焦点环）在 e2e/gallery.spec.ts 的真浏览器上量，这里只核对结构与读屏要的属性。
import { act, createElement as h } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, expect, test, vi } from 'vitest';
import { Button } from '../src/Button.tsx';
import { Checkbox } from '../src/Checkbox.tsx';
import { Combobox } from '../src/Combobox.tsx';
import { Field, Input } from '../src/Input.tsx';
import {
  AnchoredMenu,
  MenuContent,
  MenuItem,
  useAnchoredMenu,
} from '../src/Menu.tsx';
import { Progress } from '../src/Progress.tsx';
import { RangeSlider } from '../src/RangeSlider.tsx';
import { Toaster } from '../src/Toast.tsx';
import { toasts } from '../src/toasts.ts';
import { WordParts } from '../src/WordParts.tsx';

Object.assign(globalThis, {
  IS_REACT_ACT_ENVIRONMENT: true,
});

let root: Root | null = null;
let host: HTMLElement | null = null;

function render(node: ReturnType<typeof h>) {
  host = document.createElement('div');
  document.body.append(host);
  root = createRoot(host);
  act(() => root?.render(node));
  return host;
}

afterEach(() => {
  act(() => root?.unmount());
  host?.remove();
  for (const t of toasts.list()) toasts.dismiss(t.id);
});

test('a loading button is disabled, busy, and keeps its label for screen readers', () => {
  const el = render(
    h(
      Button,
      { variant: 'primary', loading: true },
      '转文稿',
    ),
  );
  const b = el.querySelector('button');
  expect(b?.disabled).toBe(true);
  expect(b?.getAttribute('aria-busy')).toBe('true');
  expect(b?.textContent).toBe('转文稿');
  expect(
    b?.querySelector('svg[aria-hidden]') === null,
  ).toBe(false);
});

test('a plain button is a type=button; asChild styles the child instead', () => {
  const el = render(
    h(
      'div',
      null,
      h(Button, null, '看结果'),
      h(
        Button,
        { asChild: true, variant: 'link' },
        h('a', { href: '/x' }, '去站点'),
      ),
    ),
  );
  const b = el.querySelector('button');
  expect(b?.type).toBe('button');
  expect(b?.hasAttribute('aria-busy')).toBe(false);
  const a = el.querySelector('a');
  expect(a?.className.includes('underline')).toBe(true);
  expect(el.querySelectorAll('button').length).toBe(1);
});

test('a checkbox with a label is one row: the label names it, the description describes it', () => {
  const el = render(
    h(Checkbox, {
      label: '不看看过的',
      description: '列表里也藏起来。',
      disabled: true,
    }),
  );
  const box = el.querySelector('[role=checkbox]');
  const label = el.querySelector('label');
  expect(label?.getAttribute('for')).toBe(box?.id);
  const d = box?.getAttribute('aria-describedby');
  expect(el.querySelector(`[id="${d}"]`)?.textContent).toBe(
    '列表里也藏起来。',
  );
  expect(
    el.firstElementChild?.className.includes('opacity-50'),
  ).toBe(true);
});

test('a bare checkbox is just the box', () => {
  const el = render(
    h(Checkbox, { 'aria-label': '选这一条', id: 'pick' }),
  );
  expect(el.querySelector('label') === null).toBe(true);
  expect(el.querySelector('[role=checkbox]')?.id).toBe(
    'pick',
  );
});

test('a field wires its label, and its error replaces the hint', () => {
  const field = (error?: string) =>
    h(() =>
      Field({
        label: '每天至多',
        hint: '1 到 500。',
        ...(error === undefined ? {} : { error }),
        children: (p) => h(Input, p),
      }),
    );
  const ok = render(field());
  const input = ok.querySelector('input');
  expect(
    ok.querySelector('label')?.getAttribute('for'),
  ).toBe(input?.id);
  expect(input?.hasAttribute('aria-invalid')).toBe(false);
  expect(
    ok.querySelector(
      `[id="${input?.getAttribute('aria-describedby')}"]`,
    )?.textContent,
  ).toBe('1 到 500。');
  act(() => root?.render(field('现在是 0。')));
  expect(
    ok.querySelector('input')?.getAttribute('aria-invalid'),
  ).toBe('true');
  expect(ok.querySelector('p')?.textContent).toBe(
    '现在是 0。',
  );
  act(() =>
    root?.render(
      h(() =>
        Field({
          label: '名字',
          children: (p) => h(Input, p),
        }),
      ),
    ),
  );
  expect(
    ok
      .querySelector('input')
      ?.hasAttribute('aria-describedby'),
  ).toBe(false);
});

test('toasts render with their tone, description and action; the action and closing both dismiss', () => {
  const run = vi.fn();
  const el = render(
    h(Toaster, { label: '通知', closeLabel: '关闭' }),
  );
  act(() => {
    toasts.add({ title: '已复制', tone: 'ok' });
    toasts.add({ title: '提示' });
    toasts.add({
      title: '没存上',
      description: '后端连不上。',
      tone: 'bad',
      action: { label: '再存一次', run },
    });
  });
  expect(el.textContent?.includes('已复制')).toBe(true);
  expect(el.textContent?.includes('后端连不上。')).toBe(
    true,
  );
  const again = [...el.querySelectorAll('button')].find(
    (b) => b.textContent === '再存一次',
  );
  act(() => again?.click());
  expect(run).toHaveBeenCalledTimes(1);
  // 点了动作，这一条也收起。
  expect(toasts.list().length).toBe(2);
  const close = el.querySelector<HTMLButtonElement>(
    'button[aria-label=关闭]',
  );
  act(() => close?.click());
  expect(toasts.list().length).toBe(1);
});

test('combobox: arrows open the list, Enter picks, Escape closes, Backspace pops', () => {
  const pick = vi.fn();
  const pop = vi.fn();
  const query = vi.fn();
  const el = render(
    h(Combobox<string>, {
      label: '只看这些人',
      query: '',
      onQueryChange: query,
      items: ['乙', '甲'],
      itemKey: (p) => p,
      renderItem: (p) => p,
      onPick: pick,
      onPop: pop,
      empty: '没有',
    }),
  );
  const input = el.querySelector('input');
  if (!input) throw new Error('no input');
  const key = (k: string) =>
    act(() => {
      input.dispatchEvent(
        new KeyboardEvent('keydown', {
          key: k,
          bubbles: true,
          cancelable: true,
        }),
      );
    });
  key('ArrowDown');
  expect(input.getAttribute('aria-expanded')).toBe('true');
  key('ArrowDown');
  expect(
    input.getAttribute('aria-activedescendant'),
  ).toMatch(/o1$/);
  key('Enter');
  expect(pick).toHaveBeenCalledWith('甲');
  key('Escape');
  expect(input.getAttribute('aria-expanded')).toBe('false');
  key('Backspace');
  expect(pop).toHaveBeenCalledTimes(1);
  key('x');
  expect(pick).toHaveBeenCalledTimes(1);
});

function Page({ shown }: { shown: boolean }) {
  const menu = useAnchoredMenu<string>();
  return h(
    'div',
    null,
    shown
      ? h(
          'button',
          {
            type: 'button',
            id: 'row',
            onClick: (e: { currentTarget: HTMLElement }) =>
              menu.toggle(e.currentTarget, 'a'),
          },
          'row',
        )
      : null,
    h(AnchoredMenu<string>, {
      menu,
      modal: false,
      // biome-ignore lint/correctness/noChildrenProp: createElement types a generic component's children as a prop
      children: h(
        MenuContent,
        { 'aria-label': 'm' },
        h(MenuItem, null, 'item'),
      ),
    }),
  );
}

test('a shared menu closes when the element it sticks to leaves the page', async () => {
  Object.assign(HTMLElement.prototype, {
    showPopover: () => {},
    hidePopover: () => {},
  });
  const el = render(h(Page, { shown: true }));
  await act(async () =>
    el.querySelector<HTMLElement>('#row')?.click(),
  );
  await vi.waitFor(() =>
    expect(
      document.querySelector('[role="menu"]'),
    ).not.toBeNull(),
  );
  await act(async () =>
    root?.render(h(Page, { shown: false })),
  );
  await vi.waitFor(() =>
    expect(
      document.querySelector('[role="menu"]'),
    ).toBeNull(),
  );
});

test('a range slider names both thumbs, keeps the gap, and commits a key step', () => {
  const seen: Array<readonly [number, number]> = [];
  const committed: Array<readonly [number, number]> = [];
  const el = render(
    h(RangeSlider, {
      value: [2, 2.5],
      min: 0,
      max: 10,
      step: 0.1,
      minGap: 0.3,
      onValueChange: (v) => seen.push(v),
      onValueCommit: (v) => committed.push(v),
      thumbLabels: ['入点', '出点'],
    }),
  );
  const thumbs = [...el.querySelectorAll('[role=slider]')];
  expect(
    thumbs.map((t) => t.getAttribute('aria-label')),
  ).toEqual(['入点', '出点']);
  expect(thumbs[0]?.getAttribute('aria-valuenow')).toBe(
    '2',
  );
  const key = (i: number, k: string) =>
    act(() => {
      (thumbs[i] as HTMLElement).focus();
      thumbs[i]?.dispatchEvent(
        new KeyboardEvent('keydown', {
          key: k,
          bubbles: true,
        }),
      );
    });
  key(1, 'ArrowRight');
  expect(seen.at(-1)).toEqual([2, 2.6]);
  expect(committed.at(-1)).toEqual([2, 2.6]);
  // 入点往右推不到离出点不足 0.3。
  key(0, 'End');
  expect(seen.at(-1)?.[0]).toBeLessThanOrEqual(2.3 + 1e-9);
});

test('a split word reads as the whole word and then its notes, not as fragments', () => {
  const el = render(
    h(WordParts, {
      parts: [
        { text: 'suc', note: '向下' },
        { text: 'cumb', note: '躺倒' },
      ],
      conclusion: '撑不住了',
      lang: 'en',
      noteLang: 'zh',
    }),
  );
  for (const hidden of el.querySelectorAll(
    '[aria-hidden=true]',
  ))
    hidden.remove();
  expect(
    [...el.querySelectorAll('span')]
      .map((s) => s.textContent)
      .filter(Boolean),
  ).toEqual(['succumb', '向下，躺倒，撑不住了']);
});

test('progress says where it is, and stays within its ends', () => {
  const el = render(
    h(Progress, {
      label: '过一遍',
      value: 14,
      max: 12,
      valueText: '第 12 个，共 12 个',
    }),
  );
  const bar = el.querySelector('[role=progressbar]');
  expect(bar?.getAttribute('aria-label')).toBe('过一遍');
  expect(bar?.getAttribute('aria-valuenow')).toBe('12');
  expect(bar?.getAttribute('aria-valuemax')).toBe('12');
  expect(bar?.getAttribute('aria-valuetext')).toBe(
    '第 12 个，共 12 个',
  );
});
