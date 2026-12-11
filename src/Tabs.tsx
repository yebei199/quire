// 标签页（Radix Tabs）：换页面或视图（页面里的几栏、右栏的几页、一组文件夹）。
// tablist、tab、tabpanel，←→ 换、Home End 到头尾；选哪个只是这一页的状态。筛同一列表的用 Segmented，不用它。
// 一行字，底下一道细线；没选的 ink-2，悬停墨色，选中的墨色加粗加 2px 强调色下划线。加粗是描边（text-stroke），
// 不换字重：字宽不变，换标签时邻居不挪，也不必叠一份看不见的粗体（那一份会进文字与读屏的名字）。
// 焦点环向里画（-outline-offset-2）：标签栏横着滚，向外的环会被裁掉。高 44。count 是标签名后的计数（几条、几个没读）。
import { Tabs as T } from 'radix-ui';
import type { ComponentProps } from 'react';
import { cn } from './cn.ts';

export const Tabs = T.Root;

export function TabsList({
  className,
  ...props
}: ComponentProps<typeof T.List>) {
  return (
    <T.List
      className={cn(
        'flex items-stretch gap-1 overflow-x-auto border-b border-line [scrollbar-width:none]',
        className,
      )}
      {...props}
    />
  );
}

export function TabsTrigger({
  className,
  children,
  count,
  ...props
}: ComponentProps<typeof T.Trigger> & {
  count?: number;
}) {
  return (
    <T.Trigger
      className={cn(
        'group focus-ring relative focus-visible:-outline-offset-2 -mb-px flex h-control-lg flex-none cursor-pointer items-center gap-1.5 rounded-t-control border-b-2 border-transparent px-4 text-base whitespace-nowrap text-ink-2 transition-colors duration-150 hover:text-ink data-[state=active]:border-accent data-[state=active]:text-ink disabled:cursor-not-allowed disabled:opacity-50',
        className,
      )}
      {...props}
    >
      <span className='group-data-[state=active]:[-webkit-text-stroke:0.04em_currentColor]'>
        {children}
      </span>
      {count !== undefined && (
        <span className='min-w-6 rounded-full bg-ink/7 px-1.5 text-center text-sm text-ink-2 tabular-nums group-data-[state=active]:bg-accent/12 group-data-[state=active]:text-accent'>
          {count}
        </span>
      )}
    </T.Trigger>
  );
}

export function TabsContent({
  className,
  ...props
}: ComponentProps<typeof T.Content>) {
  return (
    <T.Content
      className={cn('focus-ring', className)}
      {...props}
    />
  );
}
