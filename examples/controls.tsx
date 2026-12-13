// 组件库样本页：按钮、图标按钮、输入、数值、勾选、开关、分段、标签页、标签与胶囊。

import {
  Bookmark,
  Check,
  Ellipsis,
  MessageSquare,
  RefreshCw,
  Search,
  Settings,
  ShieldBan,
  X,
} from 'lucide-react';
import { useId, useState } from 'react';
import { Badge, Note, Pill } from '../src/Badge.tsx';
import { Button, IconButton } from '../src/Button.tsx';
import { Checkbox } from '../src/Checkbox.tsx';
import { Field, Input, Textarea } from '../src/Input.tsx';
import { NumberField } from '../src/NumberField.tsx';
import { Pressable } from '../src/Pressable.tsx';
import {
  RangeSlider,
  type RangeValue,
} from '../src/RangeSlider.tsx';
import { Segmented } from '../src/Segmented.tsx';
import { Switch } from '../src/Switch.tsx';
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from '../src/Tabs.tsx';
import {
  force,
  Row,
  Section,
  StateHead,
  StateRow,
} from './kit.tsx';

const VARIANTS = [
  ['primary', '保存设置'],
  ['secondary', '看结果'],
  ['ghost', '展开'],
  ['danger', '屏蔽'],
  ['link', '从头放'],
] as const;

export function Buttons() {
  return (
    <Section
      title='按钮 Button'
      use='primary 一屏至多一个；卡片与工具栏的操作多是 ghost；改不回来的用 danger。形状一律胶囊。'
      wide
    >
      <StateHead />
      {VARIANTS.map(([variant, label]) => (
        <StateRow
          key={variant}
          name={variant}
          render={(f, disabled) => (
            <Button
              variant={variant}
              disabled={disabled}
              {...force(f)}
            >
              {label}
            </Button>
          )}
        />
      ))}
      <StateRow
        name='开关式'
        render={(f, disabled) => (
          <Button
            variant='ghost'
            aria-pressed
            disabled={disabled}
            {...force(f)}
          >
            <Bookmark />
            已收藏
          </Button>
        )}
      />
      <Row name='加载中'>
        <Button variant='primary' loading>
          转文稿（3 条）
        </Button>
        <Button loading>看结果</Button>
        <Button variant='ghost' loading>
          <RefreshCw />
          拉新的
        </Button>
      </Row>
      <Row name='三档高'>
        <Button size='sm'>
          <MessageSquare />
          评论 128
        </Button>
        <Button>
          <MessageSquare />
          评论 128
        </Button>
        <Button size='lg'>
          <MessageSquare />
          评论 128
        </Button>
        <Button variant='primary' size='sm'>
          发送
        </Button>
        <Button variant='primary'>发送</Button>
        <Button variant='primary' size='lg'>
          发送
        </Button>
      </Row>
      <Row name='整块是按钮 Pressable'>
        <Pressable className='group flex w-[168px] flex-col gap-2 rounded-control'>
          <span className='block aspect-[5/7] w-full rounded-control bg-line' />
          <span className='text-base font-semibold text-ink group-hover:text-accent'>
            封面卡：点开详情
          </span>
        </Pressable>
      </Row>
    </Section>
  );
}

export function IconButtons() {
  return (
    <Section
      title='图标按钮 IconButton'
      use='只有图标：名字一定要给（读屏、悬停提示）。默认 40，sm 32、lg 44，触屏上都是 44。'
    >
      <StateHead />
      {(['ghost', 'secondary', 'primary'] as const).map(
        (variant) => (
          <StateRow
            key={variant}
            name={variant}
            render={(f, disabled) => (
              <IconButton
                label='设置'
                variant={variant}
                disabled={disabled}
                {...force(f)}
              >
                <Settings />
              </IconButton>
            )}
          />
        ),
      )}
      <Row name='三档 · 开着'>
        <IconButton label='更多操作' size='sm'>
          <Ellipsis />
        </IconButton>
        <IconButton label='更多操作'>
          <Ellipsis />
        </IconButton>
        <IconButton label='更多操作' size='lg'>
          <Ellipsis />
        </IconButton>
        <IconButton label='屏蔽菜单' aria-expanded>
          <ShieldBan />
        </IconButton>
        <IconButton label='收藏' aria-pressed>
          <Bookmark />
        </IconButton>
      </Row>
    </Section>
  );
}

