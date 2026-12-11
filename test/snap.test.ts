// 数值框的取值：夹到范围、对齐步长，浮点误差按步长的小数位截掉。
import { expect, test } from 'vitest';
import { decimals, snap, typed } from '../src/snap.ts';

const R = { min: 12, max: 28, step: 1 };

test('values clamp into the range and snap to the step', () => {
  expect(snap(16, R)).toBe(16);
  expect(snap(16.4, R)).toBe(16);
  expect(snap(16.6, R)).toBe(17);
  expect(snap(3, R)).toBe(12);
  expect(snap(99, R)).toBe(28);
});

test('steps count from min, not from zero', () => {
  expect(snap(4, { min: 1, max: 10, step: 2 })).toBe(5);
});

test('decimal steps carry no float noise', () => {
  const r = { min: 1, max: 2.5, step: 0.05 };
  expect(decimals(0.05)).toBe(2);
  expect(decimals(1)).toBe(0);
  expect(snap(1.1 + 0.05, r)).toBe(1.15);
  expect(snap(1.6000000000000003, r)).toBe(1.6);
});

test('typing takes effect only once the text is a number in range', () => {
  expect(typed('16', R)).toBe(16);
  expect(typed('16.4', R)).toBe(16);
  expect(typed('1', R)).toBeNull();
  expect(typed('', R)).toBeNull();
  expect(typed(' ', R)).toBeNull();
  expect(typed('abc', R)).toBeNull();
  expect(typed('99', R)).toBeNull();
});
