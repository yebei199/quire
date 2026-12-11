// 轻提示的队列：同一句换掉旧的、至多 3 条、收起时通知订阅者。
import { expect, test, vi } from 'vitest';
import { ToastQueue } from '../src/toasts.ts';

test('defaults: neutral, four seconds, keyed by the title', () => {
  const q = new ToastQueue();
  q.add({ title: '已复制' });
  expect(q.list()).toEqual([
    {
      id: 1,
      key: '已复制',
      title: '已复制',
      tone: 'neutral',
      duration: 4000,
    },
  ]);
});

test('the same key replaces the older toast instead of stacking', () => {
  const q = new ToastQueue();
  q.add({ title: '已复制' });
  q.add({ title: '没存上', tone: 'bad' });
  q.add({ title: '已复制' });
  expect(q.list().map((t) => [t.id, t.title])).toEqual([
    [2, '没存上'],
    [3, '已复制'],
  ]);
});

test('at most three; the oldest goes first', () => {
  const q = new ToastQueue();
  for (const n of [1, 2, 3, 4])
    q.add({ title: `第 ${n} 条` });
  expect(q.list().map((t) => t.title)).toEqual([
    '第 2 条',
    '第 3 条',
    '第 4 条',
  ]);
});

test('dismiss notifies once; unknown ids are ignored', () => {
  const q = new ToastQueue();
  const id = q.add({ title: 'a' });
  const fn = vi.fn();
  const off = q.subscribe(fn);
  q.dismiss(999);
  expect(fn).not.toHaveBeenCalled();
  q.dismiss(id);
  expect(fn).toHaveBeenCalledTimes(1);
  expect(q.list()).toEqual([]);
  off();
  q.add({ title: 'b' });
  expect(fn).toHaveBeenCalledTimes(1);
});