export function Inputs() {
  const [q, setQ] = useState('');
  const [note, setNote] = useState(
    '这条回答的数据来自 2019 年的调查，后面的结论不成立。',
  );
  return (
    <Section
      title='输入 Input · Textarea · Field'
      use='方框、8px 圆角；名字在上，说明在下，不靠占位字说明。出错时说清错在哪、怎么改。'
    >
      <StateHead />
      <StateRow
        name='单行'
        render={(f, disabled) => (
          <Input
            aria-label='搜标题、作者、正文'
            placeholder='搜标题、作者、正文'
            disabled={disabled}
            {...force(f)}
          />
        )}
      />
      <Row name='带按钮'>
        <Input
          aria-label='找条目'
          placeholder='名称、别名'
          value={q}
          onChange={(e) => setQ(e.target.value)}
          className='max-w-[360px]'
          trail={
            <Button variant='primary' size='sm'>
              <Search />找
            </Button>
          }
        />
        <Input
          aria-label='小'
          size='sm'
          defaultValue='Rust 中文社区'
          className='max-w-[200px]'
        />
      </Row>
      <div className='grid grid-cols-2 gap-6 max-sm:grid-cols-1'>
        <Field
          label='RSS 地址'
          hint='公开的订阅源；后端每小时拉一次。'
        >
          {(p) => (
            <Input
              {...p}
              defaultValue='https://rustcc.cn/rss'
            />
          )}
        </Field>
        <Field
          label='每天至多'
          error='要写 1 到 500 之间的整数，现在是 0。'
        >
          {(p) => <Input {...p} defaultValue='0' />}
        </Field>
        <Field
          label='笔记'
          hint='只存在本机。'
          className='col-span-full'
        >
          {(p) => (
            <Textarea
              {...p}
              value={note}
              onChange={(e) => setNote(e.target.value)}
            />
          )}
        </Field>
      </div>
    </Section>
  );
}

export function Numbers() {
  const [size, setSize] = useState(18);
  const [measure, setMeasure] = useState(73);
  const [rate, setRate] = useState(1.25);
  return (
    <Section
      title='数值 NumberField'
      use='设置面板的一行：−、数与单位、+ 连成一个框，宽度固定，行与行右缘对齐。'
    >
      <div className='flex flex-col gap-4'>
        <NumberField
          label='正文字号'
          unit='px'
          range={{ min: 14, max: 28, step: 1 }}
          value={size}
          onChange={setSize}
          decrementLabel='正文字号减小'
          incrementLabel='正文字号增大'
        />
        <NumberField
          label='每行字数'
          unit='字'
          range={{ min: 40, max: 120, step: 1 }}
          value={measure}
          onChange={setMeasure}
          decrementLabel='每行字数减小'
          incrementLabel='每行字数增大'
          hint='书页里一行至多这么多字，居中。'
        />
        <NumberField
          label='默认倍速'
          range={{ min: 0.5, max: 3, step: 0.25 }}
          value={rate}
          onChange={setRate}
          decrementLabel='默认倍速减小'
          incrementLabel='默认倍速增大'
        />
        <NumberField
          label='到头的'
          unit='条'
          range={{ min: 1, max: 5, step: 1 }}
          value={5}
          onChange={() => undefined}
          decrementLabel='到头的减小'
          incrementLabel='到头的增大'
        />
      </div>
    </Section>
  );
}

function SwitchRow({
  label,
  checked,
  onChange,
}: {
  label: string;
  checked?: boolean;
  onChange?: (on: boolean) => void;
}) {
  const id = useId();
  return (
    <div className='flex min-h-control-lg items-center justify-between gap-4'>
      <label htmlFor={id} className='text-base text-ink'>
        {label}
      </label>
      <Switch
        id={id}
        {...(checked === undefined ? {} : { checked })}
        {...(onChange === undefined
          ? {}
          : { onCheckedChange: onChange })}
      />
    </div>
  );
}

