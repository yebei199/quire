// 样本页：读正文时用的几样（悬停卡片、标记、荧光笔刷底、拆词、键帽、进度条）。句子与释义都是为样本写的。
import {
  type ComponentProps,
  Fragment,
  useRef,
  useState,
} from 'react';
import { Brushed } from '../src/Brushed.tsx';
import { Button } from '../src/Button.tsx';
import {
  HoverCard,
  HoverCardBody,
  HoverCardFooter,
  HoverCardTrigger,
} from '../src/HoverCard.tsx';
import { Kbd } from '../src/Kbd.tsx';
import { Progress } from '../src/Progress.tsx';
import { WordParts } from '../src/WordParts.tsx';
import { WordTree } from '../src/WordTree.tsx';
import type { WordPart } from '../src/wordPart.ts';
import { Row, Section } from './kit.tsx';

interface Entry {
  readonly parts: readonly WordPart[];
  readonly conclusion?: string;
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
  succumb: {
    parts: [
      { text: 'suc', note: '向下', role: 'prefix' },
      { text: 'cumb', note: '躺倒', role: 'root' },
    ],
    conclusion: '撑不住了',
    sound: '/səˈkʌm/',
    kind: 'v.',
    mean: '屈服，抵挡不住',
    use: [
      ['也是“躺”', 'incumbent', '现任的'],
      ['比较', 'yield', '让步，语气中性'],
    ],
  },
  suspended: {
    parts: [
      { text: 'sus', note: '在下面', role: 'prefix' },
      { text: 'pend', note: '悬挂', role: 'root' },
      { text: 'ed', note: '被……的', role: 'suffix' },
    ],
    conclusion: '吊在那里',
    sound: '/səˈspendɪd/',
    kind: 'adj.',
    mean: '悬着的，悬浮的',
    use: [
      ['搭配', 'suspended in water', '悬浮在水里'],
      ['也是“挂”', 'pendulum', '钟摆'],
    ],
  },
  約束: {
    parts: [
      { text: '約', note: '约定' },
      { text: '束', note: '捆住' },
    ],
    conclusion: '说定的事',
    sound: 'やくそく',
    kind: '名词',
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
        <WordParts
          parts={e.parts}
          conclusion={e.conclusion}
          noteLang='zh'
          aside={
            <>
              {e.sound} <i>{e.kind}</i>
            </>
          }
          lang={e.ja ? 'ja' : 'en'}
          className={e.ja ? `font-normal ${JA}` : undefined}
        />
        <p className='m-0 mt-5 font-serif text-[27px] leading-snug font-bold'>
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
          variant='ink'
          aria-keyshortcuts='S'
          onClick={onClose}
        >
          收进列表
          <Kbd look='plain'>S</Kbd>
        </Button>
        <Button variant='ghost' aria-keyshortcuts='K'>
          我认识
          <Kbd look='plain'>K</Kbd>
        </Button>
        <Button variant='ghost' aria-keyshortcuts='P'>
          读音
          <Kbd look='plain'>P</Kbd>
        </Button>
      </HoverCardFooter>
    </>
  );
}

/** 有东西可看的词：一道细线。 */
const LINK =
  'underline decoration-ribbon/75 decoration-2 underline-offset-[0.28em]';

const W = ({ w, seen }: { w: string; seen?: boolean }) => (
  <HoverCardTrigger
    value={w}
    className={seen ? 'mark-highlight' : LINK}
  >
    {w}
  </HoverCardTrigger>
);

