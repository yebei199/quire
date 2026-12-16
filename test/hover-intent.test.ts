// 悬停卡片什么时候开、什么时候关，换行的触发处贴哪一行，面板拉多远算关。
import {
  afterEach,
  beforeEach,
  expect,
  test,
  vi,
} from 'vitest';
import {
  type HoverAt,
  hoverIntent,
  lineAt,
} from '../src/hoverIntent.ts';
import { dropped } from '../src/SheetGrabber.tsx';

beforeEach(() => vi.useFakeTimers());
afterEach(() => vi.useRealTimers());

const at = (value: string): HoverAt => ({
  trigger: { value } as unknown as HTMLElement,
  value,
  line: 0,
  surface: 'card',
  focus: false,
});
const gone = () => false;

test('passing over a trigger opens nothing; resting on it does', () => {
  const card = hoverIntent();
  card.openSoon(at('a'), 300);
  vi.advanceTimersByTime(200);
  card.closeSoon(200, gone);
  vi.advanceTimersByTime(1000);
  expect(card.at()).toBe(null);
  card.openSoon(at('a'), 300);
  vi.advanceTimersByTime(300);
  expect(card.at()?.value).toBe('a');
});

test('reaching the card in time keeps it; leaving closes it, unless it is in use', () => {
  const card = hoverIntent();
  card.open(at('a'));
  card.closeSoon(200, gone);
  vi.advanceTimersByTime(150);
  card.hold();
  vi.advanceTimersByTime(1000);
  expect(card.at()?.value).toBe('a');
  card.closeSoon(200, () => true);
  vi.advanceTimersByTime(1000);
  expect(card.at()?.value).toBe('a');
  card.closeSoon(200, gone);
  vi.advanceTimersByTime(200);
  expect(card.at()).toBe(null);
});

test('moving to another trigger switches without closing in between, and counts as a new card', () => {
  const card = hoverIntent();
  const seen: (string | undefined)[] = [];
  card.subscribe(() => seen.push(card.at()?.value));
  const a = at('a');
  card.open(a);
  const first = card.at()?.card;
  card.open({ ...a, focus: true });
  expect(card.at()?.card).toBe(first);
  card.closeSoon(200, gone);
  card.openSoon(at('b'), 300);
  vi.advanceTimersByTime(1000);
  expect(seen).toEqual(['a', 'a', 'b']);
  expect(card.at()?.card).not.toBe(first);
});

test('a wrapped trigger answers with the line under the pointer, or the nearest one', () => {
  const lines = [
    { top: 100, bottom: 120 },
    { top: 134, bottom: 154 },
  ];
  expect(lineAt(lines, 110)).toBe(0);
  expect(lineAt(lines, 140)).toBe(1);
  expect(lineAt(lines, 123)).toBe(0);
  expect(lineAt(lines, 400)).toBe(1);
  expect(lineAt([], 10)).toBe(0);
});

test('a sheet drops after a quarter of its height or a quick flick down, and springs back otherwise', () => {
  expect(dropped(120, 400, 0)).toBe(true);
  expect(dropped(60, 400, 0.1)).toBe(false);
  expect(dropped(30, 400, 0.9)).toBe(true);
  expect(dropped(0, 400, 0.9)).toBe(false);
});