export function Choices() {
  const [on, setOn] = useState(true);
  const [boxes, setBoxes] = useState({
    watching: true,
    done: false,
  });
  return (
    <Section
      title='勾选 Checkbox · 开关 Switch'
      use='立刻生效的用开关；一组里各自勾、等「保存」才算的用勾选框。整行可点，至少 44 高。'
    >
      <StateHead />
      <StateRow
        name='勾选框'
        render={(f, disabled) => (
          <Checkbox
            aria-label='选这一条'
            defaultChecked
            disabled={disabled}
            {...force(f)}
          />
        )}
      />
      <StateRow
        name='开关'
        render={(f, disabled) => (
          <Switch
            aria-label='自动连播'
            defaultChecked
            disabled={disabled}
            {...force(f)}
          />
        )}
      />
      <div className='grid grid-cols-2 gap-x-6 max-sm:grid-cols-1'>
        <div>
          <Checkbox
            label='不看在看的'
            checked={boxes.watching}
            onCheckedChange={(c) =>
              setBoxes({ ...boxes, watching: c === true })
            }
          />
          <Checkbox
            label='不看看过的'
            description='列表里也藏起来。'
            checked={boxes.done}
            onCheckedChange={(c) =>
              setBoxes({ ...boxes, done: c === true })
            }
          />
          <Checkbox
            label='部分勾选'
            checked='indeterminate'
          />
          <Checkbox label='停用的' disabled />
        </div>
        <div className='flex flex-col'>
          <SwitchRow
            label='视频在 客户端里播放'
            checked={on}
            onChange={setOn}
          />
          <SwitchRow label='外文默认展开译文' />
        </div>
      </div>
    </Section>
  );
}

export function Ranges() {
  const [span, setSpan] = useState<RangeValue>([4.2, 9.8]);
  return (
    <Section
      title='范围滑条 RangeSlider'
      use='在一段里挑起止（存下的一段里微调入点出点）；拖着时只改显示，松手才存。'
    >
      <div className='flex flex-col gap-1'>
        <RangeSlider
          value={span}
          min={0}
          max={14}
          step={0.1}
          minGap={0.3}
          onValueChange={setSpan}
          thumbLabels={['入点', '出点']}
        />
        <p className='m-0 text-sm text-ink-3 tabular-nums'>
          {span[0].toFixed(1)}–{span[1].toFixed(1)} 秒
        </p>
        <RangeSlider
          value={[2, 6]}
          min={0}
          max={14}
          onValueChange={() => {}}
          thumbLabels={['起', '止']}
          disabled
        />
      </div>
    </Section>
  );
}

const SEEN = [
  ['unseen', '未看'],
  ['seen', '看过的'],
  ['all', '全部'],
] as const;

export function Segments() {
  const [seen, setSeen] = useState<string>('unseen');
  const [range, setRange] = useState<string>('week');
  const [source, setSource] = useState<string>('age');
  return (
    <Section
      title='分段 Segmented'
      use='筛同一列表的几样里选一样（未看 / 看过的 / 全部、排序、时间）。换视图用标签页。'
    >
      <Row name='默认 40'>
        <Segmented
          legend='看过没有'
          options={SEEN}
          value={seen}
          onValueChange={setSeen}
        />
      </Row>
      <Row name='sm 32'>
        <Segmented
          legend='评论的看过没有'
          size='sm'
          options={SEEN}
          value={seen}
          onValueChange={setSeen}
        />
      </Row>
      <Row name='停用'>
        <Segmented
          legend='排序'
          options={[
            ['site', '站点给的先后'],
            ['new', '最新发布'],
          ]}
          value='site'
          onValueChange={() => undefined}
          disabled
        />
      </Row>
      <Row name='一行横滑'>
        <Segmented
          legend='换源'
          layout='scroll'
          options={[
            ['age', '源甲 · 120 集'],
            ['janime', '源乙 · 9 集'],
            ['road', '线路 1', { note: '上次放不了' }],
            [
              'xfdm',
              '源丙',
              { disabled: true, hint: '源站回 500' },
            ],
          ]}
          value={source}
          onValueChange={setSource}
        />
      </Row>
      <Row name='面板里'>
        <Segmented
          legend='时间范围'
          layout='wrap'
          options={[
            ['any', '不限时间'],
            ['day', '一天内'],
            ['week', '一周内'],
            ['month', '一个月内'],
            ['year', '一年内'],
          ]}
          value={range}
          onValueChange={setRange}
        />
      </Row>
    </Section>
  );
}