/** 卡片留在纸里：右边那一栏不被盖住。纸有多高、多宽由测试改。 */
function Bounded({ box }: { box: HTMLElement | null }) {
  const paper = useRef<HTMLDivElement>(null);
  return (
    <div className='mt-6 flex gap-4'>
      <HoverCard
        label={(w) => `「${w}」的释义`}
        card={(w, close) => (
          <Details word={w} onClose={close} />
        )}
        container={box}
        boundary={paper}
      >
        <div
          ref={paper}
          role='note'
          aria-label='卡片的边界'
          className='flex h-[420px] w-[500px] max-w-full flex-none flex-col justify-between rounded-control border border-dashed border-line p-3 text-[19px]'
        >
          <span className='flex justify-between'>
            <W w='first' />
            <W w='second' />
          </span>
          <span className='flex justify-between'>
            <W w='third' />
            <W w='fourth' />
          </span>
        </div>
      </HoverCard>
      <p className='m-0 min-w-0 text-sm text-ink-3 max-sm:hidden'>
        旁边的一栏：虚线框是边界，卡片不盖到这里。
      </p>
    </div>
  );
}

export function Reading({
  box,
}: {
  box: HTMLElement | null;
}) {
  return (
    <Section
      title='悬停卡片 HoverCard · 正文里的标记'
      use='正文里一个词的详情：停一会儿打开，移进卡片不关；触屏点一下从底部升起，下拉关上。一片正文共用一张。标记两种：荧光笔、正在看的；下划线用 Tailwind 的。'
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
            Most algae <W w='succumb' /> in the dark, but
            hold a jar of pond water up to the window and
            you will see <W w='countless' /> green specks{' '}
            <W w='suspended' seen /> in it. Each speck is a{' '}
            <W w='colony' seen /> of cells, and by evening
            most of them have <W w='drifted' /> down to the{' '}
            <HoverCardTrigger
              value='sediment at the bottom'
              className={LINK}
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
            <HoverCardTrigger value='約束' className={LINK}>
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
      <Bounded box={box} />
    </Section>
  );
}

const SENTENCES = [
  'A jar of pond water looks empty until the light falls through it.',
  'Then you notice the green specks, hundreds of them, each one a colony that has been drifting there all along.',
  'Wait.',
  'By evening most of them have sunk to the bottom, where the light hardly reaches, and in the morning they rise again.',
];

/** 逐句读：正在读的那一句刷底，一按换一句。 */
export function Brushes({
  box,
}: {
  box: HTMLElement | null;
}) {
  const [at, setAt] = useState(1);
  return (
    <Section
      title='荧光笔刷底 Brushed'
      use='正在读的那一句：一行一笔，垫在字底下，不碰前后的句子。颜色用 --brush 换。'
    >
      <HoverCard
        label={(w) => `「${w}」的释义`}
        card={(w, close) => (
          <Details word={w} onClose={close} />
        )}
        container={box}
      >
        <p
          data-brush-text
          lang='en'
          className='m-0 max-w-[720px] font-display text-[32px] leading-[52px] text-ink-3 max-sm:text-[24px] max-sm:leading-[40px]'
        >
          {SENTENCES.map((s, i) => {
            const [head, tail] = s.split('colony');
            const words =
              tail === undefined ? (
                s
              ) : (
                <>
                  {head}
                  <HoverCardTrigger
                    value='colony'
                    className='font-semibold text-bad'
                  >
                    colony
                  </HoverCardTrigger>
                  {tail}
                </>
              );
            return (
              <Fragment key={s}>
                {i === at ? (
                  <Brushed className='text-ink'>
                    {words}
                  </Brushed>
                ) : (
                  words
                )}{' '}
              </Fragment>
            );
          })}
        </p>
      </HoverCard>
      <div>
        <Button
          onClick={() => setAt((at + 1) % SENTENCES.length)}
        >
          下一句
        </Button>
      </div>
      <p
        data-brush-text
        lang='ja'
        className={`m-0 max-w-[560px] text-[24px] leading-[2] text-ink-3 ${JA}`}
      >
        朝は静かです。
        <Brushed className='text-ink [--brush:color-mix(in_oklab,var(--color-ok)_24%,var(--color-paper))]'>
          池の水を
          <ruby>
            瓶<rt className='text-sm'>びん</rt>
          </ruby>
          に入れて、窓の光にかざすと、小さな緑の粒が見えます。
        </Brushed>
        夜になると底に沈みます。
      </p>
      <p
        data-brush-text
        className='m-0 max-w-[420px] text-base leading-[1.3] text-ink-2'
      >
        行距很紧的正文里，笔跟着变细：
        <Brushed>
          这一句跨了好几行，上下行的字都不该被它盖住，哪怕行与行几乎挨着。
        </Brushed>
        后面还有一句。
      </p>
    </Section>
  );
}

