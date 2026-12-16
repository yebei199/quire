/// <reference types="vite/client" />
// 组件库（quire）的样本页（/）：每个基础件的每种变体 × 状态，打磨就在这一页上做。
// 默认一栏，深浅跟着系统（Playwright 用 emulateMedia 切）；?split=1 左右两栏，右栏挂 data-theme=dark（宽屏截图一张看两套）；
// ?open=menu|select|popover|tooltip|dialog|sheet|toast|speed|side 让那一样开着。e2e/gallery.spec.ts 在这页上量字号、无障碍、截图。

import { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { Toaster } from '../src/Toast.tsx';
import { toast } from '../src/toasts.ts';
import './styles.css';
import {
  Buttons,
  Choices,
  IconButtons,
  Inputs,
  Marks,
  Numbers,
  Ranges,
  Segments,
  Selection,
  TabsDemo,
} from './controls.tsx';
import { Media } from './media.tsx';
import {
  Dialogs,
  Floats,
  Menus,
  OPEN,
  Pickers,
  Statics,
} from './overlays.tsx';
import {
  Brushes,
  Reading,
  Trees,
  Words,
} from './reading.tsx';

const SPLIT =
  new URLSearchParams(location.search).get('split') === '1';

function Column({ dark = false }: { dark?: boolean }) {
  const [box, setBox] = useState<HTMLElement | null>(null);
  return (
    <div
      ref={setBox}
      {...(dark ? { 'data-theme': 'dark' } : {})}
      className='min-w-0 bg-desk p-3 text-ink sm:p-6'
    >
      <div className='grid grid-cols-1 items-start gap-4 sm:gap-6 2xl:grid-cols-2'>
        <Buttons />
        <IconButtons />
        <Inputs />
        <Numbers />
        <Choices />
        <Ranges />
        <Segments />
        <Selection />
        <TabsDemo />
        <Marks />
        <Menus box={box} />
        <Pickers box={box} />
        <Floats box={box} />
        <Reading box={box} />
        <Brushes box={box} />
        <Words />
        <Trees />
        <Dialogs box={box} />
        <Media box={box} />
        <Statics />
      </div>
    </div>
  );
}

function Gallery() {
  useEffect(() => {
    if (OPEN !== 'toast') return;
    toast({ title: '已排进 3 条', tone: 'ok' });
    toast({
      title: '没存上',
      description: '后端连不上（503），草稿留在框里。',
      tone: 'bad',
      duration: Number.POSITIVE_INFINITY,
      action: { label: '再存一次', run: () => undefined },
    });
  }, []);
  return (
    <main className='min-h-screen bg-desk font-sans text-ink'>
      <header className='px-3 pt-6 pb-2 sm:px-6'>
        <h1 className='m-0 text-2xl font-semibold'>
          quire 组件库
        </h1>
        <p className='m-0 mt-1 text-base text-ink-2'>
          quire 的基础件，每种变体 ×
          状态。悬停、键盘聚焦、按下由截图脚本强制。
        </p>
      </header>
      {SPLIT ? (
        <div className='grid grid-cols-2'>
          <Column />
          <Column dark />
        </div>
      ) : (
        <Column />
      )}
      <Toaster label='通知' closeLabel='关闭' />
    </main>
  );
}

// 深浅主题挂在 <html data-theme>，跟着系统（tokens.css 的深色 token 挂在 [data-theme=dark] 上）。
const media = matchMedia('(prefers-color-scheme: dark)');
const syncTheme = () => {
  document.documentElement.dataset.theme = media.matches
    ? 'dark'
    : 'light';
};
syncTheme();
media.addEventListener('change', syncTheme);

const host = document.createElement('div');
host.id = 'quire';
document.body.append(host);
createRoot(host).render(<Gallery />);
