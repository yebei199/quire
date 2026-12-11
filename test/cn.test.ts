// cn：调用方的 class 压过组件默认的；本库 token 的名字（圆角、影、高度）也按同组去重。
import { expect, test } from 'vitest';
import { initial } from '../src/Avatar.tsx';
import { cn } from '../src/cn.ts';

test('later classes win within the same group, including our token names', () => {
  expect(cn('rounded-full', 'rounded-sheet')).toBe(
    'rounded-sheet',
  );
  expect(cn('shadow-pop', 'shadow-float')).toBe(
    'shadow-float',
  );
  expect(cn('h-control', 'h-control-lg')).toBe(
    'h-control-lg',
  );
  expect(cn('text-ink-2', 'text-accent')).toBe(
    'text-accent',
  );
});

test('a colour and a size on text- do not cancel each other', () => {
  expect(cn('text-sm text-ink', 'text-base')).toBe(
    'text-ink text-base',
  );
});

test('falsy parts drop out', () => {
  expect(cn('a', false, undefined, null, 'b')).toBe('a b');
});

test('an avatar falls back to the first letter or digit', () => {
  expect(initial('@quire')).toBe('Q');
  expect(initial('李雷')).toBe('李');
  expect(initial('  ')).toBe('?');
});