/** 拆词的几种边角：一段、没拆、段短注长、注很长、词很长、日文。 */
const CASES: readonly (readonly [
  string,
  ComponentProps<typeof WordParts>,
])[] = [
  [
    '两段与结论',
    {
      parts: entry('succumb').parts,
      conclusion: '撑不住了',
      aside: '/səˈkʌm/',
    },
  ],
  [
    '只有一段',
    { parts: [{ text: 'duo', note: '两个，一对' }] },
  ],
  ['没有分段', { parts: [{ text: 'glimpse' }] }],
  [
    '段短注长',
    {
      parts: [
        {
          text: 'ab',
          note: '朝着，表示加强',
          role: 'prefix',
        },
        { text: 'at', note: '打，打倒', role: 'root' },
        { text: 'e', note: '做这个动作', role: 'suffix' },
      ],
      conclusion: '慢慢减弱',
    },
  ],
  [
    '注上下错开',
    {
      parts: [
        { text: 'photo', note: '光，光线', role: 'root' },
        {
          text: 'syn',
          note: '一起，放到一块儿',
          role: 'prefix',
        },
        { text: 'thesis', note: '放，安置', role: 'root' },
      ],
      conclusion: '用光合成',
    },
  ],
  [
    '注很长',
    {
      parts: [
        {
          text: 'ob',
          note: '朝着、迎面挡在前面的意思',
          role: 'prefix',
        },
        {
          text: 'struct',
          role: 'root',
          note: '堆起来、搭起来，后来指建造一样东西',
        },
      ],
      conclusion: '在路上堆东西，把路堵住了',
    },
  ],
  [
    '词很长',
    {
      parts: [
        { text: 'counter', note: '反着', role: 'prefix' },
        { text: 're', note: '回', role: 'prefix' },
        { text: 'volu', note: '转', role: 'root' },
        { text: 'tion', note: '名词', role: 'suffix' },
        { text: 'ary', note: '……的', role: 'suffix' },
      ],
      aside: '/ˌkaʊntəˌrevəˈluːʃənəri/',
    },
  ],
  [
    '日文两个字',
    {
      parts: entry('約束').parts,
      conclusion: '说定的事',
      aside: 'やくそく',
      lang: 'ja',
      className: `font-normal ${JA}`,
    },
  ],
];

