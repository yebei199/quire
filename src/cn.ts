// 拼 class：clsx 收条件，tailwind-merge 去掉被后者覆盖的（调用方的 className 压过组件的默认）。
// tailwind-merge 只认 Tailwind 默认主题里的名字，本库 tokens.css 自己的名字要登记，否则 rounded-sheet 与 rounded-full
// 这样的两条会同时留下，谁生效看样式表里的先后。
import { type ClassValue, clsx } from 'clsx';
import { extendTailwindMerge } from 'tailwind-merge';

const merge = extendTailwindMerge({
  extend: {
    theme: {
      color: [
        'desk',
        'paper',
        'margin',
        'ink',
        'ink-2',
        'ink-3',
        'line',
        'accent',
        'mark',
        'ribbon',
        'warn',
        'ok',
        'bad',
        'shade',
        'part-1',
        'part-2',
        'part-3',
        'part-4',
      ],
      radius: ['tight', 'control', 'float', 'sheet'],
      shadow: ['lift', 'float', 'pop', 'sheet'],
      spacing: ['control-sm', 'control', 'control-lg'],
      animate: ['pop', 'rise', 'fade', 'shimmer'],
      ease: ['snap'],
    },
  },
});

export function cn(...values: ClassValue[]): string {
  return merge(clsx(values));
}
