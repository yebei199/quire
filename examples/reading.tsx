// 样本页：读正文时用的几样（悬停卡片、三种标记、拆词、键帽、进度条）。句子与释义都是为样本写的。
import { useState } from 'react';
import { Button } from '../src/Button.tsx';
import {
  HoverCard,
  HoverCardBody,
  HoverCardFooter,
  HoverCardTrigger,
} from '../src/HoverCard.tsx';
import { Kbd } from '../src/Kbd.tsx';
import { Progress } from '../src/Progress.tsx';
import {
  type WordPart,
  WordParts,
} from '../src/WordParts.tsx';
import { Row, Section } from './kit.tsx';

interface Entry {
  readonly parts: readonly WordPart[];
  readonly sound: string;
  readonly kind: string;
  readonly mean: string;
  readonly use: readonly (readonly [
    string,
    string,
    string,
  ])[];
  readonly ja?: boolean;
}

const JA =
  "font-[family-name:'Noto_Sans_CJK_JP','Hiragino_Sans','Yu_Gothic',sans-serif]";

const ENTRIES: Readonly<Record<string, Entry>> = {
  transparent: {
    parts: [
      { text: 'trans', note: '穿过' },
      { text: 'par', note: '显现' },
      { text: 'ent', note: '……的' },
    ],
    sound: '/trænsˈpærənt/',
    kind: '形容词',
    mean: '透明的，看得穿的',
    use: [
      ['搭配', 'transparent glass', '透明玻璃'],
      ['同根', 'apparent', '明显的'],
      ['反义', 'opaque', '不透光的'],
    ],
  },
  suspended: {
    parts: [
      { text: 'sus', note: '在下面' },
      { text: 'pend', note: '悬挂' },
      { text: 'ed', note: '被……的' },
    ],
    sound: '/səˈspendɪd/',
    kind: '形容词',
    mean: '悬着的，悬浮的',
    use: [
      ['搭配', 'suspended in water', '悬浮在水里'],
      ['同根', 'pendulum', '钟摆'],
    ],
  },
  約束: {
    parts: [
      { text: '約', note: '约定' },
      { text: '束', note: '束，捆住' },
    ],
    sound: 'やくそく',
    kind: '名词，する动词',
    mean: '约定，承诺',
    use: [
      ['搭配', '約束を守る', '守约'],
      ['同字', '予約', '预约'],
    ],
    ja: true,
  },
};

const entry = (word: string): Entry =>
  ENTRIES[word] ?? {
    parts: [{ text: word }],
    sound: '',
    kind: '样本词',
    mean: `「${word}」的释义`,
    use: [],
  };

function Details({
  word,
  onClose,
}: {
  word: string;
  onClose: () => void;
}) {
  const e = entry(word);
  return (
    <>
      <HoverCardBody>
        <div className='flex flex-wrap items-start gap-x-5 gap-y-2'>
          <WordParts
            parts={e.parts}
            {...(e.ja ? { lang: 'ja', className: JA } : {})}
          />
          <p className='m-0 pt-2 text-sm leading-relaxed text-ink-3'>
            {e.sound && (
              <span
                className='block'
                lang={e.ja ? 'ja' : 'en'}
              >
                {e.sound}
              </span>
            )}
            {e.kind}
          </p>
        </div>
        <p className='m-0 mt-3 text-xl font-bold'>
          {e.mean}
        </p>
        {e.use.length > 0 && (
          <dl className='m-0 mt-4 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1.5 border-t border-line pt-4'>
            {e.use.map(([what, term, gloss]) => (
              <div key={what} className='contents'>
                <dt className='pt-0.5 text-sm text-ink-3'>
                  {what}
                </dt>
                <dd className='m-0'>
                  <b className={e.ja ? JA : undefined}>
                    {term}
                  </b>
                  <span className='ml-3 text-ink-2'>
                    {gloss}
                  </span>
                </dd>
              </div>
            ))}
          </dl>
        )}
      </HoverCardBody>
      <HoverCardFooter>
        <Button
          variant='primary'
          aria-keyshortcuts='S'
          onClick={onClose}
        >
          收进列表
          <Kbd>S</Kbd>
        </Button>
        <Button variant='ghost' aria-keyshortcuts='K'>
          我认识
          <Kbd>K</Kbd>
        </Button>
        <Button variant='ghost' aria-keyshortcuts='P'>
          读音
          <Kbd>P</Kbd>
        </Button>
      </HoverCardFooter>
    </>
  );
}