const TREES: readonly (readonly [
  string,
  ComponentProps<typeof WordTree>,
])[] = [
  [
    '三支',
    {
      root: { text: 'cumb', note: '躺，倒' },
      aside: '/səˈkʌm/',
      branches: [
        {
          parts: [
            { text: 'in', note: '在上面', role: 'prefix' },
            { text: 'cumb', role: 'root' },
            { text: 'ent', note: '……的', role: 'suffix' },
          ],
          gloss: '坐在位子上的 → 现任的',
        },
        {
          parts: entry('succumb').parts,
          gloss: '倒下去 → 屈服',
          current: true,
        },
        {
          parts: [
            { text: 'in', note: '在上面', role: 'prefix' },
            {
              text: 'cub',
              note: '躺（少了 m）',
              role: 'root',
            },
            { text: 'ate', note: '动词', role: 'suffix' },
          ],
          gloss: '趴在蛋上 → 孵化',
        },
      ],
    },
  ],
  [
    '两支，一支没有前缀',
    {
      root: { text: 'pend', note: '悬挂' },
      branches: [
        {
          parts: [
            { text: 'sus', note: '在下面', role: 'prefix' },
            { text: 'pend', role: 'root' },
          ],
          gloss: '吊着 → 暂停',
          current: true,
        },
        {
          parts: [
            { text: 'pend', role: 'root' },
            {
              text: 'ulum',
              note: '小东西',
              role: 'suffix',
            },
          ],
          gloss: '挂着摆的小东西 → 钟摆',
        },
      ],
    },
  ],
  [
    '四支，字长',
    {
      root: { text: 'struct', note: '堆，建造' },
      branches: [
        {
          parts: [
            { text: 'con', note: '一起', role: 'prefix' },
            { text: 'struct', role: 'root' },
            { text: 'ion', note: '名词', role: 'suffix' },
          ],
          gloss:
            '堆到一起 → 建造，也指建成的东西与句子的构造',
        },
        {
          parts: [
            {
              text: 'ob',
              note: '迎面挡着',
              role: 'prefix',
            },
            { text: 'struct', role: 'root' },
          ],
          gloss: '在路上堆东西 → 堵住',
          current: true,
        },
        {
          parts: [
            {
              text: 'infra',
              note: '在下面',
              role: 'prefix',
            },
            { text: 'struct', role: 'root' },
            {
              text: 'ure',
              note: '名词，做成的东西',
              role: 'suffix',
            },
          ],
          gloss: '底下的建筑 → 基础设施',
        },
        {
          parts: [
            { text: 'de', note: '往下', role: 'prefix' },
            { text: 'struct', role: 'root' },
            { text: 'ive', role: 'suffix' },
          ],
          gloss: '把堆好的拆下来 → 破坏性的',
        },
      ],
    },
  ],
  [
    '当前词有后缀',
    {
      root: { text: 'struct', note: '堆，建造' },
      aside: '/rɪˈkɒnstrʌktɪv/',
      branches: [
        {
          parts: [
            { text: 'in', note: '往里', role: 'prefix' },
            { text: 'struct', role: 'root' },
          ],
          gloss: '往里搭 → 教，指示',
        },
        {
          parts: [
            { text: 're', note: '再', role: 'prefix' },
            { text: 'con', note: '一起', role: 'prefix' },
            { text: 'struct', role: 'root' },
            { text: 'ive', note: '……的', role: 'suffix' },
          ],
          gloss: '重新堆起来的 → 重建的',
          current: true,
        },
      ],
    },
  ],
  [
    '日文',
    {
      root: { text: '束', note: '捆住' },
      lang: 'ja',
      className: `[&_[data-end]]:font-normal ${JA}`,
      branches: [
        {
          parts: [
            { text: '約', note: '约定' },
            { text: '束', role: 'root' },
          ],
          gloss: '说定的事 → 约定',
          current: true,
        },
        {
          parts: [
            { text: '結', note: '系上' },
            { text: '束', role: 'root' },
          ],
          gloss: '捆到一起 → 团结',
        },
      ],
    },
  ],
];

export function Trees() {
  return (
    <Section
      title='词根树 WordTree'
      use='几个词共有的一部分，分出 2–4 支；正在看的那个枝条粗、字大。窄的地方竖着长。'
    >
      {TREES.map(([name, props]) => (
        <div key={name} className='max-w-[412px]'>
          <p className='m-0 mb-3 text-sm text-ink-3'>
            {name}
          </p>
          <WordTree noteLang='zh' lang='en' {...props} />
        </div>
      ))}
    </Section>
  );
}

export function Words() {
  const [done, setDone] = useState(3);
  return (
    <Section
      title='拆词 WordParts · 键帽 Kbd · 进度条 Progress'
      use='拆词在词下面画出各段、写上意思；键帽写在有快捷键的控件上，触屏不显示；进度条是有头有尾的事走到哪。'
    >
      {CASES.map(([name, props]) => (
        <Row key={name} name={name}>
          <WordParts noteLang='zh' lang='en' {...props} />
        </Row>
      ))}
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
