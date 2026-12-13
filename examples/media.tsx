// 组件库样本页：画在视频上的控件（Button、IconButton 的 media）、一列挑一个（OptionRow）、贴右边的一栏（Dialog 的 side）、
// 从右边滑进来读长文的一栏（Dialog 的 panel，不盖住页面）与弹出层挂在哪（LayerRoot）。黑底那块当作画面：它包着 LayerRoot，里面「倍速」的浮层挂在它身上（全屏的播放器就是这样，
// 它进了顶层，挂在 body 的浮层会画在它后面）。?open=speed 让浮层开着，?open=side 让右边一栏开着，?open=panel 让读长文的一栏开着。

import {
  BookOpen,
  Captions,
  ListVideo,
  Maximize,
  Pause,
} from 'lucide-react';
import { useState } from 'react';
import { Button, IconButton } from '../src/Button.tsx';
import {
  Dialog,
  DialogBody,
  DialogContent,
  DialogHeader,
  DialogTrigger,
} from '../src/Dialog.tsx';
import { LayerRoot } from '../src/layer.tsx';
import { OptionRow } from '../src/OptionRow.tsx';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '../src/Popover.tsx';
import { force, Row, Section } from './kit.tsx';
import { OPEN } from './overlays.tsx';

const STATES = [
  ['静止', undefined, false],
  ['悬停', 'hover', false],
  ['键盘聚焦', 'focus-visible', false],
  ['按下', 'active', false],
  ['停用', undefined, true],
] as const;

const SPEEDS = ['0.75×', '正常', '1.25×', '1.5×', '2×'];

function Speeds({
  speed,
  onSpeed,
}: {
  speed: string;
  onSpeed: (s: string) => void;
}) {
  return SPEEDS.map((s) => (
    <OptionRow
      key={s}
      pressed={s === speed}
      onClick={() => onSpeed(s)}
    >
      {s}
    </OptionRow>
  ));
}

function Screen() {
  const [box, setBox] = useState<HTMLElement | null>(null);
  const [open, setOpen] = useState(OPEN === 'speed');
  const [speed, setSpeed] = useState('正常');
  return (
    <section
      ref={setBox}
      aria-label='画面'
      className='relative flex min-h-[220px] flex-col justify-end overflow-hidden rounded-control bg-[#111]'
    >
      <LayerRoot container={box}>
        <div className='bg-linear-to-t from-black/75 to-transparent px-2 pt-10 pb-1'>
          <div className='flex flex-wrap items-center gap-1'>
            {STATES.map(([name, f, disabled]) => (
              <IconButton
                key={name}
                label={`暂停（${name}）`}
                variant='media'
                disabled={disabled}
                {...force(f)}
              >
                <Pause fill='currentColor' />
              </IconButton>
            ))}
            <span className='flex-1' />
            <IconButton
              label='字幕'
              variant='media'
              aria-pressed
            >
              <Captions />
            </IconButton>
            <Popover open={open} onOpenChange={setOpen}>
              <PopoverTrigger asChild>
                <Button variant='media'>倍速</Button>
              </PopoverTrigger>
              <PopoverContent
                aria-label='倍速'
                side='top'
                align='center'
                className='w-auto min-w-[180px] p-1'
              >
                <Speeds
                  speed={speed}
                  onSpeed={(s) => {
                    setSpeed(s);
                    setOpen(false);
                  }}
                />
              </PopoverContent>
            </Popover>
            <IconButton label='全屏' variant='media'>
              <Maximize />
            </IconButton>
          </div>
        </div>
      </LayerRoot>
    </section>
  );
}

export function Media({
  box,
}: {
  box: HTMLElement | null;
}) {
  const [speed, setSpeed] = useState('1.5×');
  return (
    <Section
      title='画面上 media · 一列挑一个 OptionRow · 挂在哪 LayerRoot'
      use='视频上的控件用 media（白字、白色叠层与焦点环）；倍速、字幕这类挑一个的一列用 OptionRow（宽屏放浮层里、手机放贴底面板里）；进了顶层或换了 token 的一块用 LayerRoot 让弹出层挂在自己身上。'
    >
      <Screen />
      <Row name='一列挑一个'>
        <div className='w-[240px] rounded-float border border-line bg-paper p-1'>
          <Speeds speed={speed} onSpeed={setSpeed} />
        </div>
      </Row>
      <Row name='右边一栏'>
        <Dialog
          {...(OPEN === 'side' ? { open: true } : {})}
        >
          <DialogTrigger asChild>
            <Button>
              <ListVideo />
              选集
            </Button>
          </DialogTrigger>
          <DialogContent container={box} place='side'>
            <DialogHeader title='选集' closeLabel='关闭' />
            <DialogBody className='px-1 py-1'>
              {['第01集', '第02集', '第03集'].map((e) => (
                <OptionRow key={e} pressed={e === '第02集'}>
                  {e}
                </OptionRow>
              ))}
            </DialogBody>
          </DialogContent>
        </Dialog>
      </Row>
      <Row name='读一篇长文'>
        <Dialog
          modal={false}
          {...(OPEN === 'panel' ? { open: true } : {})}
        >
          <DialogTrigger asChild>
            <Button>
              <BookOpen />
              读文稿
            </Button>
          </DialogTrigger>
          <DialogContent
            container={box}
            place='panel'
            onInteractOutside={(e) => e.preventDefault()}
          >
            <DialogHeader
              title='合成的一篇文稿'
              description='来源：转录（日语）'
              closeLabel='关闭'
            />
            <DialogBody
              tabIndex={0}
              className='flex flex-col gap-4 text-ink'
            >
              {PARAGRAPHS.map((p) => (
                <p key={p} className='m-0 leading-relaxed'>
                  {p}
                </p>
              ))}
            </DialogBody>
          </DialogContent>
        </Dialog>
      </Row>
    </Section>
  );
}

const PARAGRAPHS = Array.from(
  { length: 12 },
  (_, i) =>
    `第 ${i + 1} 段：面板从右边滑进来，列表留在原处，读到哪里滚到哪里；Esc 或右上角的关闭收起它。`,
);
