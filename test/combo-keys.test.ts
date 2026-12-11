// 组合框的按键：↓↑ 打开并绕着移，回车选当前的，Esc 收起（收着时不吞），空框退格去掉最后一个。
import { expect, test } from 'vitest';
import { comboKey } from '../src/comboKeys.ts';

const closed = { open: false, active: 0 };

test('arrows open the list, then move and wrap', () => {
  const opened = comboKey('ArrowDown', closed, 3, true);
  expect(opened).toEqual({
    state: { open: true, active: 0 },
    effect: null,
    used: true,
  });
  const second = comboKey(
    'ArrowDown',
    opened.state,
    3,
    true,
  );
  expect(second.state.active).toBe(1);
  const wrapped = comboKey(
    'ArrowUp',
    { open: true, active: 0 },
    3,
    true,
  );
  expect(wrapped.state.active).toBe(2);
});

test('an open empty list stays at 0', () => {
  expect(
    comboKey(
      'ArrowDown',
      { open: true, active: 0 },
      0,
      true,
    ).state,
  ).toEqual({ open: true, active: 0 });
});

test('Enter picks only when open with items', () => {
  const s = { open: true, active: 1 };
  expect(comboKey('Enter', s, 3, false).effect).toBe(
    'pick',
  );
  expect(comboKey('Enter', s, 0, false).effect).toBeNull();
  const shut = comboKey('Enter', closed, 3, false);
  expect(shut.effect).toBeNull();
  expect(shut.used).toBe(false);
});

test('Escape closes an open list and passes through when closed', () => {
  const open = comboKey(
    'Escape',
    { open: true, active: 2 },
    3,
    false,
  );
  expect(open).toEqual({
    state: closed,
    effect: 'close',
    used: true,
  });
  const passed = comboKey('Escape', closed, 3, false);
  expect(passed.used).toBe(false);
  expect(passed.effect).toBeNull();
});

test('Backspace in an empty field pops the last chip without eating the key', () => {
  expect(comboKey('Backspace', closed, 3, true)).toEqual({
    state: closed,
    effect: 'pop',
    used: false,
  });
  expect(
    comboKey('Backspace', closed, 3, false).effect,
  ).toBeNull();
  expect(comboKey('a', closed, 3, false).used).toBe(false);
});