export function TabsDemo() {
  return (
    <Section
      title='标签页 Tabs'
      use='换页面或视图（视频页右栏）；选中的粗体与下划线，邻居不挪位。'
    >
      <Tabs defaultValue='comments'>
        <TabsList aria-label='视频页右栏'>
          <TabsTrigger value='comments' count={128}>
            评论
          </TabsTrigger>
          <TabsTrigger value='related'>推荐</TabsTrigger>
          <TabsTrigger value='episodes' count={12}>
            选集
          </TabsTrigger>
          <TabsTrigger value='detail' disabled>
            详情
          </TabsTrigger>
        </TabsList>
        <TabsContent
          value='comments'
          className='pt-3 text-base text-ink-2'
        >
          评论按热度排；没读过的在左沿有一道强调色。
        </TabsContent>
        <TabsContent
          value='related'
          className='pt-3 text-base text-ink-2'
        >
          同一作者与相似的视频。
        </TabsContent>
        <TabsContent
          value='episodes'
          className='pt-3 text-base text-ink-2'
        >
          第 1–12 集。
        </TabsContent>
      </Tabs>
    </Section>
  );
}

export function Marks() {
  const [picked, setPicked] = useState(['后端', 'Rust']);
  const toggle = (v: string) =>
    setPicked(
      picked.includes(v)
        ? picked.filter((x) => x !== v)
        : [...picked, v],
    );
  return (
    <Section
      title='标签 Badge · 胶囊 Pill · 说明 Note'
      use='Badge 只读；Pill 按下式（去得掉的值见「选中」）；Note 是一句只读的说明块。字一律 14px 起。'
    >
      <Row name='Badge'>
        <Badge>直播</Badge>
        <Badge tone='accent'>新的 3</Badge>
        <Badge tone='ok'>已连上</Badge>
        <Badge tone='warn'>已暂停</Badge>
        <Badge tone='bad'>掉登录</Badge>
        <Badge tone='count'>7</Badge>
        <Badge tone='count'>128</Badge>
      </Row>
      <Row name='Pill'>
        {['后端', 'Rust', 'Go', '远程'].map((v) => (
          <Pill
            key={v}
            pressed={picked.includes(v)}
            onPressedChange={() => toggle(v)}
          >
            {picked.includes(v) && (
              <Check className='size-4' />
            )}
            {v}
          </Pill>
        ))}
        <Pill pressed={false} disabled>
          停用
        </Pill>
        <Pill
          onRemove={() => undefined}
          removeLabel='去掉（存着）'
          disabled
        >
          存着的值
        </Pill>
      </Row>
      <Row name='Note'>
        <Note>
          原内容已删除；这里是 12 月 3 日入库时的那一份。
        </Note>
      </Row>
      <Row name='在按钮里'>
        <Button variant='ghost'>
          <X />
          收起评论
        </Button>
        <Button variant='ghost'>
          消息 <Badge tone='count'>3</Badge>
        </Button>
      </Row>
    </Section>
  );
}

/** 「选上了」的三种说法并排：一排里选一个、按下式的一枚、去得掉的一个值。 */
export function Selection() {
  const [seen, setSeen] = useState<string>('unseen');
  const [tags, setTags] = useState(['Rust']);
  const [people, setPeople] = useState([
    '罗翔说刑法',
    '影视飓风',
  ]);
  return (
    <Section
      title='选中 Selection'
      use='一排里选一个是槽里浮起的纸；按下式的一枚是强调色淡底加框；去得掉的值是边栏色底加 ×。强调色实底只给主按钮与计数。'
    >
      <Row name='一排选一个'>
        <Segmented
          legend='选中示例：看过没有'
          options={SEEN}
          value={seen}
          onValueChange={setSeen}
        />
      </Row>
      <Row name='按下式'>
        {['Rust', 'Go', '远程'].map((v) => (
          <Pill
            key={v}
            pressed={tags.includes(v)}
            onPressedChange={(p) =>
              setTags(
                p
                  ? [...tags, v]
                  : tags.filter((x) => x !== v),
              )
            }
          >
            {tags.includes(v) && (
              <Check className='size-4' />
            )}
            {v}
          </Pill>
        ))}
        <Button variant='ghost' aria-pressed>
          <Bookmark />
          已收藏
        </Button>
        <Button variant='ghost' aria-pressed={false}>
          <Bookmark />
          收藏
        </Button>
      </Row>
      <Row name='去得掉的值'>
        {people.map((p) => (
          <Pill
            key={p}
            onRemove={() =>
              setPeople(people.filter((x) => x !== p))
            }
            removeLabel={`去掉 ${p}`}
          >
            {p}
          </Pill>
        ))}
      </Row>
      <Row name='实底'>
        <Button variant='primary'>保存设置</Button>
        <Badge tone='count'>7</Badge>
      </Row>
    </Section>
  );
}