const W = ({ w, seen }: { w: string; seen?: boolean }) => (
  <HoverCardTrigger
    value={w}
    className={seen ? 'mark-highlight' : 'mark-underline'}
  >
    {w}
  </HoverCardTrigger>
);

export function Reading({
  box,
}: {
  box: HTMLElement | null;
}) {
  return (
    <Section
      title='悬停卡片 HoverCard · 正文里的标记'
      use='正文里一个词的详情：停一会儿打开，移进卡片不关；触屏点一下从底部升起，下拉关上。一片正文共用一张。标记三种：下划线、荧光笔、正在看的。'
    >
      <HoverCard
        label={(w) => `「${w}」的释义`}
        card={(w, close) => (
          <Details word={w} onClose={close} />
        )}
        container={box}
      >
        <article
          aria-label='样本正文'
          className='max-w-[640px] text-[19px] leading-[1.8]'
        >
          <p className='m-0 mb-5' lang='en'>
            Pond water looks <W w='transparent' /> in a
            glass, but hold it up to the window and you will
            see <W w='countless' /> green specks{' '}
            <W w='suspended' seen /> in it. Each speck is a{' '}
            <W w='colony' seen /> of cells, and by evening
            most of them have <W w='drifted' /> down to the{' '}
            <HoverCardTrigger
              value='sediment at the bottom'
              className='mark-underline'
            >
              sediment at the bottom of the jar, where the
              light hardly reaches
            </HoverCardTrigger>
            .
          </p>
          <p
            className={`m-0 text-[22px] leading-[2.2] ${JA}`}
            lang='ja'
          >
            友達との
            <HoverCardTrigger
              value='約束'
              className='mark-underline'
            >
              <ruby>
                約束
                <rt className='text-sm'>やくそく</rt>
              </ruby>
            </HoverCardTrigger>
            は、
            <W w='大切' seen />
            です。
          </p>
        </article>
      </HoverCard>
    </Section>
  );
}

export function Words() {
  const [done, setDone] = useState(3);
  return (
    <Section
      title='拆词 WordParts · 键帽 Kbd · 进度条 Progress'
      use='拆词把一个词按词根或单字排开，读屏念完整的词；键帽写在有快捷键的控件上，触屏不显示；进度条是有头有尾的事走到哪。'
    >
      <Row name='三段'>
        <WordParts
          parts={entry('transparent').parts}
          lang='en'
        />
      </Row>
      <Row name='放不下就折行'>
        <WordParts
          lang='en'
          className='max-w-[260px]'
          parts={[
            { text: 'counter', note: '反着' },
            { text: 're', note: '回' },
            { text: 'volu', note: '转' },
            { text: 'tion', note: '名词' },
            { text: 'ary', note: '……的' },
          ]}
        />
      </Row>
      <Row name='日文'>
        <WordParts
          parts={entry('約束').parts}
          lang='ja'
          className={`text-[42px] ${JA}`}
        />
      </Row>
      <Row name='键帽'>
        <Button variant='primary'>
          想起来了 <Kbd>2</Kbd>
        </Button>
        <Button>
          等会儿再来 <Kbd>1</Kbd>
        </Button>
        <span className='text-base text-ink-2'>
          一直显示：
          <Kbd
            aria-hidden={false}
            className='inline-flex align-middle'
          >
            Enter
          </Kbd>
        </span>
      </Row>
      <Row name='进度条'>
        <div className='w-full max-w-[480px]'>
          <div className='mb-2 flex justify-between text-sm text-ink-3'>
            <span>过一遍</span>
            <span className='tabular-nums'>
              {done} / 12
            </span>
          </div>
          <Progress
            label='过一遍'
            value={done}
            max={12}
            valueText={`第 ${done} 个，共 12 个`}
          />
          <Progress
            label='看到'
            value={64}
            className='mt-4 h-1.5 text-accent'
          />
          <Button
            size='sm'
            className='mt-4'
            onClick={() => setDone((done % 12) + 1)}
          >
            下一个
          </Button>
        </div>
      </Row>
    </Section>
  );
}
