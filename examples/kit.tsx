// 组件库样本页的骨架：一节一张纸（标题、一句什么时候用），节里是「变体 × 状态」的格子。
// 悬停、键盘聚焦、按下这几种伪类状态由 data-force 标在控件上，e2e/gallery.spec.ts 截图前经 CDP 强制（CSS.forcePseudoState），
// 画出来的就是真的样式表，不是另写的一套 class。

import type { ReactNode } from 'react';
import { Card, CardTitle } from '../src/Card.tsx';

/** 格子的列：状态名与它强制的伪类（停用、加载中是属性，不经伪类）。 */
const STATES = [
  ['静止', undefined],
  ['悬停', 'hover'],
  ['键盘聚焦', 'focus-visible'],
  ['按下', 'active'],
  ['停用', undefined],
] as const;

type Force = (typeof STATES)[number][1];

/** 控件上的强制状态标记。 */
export const force = (f: Force) =>
  f === undefined ? {} : { 'data-force': f };

export function Section({
  title,
  use,
  children,
  wide = false,
}: {
  title: string;
  /** 什么时候用它（一句）。 */
  use: string;
  children: ReactNode;
  wide?: boolean;
}) {
  return (
    <Card
      asChild
      pad='lg'
      className={wide ? 'col-span-full' : undefined}
    >
      <section aria-label={title}>
        <CardTitle>{title}</CardTitle>
        <p className='m-0 mt-1 mb-5 text-sm text-ink-3'>
          {use}
        </p>
        <div className='flex flex-col gap-5'>
          {children}
        </div>
      </section>
    </Card>
  );
}

/** 一排：左边一个小标题（变体名），右边按状态排开。 */
export function Row({
  name,
  children,
}: {
  name: string;
  children: ReactNode;
}) {
  return (
    <div className='grid grid-cols-[96px_1fr] items-center gap-x-4 gap-y-2 max-sm:grid-cols-1'>
      <span className='text-sm text-ink-3'>{name}</span>
      <div className='flex flex-wrap items-center gap-3'>
        {children}
      </div>
    </div>
  );
}

/** 状态的列头。 */
export function StateHead() {
  return (
    <div className='grid grid-cols-[96px_1fr] gap-x-4 max-sm:hidden'>
      <span />
      <div className='grid grid-cols-5 gap-3'>
        {STATES.map(([name]) => (
          <span key={name} className='text-sm text-ink-3'>
            {name}
          </span>
        ))}
      </div>
    </div>
  );
}

/** 一种变体在五种状态下各画一个。render 拿到要强制的伪类、是否停用。 */
export function StateRow({
  name,
  render,
}: {
  name: string;
  render: (f: Force, disabled: boolean) => ReactNode;
}) {
  return (
    <div className='grid grid-cols-[96px_1fr] items-center gap-x-4 gap-y-2 max-sm:grid-cols-1'>
      <span className='text-sm text-ink-3'>{name}</span>
      <div className='grid grid-cols-5 items-center gap-3 max-sm:flex max-sm:flex-wrap'>
        {STATES.map(([state, f], i) => (
          <div key={state} className='flex min-w-0'>
            {render(f, i === STATES.length - 1)}
          </div>
        ))}
      </div>
    </div>
  );
}
