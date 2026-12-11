// 组件库样本页：弹出的东西（菜单、右键菜单、浮层、下拉、组合框、提示、浮窗、面板、轻提示）与几样静态的件（头像、纸片、
// 占位、转圈、分隔线、自己滚的一块）。?open=<名字> 让那一样开着（截图、量开着时的无障碍），弹出层挂在这一栏里（container），
// 跟着这一栏的深浅。

import {
  Bookmark,
  ChevronDown,
  Copy,
  Ellipsis,
  ExternalLink,
  Languages,
  ListFilter,
  NotebookPen,
  Search,
  ShieldBan,
  UserPlus,
} from 'lucide-react';
import { useState } from 'react';
import { Avatar, AvatarStack } from '../src/Avatar.tsx';
import { Note, Pill } from '../src/Badge.tsx';
import { Button, IconButton } from '../src/Button.tsx';
import {
  Card,
  CardHeader,
  CardTitle,
} from '../src/Card.tsx';
import { Combobox } from '../src/Combobox.tsx';
import {
  ContextMenu,
  ContextMenuCheckboxItem,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuLabel,
  ContextMenuSeparator,
  ContextMenuTrigger,
} from '../src/ContextMenu.tsx';
import {
  Dialog,
  DialogBody,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTrigger,
} from '../src/Dialog.tsx';
import {
  AnchoredMenu,
  Menu,
  MenuCheckboxItem,
  MenuContent,
  MenuGroup,
  MenuItem,
  MenuLabel,
  MenuRadioGroup,
  MenuRadioItem,
  MenuSeparator,
  MenuSub,
  MenuSubContent,
  MenuSubTrigger,
  MenuTrigger,
  useAnchoredMenu,
} from '../src/Menu.tsx';
import {
  Popover,
  PopoverAnchor,
  PopoverClose,
  PopoverContent,
  PopoverTrigger,
} from '../src/Popover.tsx';
import { ScrollArea } from '../src/ScrollArea.tsx';
import { Segmented } from '../src/Segmented.tsx';
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
} from '../src/Select.tsx';
import { Separator } from '../src/Separator.tsx';
import {
  Skeleton,
  SkeletonLine,
} from '../src/Skeleton.tsx';
import { Spinner } from '../src/Spinner.tsx';
import { Tooltip } from '../src/Tooltip.tsx';
import { toast } from '../src/toasts.ts';
import { Row, Section } from './kit.tsx';

/** 开着哪一样（?open=）。 */
export const OPEN =
  new URLSearchParams(location.search).get('open') ?? '';

type Box = { box: HTMLElement | null };

export function Menus({ box }: Box) {
  const [sort, setSort] = useState('site');
  const [show, setShow] = useState(true);
  return (
    <Section
      title='菜单 Menu · 右键菜单 ContextMenu'
      use='一列命令。项前 16px 图标位对齐；勾选、单选的项打勾；改不回来的项是警示色。Esc、点外面关上，焦点回按钮。'
    >
      <Row name='按钮菜单'>
        <Menu
          modal={false}
          {...(OPEN === 'menu' ? { open: true } : {})}
        >
          <MenuTrigger asChild>
            <Button variant='ghost'>
              <Copy />
              复制
              <ChevronDown />
            </Button>
          </MenuTrigger>
          <MenuContent container={box}>
            <MenuLabel>这条回答</MenuLabel>
            <MenuGroup>
              <MenuItem trail='C'>
                <Copy />
                复制当前语言
              </MenuItem>
              <MenuItem>
                <Languages />
                复制原文
              </MenuItem>
              <MenuItem inset>复制链接</MenuItem>
              <MenuItem disabled>
                <NotebookPen />
                复制笔记（还没有）
              </MenuItem>
            </MenuGroup>
            <MenuSeparator />
            <MenuCheckboxItem
              checked={show}
              onCheckedChange={setShow}
            >
              带上原帖链接
            </MenuCheckboxItem>
            <MenuSub>
              <MenuSubTrigger>
                <ListFilter />
                排序
              </MenuSubTrigger>
              <MenuSubContent>
                <MenuRadioGroup
                  value={sort}
                  onValueChange={setSort}
                >
                  <MenuRadioItem value='site'>
                    站点给的先后
                  </MenuRadioItem>
                  <MenuRadioItem value='new'>
                    最新发布
                  </MenuRadioItem>
                  <MenuRadioItem value='likes'>
                    按赞
                  </MenuRadioItem>
                </MenuRadioGroup>
              </MenuSubContent>
            </MenuSub>
            <MenuSeparator />
            <MenuItem danger>
              <ShieldBan />
              屏蔽这个作者
            </MenuItem>
          </MenuContent>
        </Menu>
      </Row>
      <Row name='一列共用的菜单'>
        <SharedMenu box={box} />
      </Row>
      <Row name='右键菜单'>
        <ContextMenu modal={false}>
          <ContextMenuTrigger asChild>
            <div className='flex h-24 w-full max-w-[360px] items-center justify-center rounded-control border border-dashed border-line text-sm text-ink-3'>
              在这里右键（触屏长按）
            </div>
          </ContextMenuTrigger>
          <ContextMenuContent container={box}>
            <ContextMenuLabel>这条消息</ContextMenuLabel>
            <ContextMenuItem>
              <Bookmark />
              收藏
            </ContextMenuItem>
            <ContextMenuItem>
              <ExternalLink />
              去站点
            </ContextMenuItem>
            <ContextMenuCheckboxItem checked>
              收这个会话
            </ContextMenuCheckboxItem>
            <ContextMenuSeparator />
            <ContextMenuItem danger>
              <ShieldBan />
              屏蔽
            </ContextMenuItem>
          </ContextMenuContent>
        </ContextMenu>
      </Row>
    </Section>
  );
}

const CHATS = ['合成会话一', '合成会话二', '合成会话三'];

/** 一列三行只挂一个菜单：点哪一行的 ⋯ 就贴到哪一行，内容按那一行算。 */
function SharedMenu({ box }: Box) {
  const menu = useAnchoredMenu<string>();
  const [on, setOn] = useState<Record<string, boolean>>({});
  const key = menu.at?.key;
  return (
    <ul className='m-0 w-full max-w-[360px] list-none p-0'>
      {CHATS.map((chat) => (
        <li
          key={chat}
          className='flex items-center justify-between py-1'
        >
          {chat}
          <IconButton
            label={`「${chat}」的菜单`}
            aria-haspopup='menu'
            aria-expanded={key === chat}
            onPointerDown={menu.press}
            onClick={(e) =>
              menu.toggle(e.currentTarget, chat)
            }
          >
            <Ellipsis />
          </IconButton>
        </li>
      ))}
      <AnchoredMenu menu={menu} modal={false}>
        <MenuContent
          container={box}
          align='end'
          aria-label={key}
          aria-labelledby={undefined}
        >
          <MenuCheckboxItem
            checked={key !== undefined && on[key] === true}
            onCheckedChange={(v) => {
              if (key) setOn({ ...on, [key]: v });
            }}
          >
            收这个会话的新消息
          </MenuCheckboxItem>
          <MenuItem>
            <ExternalLink />
            在站点里打开
          </MenuItem>
        </MenuContent>
      </AnchoredMenu>
    </ul>
  );
}

const PEOPLE = [
  '乙',
  '半佛仙人',
  '甲',
  '影视飓风',
  '老师好我叫何同学',
  '罗翔说刑法',
];

export function Pickers({ box }: Box) {
  const [deck, setDeck] = useState('english');
  const [q, setQ] = useState('');
  const [chosen, setChosen] = useState(['乙']);
  const listed = PEOPLE.filter(
    (p) => p.includes(q) && !chosen.includes(p),
  );
  const [one, setOne] = useState('');
  const [picked, setPicked] = useState<string | null>(null);
  const [many, setMany] = useState('');
  const [ticked, setTicked] = useState(['甲']);
  return (
    <Section
      title='下拉 Select · 组合框 Combobox'
      use='下拉取代原生 select，框与高同输入框；组合框是打字筛、方向键挑、回车选（找人、找条目），焦点留在输入框。'
    >
      <Row name='下拉'>
        <Select
          value={deck}
          onValueChange={setDeck}
          {...(OPEN === 'select' ? { open: true } : {})}
        >
          <SelectTrigger
            aria-label='牌组'
            className='w-[220px]'
          >
            <SelectValue />
          </SelectTrigger>
          <SelectContent container={box}>
            <SelectGroup>
              <SelectLabel>牌组</SelectLabel>
              <SelectItem value='english'>
                英语 · 阅读
              </SelectItem>
              <SelectItem value='japanese'>
                日语 · 台词
              </SelectItem>
              <SelectItem value='rust'>Rust</SelectItem>
            </SelectGroup>
            <SelectSeparator />
            <SelectItem value='archived' disabled>
              已归档（3）
            </SelectItem>
          </SelectContent>
        </Select>
        <Select>
          <SelectTrigger aria-label='排序' size='sm'>
            <SelectValue placeholder='排序' />
          </SelectTrigger>
          <SelectContent container={box}>
            <SelectItem value='due'>到期的先</SelectItem>
            <SelectItem value='added'>新加的先</SelectItem>
          </SelectContent>
        </Select>
        <Select disabled>
          <SelectTrigger aria-label='停用的下拉'>
            <SelectValue placeholder='停用' />
          </SelectTrigger>
          <SelectContent container={box}>
            <SelectItem value='x'>x</SelectItem>
          </SelectContent>
        </Select>
      </Row>
      <Row name='组合框'>
        <div className='w-full max-w-[420px]'>
          <Combobox
            label='只看这些人'
            query={q}
            onQueryChange={setQ}
            items={listed}
            itemKey={(p) => p}
            renderItem={(p) => (
              <>
                <Avatar name={p} size={24} />
                {p}
              </>
            )}
            onPick={(p) => {
              setChosen([...chosen, p]);
              setQ('');
            }}
            onPop={() => setChosen(chosen.slice(0, -1))}
            chips={chosen.map((p) => (
              <Pill
                key={p}
                onRemove={() =>
                  setChosen(chosen.filter((x) => x !== p))
                }
                removeLabel={`去掉 ${p}`}
                className='h-control-sm pointer-coarse:h-control-sm'
              >
                {p}
              </Pill>
            ))}
            placeholder='搜关注的人'
            empty='没有叫这个的'
            container={box}
          />
        </div>
      </Row>
      <Row name='只选一个'>
        <div className='flex w-full max-w-[420px] flex-col gap-2'>
          <Combobox
            label='把谁加进来'
            query={one}
            onQueryChange={setOne}
            items={PEOPLE.filter((p) => p.includes(one))}
            itemKey={(p) => p}
            renderItem={(p) => (
              <>
                <Avatar name={p} size={24} />
                {p}
              </>
            )}
            onPick={(p) => {
              setPicked(p);
              setOne(p);
            }}
            closeOnPick
            placeholder='找一个人'
            empty='没有叫这个的'
            container={box}
          />
          {picked && (
            <Note role='status'>
              选了 {picked}，列表收起。
            </Note>
          )}
        </div>
      </Row>
      <Row name='勾选式多选'>
        <div className='flex w-full max-w-[420px] flex-col gap-2'>
          <Combobox
            label='找制作人员'
            query={many}
            onQueryChange={setMany}
            items={PEOPLE.filter((p) => p.includes(many))}
            itemKey={(p) => p}
            renderItem={(p) => p}
            selected={(p) => ticked.includes(p)}
            onPick={(p) =>
              setTicked(
                ticked.includes(p)
                  ? ticked.filter((x) => x !== p)
                  : [...ticked, p],
              )
            }
            icon={<Search aria-hidden />}
            placeholder='输入名字'
            empty='没有叫这个的'
            container={box}
          />
          <Combobox
            label='选够了的找人'
            query=''
            onQueryChange={() => undefined}
            items={[]}
            itemKey={(p: string) => p}
            renderItem={(p) => p}
            onPick={() => undefined}
            icon={<Search aria-hidden />}
            disabled
            placeholder='已选够了，先去掉一个'
          />
        </div>
      </Row>
    </Section>
  );
}

export function Floats({ box }: Box) {
  const [seen, setSeen] = useState<string>('unseen');
  return (
    <Section
      title='浮层 Popover · 提示 Tooltip'
      use='浮层是贴着按钮的一块自由内容（筛选、说明）；提示只放补充（名字、快捷键），触屏上没有悬停。'
    >
      <Row name='浮层'>
        <Popover
          modal={false}
          {...(OPEN === 'popover' ? { open: true } : {})}
        >
          <PopoverTrigger asChild>
            <Button variant='secondary'>
              <ListFilter />
              筛选
            </Button>
          </PopoverTrigger>
          <PopoverContent container={box}>
            <div className='flex flex-col gap-4'>
              <Segmented
                legend='看过没有'
                layout='wrap'
                options={[
                  ['unseen', '未看'],
                  ['seen', '看过的'],
                  ['all', '全部'],
                ]}
                value={seen}
                onValueChange={setSeen}
              />
              <div className='flex justify-end gap-2'>
                <PopoverClose asChild>
                  <Button variant='ghost'>收起</Button>
                </PopoverClose>
                <PopoverClose asChild>
                  <Button variant='primary'>看结果</Button>
                </PopoverClose>
              </div>
            </div>
          </PopoverContent>
        </Popover>
        <Popover>
          <PopoverAnchor asChild>
            <span className='text-sm text-ink-3'>
              锚在这句话上的浮层
            </span>
          </PopoverAnchor>
          <PopoverTrigger asChild>
            <Button variant='link'>是什么</Button>
          </PopoverTrigger>
          <PopoverContent container={box}>
            已筛掉的条目照样入库，记录页里看得到。
          </PopoverContent>
        </Popover>
      </Row>
      <Row name='提示'>
        <Tooltip
          content='回到顶部（Home）'
          container={box}
          {...(OPEN === 'tooltip' ? { open: true } : {})}
        >
          <IconButton label='回到顶部'>
            <ChevronDown className='rotate-180' />
          </IconButton>
        </Tooltip>
        <Tooltip content='关注作者' container={box}>
          <Button variant='ghost'>
            <UserPlus />
            关注
          </Button>
        </Tooltip>
      </Row>
    </Section>
  );
}

export function Dialogs({ box }: Box) {
  return (
    <Section
      title='浮窗 Dialog · 面板 Sheet · 轻提示 Toast'
      use='浮窗盖住页面、焦点锁在里面（宽屏正中、手机满屏）；面板贴底（手机的筛选、换页面）；轻提示是一句回执，几秒后自己收起。'
    >
      <Row name='打开'>
        <Dialog
          {...(OPEN === 'dialog' ? { open: true } : {})}
        >
          <DialogTrigger asChild>
            <Button>屏蔽…</Button>
          </DialogTrigger>
          <DialogContent container={box} size='sm'>
            <DialogHeader
              title='屏蔽这个作者？'
              description='以后他的回答、文章、评论都折起来，记录页里照样留着。'
              closeLabel='关闭'
            />
            <DialogBody>
              <p className='m-0 text-base leading-relaxed text-ink-2'>
                乙 · 某站 · 最近 30 天露出 41 条，你读完 6
                条、屏蔽过他 0 次。
              </p>
            </DialogBody>
            <DialogFooter>
              <Button variant='ghost'>取消</Button>
              <Button variant='danger'>
                <ShieldBan />
                屏蔽
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
        <Dialog
          {...(OPEN === 'sheet' ? { open: true } : {})}
        >
          <DialogTrigger asChild>
            <Button>
              <ListFilter />
              筛选面板
            </Button>
          </DialogTrigger>
          <DialogContent container={box} place='sheet'>
            <DialogHeader title='筛选' closeLabel='关闭' />
            <DialogBody className='flex flex-col gap-5'>
              <Segmented
                legend='看过没有'
                layout='wrap'
                options={[
                  ['unseen', '未看'],
                  ['seen', '看过的'],
                  ['all', '全部'],
                ]}
                value='unseen'
                onValueChange={() => undefined}
              />
              <Segmented
                legend='时间范围'
                layout='wrap'
                options={[
                  ['any', '不限时间'],
                  ['day', '一天内'],
                  ['week', '一周内'],
                ]}
                value='any'
                onValueChange={() => undefined}
              />
            </DialogBody>
            <DialogFooter>
              <Button variant='primary' className='w-full'>
                看结果
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
        <Button
          onClick={() =>
            toast({ title: '已复制', tone: 'ok' })
          }
        >
          轻提示：好
        </Button>
        <Button
          onClick={() =>
            toast({
              title: '没存上',
              description:
                '后端连不上（503），草稿留在框里。',
              tone: 'bad',
              action: {
                label: '再存一次',
                run: () => undefined,
              },
            })
          }
        >
          轻提示：出错
        </Button>
      </Row>
    </Section>
  );
}

const CAST = [
  { name: '高松灯' },
  { name: '千早爱音' },
  { name: '要乐奈' },
  { name: '长崎爽世' },
  { name: '椎名立希' },
  { name: '丰川祥子' },
];

const SESSIONS = Array.from(
  { length: 14 },
  (_, i) => `合成会话 ${i + 1}`,
);

export function Statics() {
  return (
    <Section
      title='头像 · 纸片 · 占位 · 转圈 · 分隔线 · 滚动区'
      use='头像取不到图写首字；纸片三种（桌面上的纸、纸里的一块、浮着的一张）；占位按内容的样子画。'
      wide
    >
      <Row name='头像'>
        <Avatar name='乙' size={20} />
        <Avatar name='乙' size={32} />
        <Avatar name='Rust 中文社区' size={44} />
        <Avatar name='@quire' size={56} />
        <AvatarStack
          people={CAST}
          moreLabel={(n) => `还有 ${n} 人`}
        />
      </Row>
      <div className='grid grid-cols-3 gap-4 max-lg:grid-cols-1'>
        <Card tone='inset'>
          <CardHeader>
            <CardTitle>纸里的一块 inset</CardTitle>
            <IconButton label='更多操作' size='sm'>
              <ShieldBan />
            </IconButton>
          </CardHeader>
          <p className='m-0 text-base text-ink-2'>
            设置的一组、引用的原帖。
          </p>
        </Card>
        <Card tone='float'>
          <CardTitle>浮着的一张 float</CardTitle>
          <p className='m-0 mt-2 text-base text-ink-2'>
            浮着的操作、贴底的条。
          </p>
        </Card>
        <div className='rounded-sheet bg-desk p-3'>
          <Card>
            <CardTitle>桌面上的纸 sheet</CardTitle>
            <p className='m-0 mt-2 text-base text-ink-2'>
              条目、页头、筛选栏。手机上贴边不圆。
            </p>
          </Card>
        </div>
      </div>
      <Row name='占位'>
        <div
          role='status'
          aria-busy
          aria-label='加载中'
          className='flex w-full max-w-[560px] gap-3'
        >
          <Skeleton className='size-11 flex-none rounded-full' />
          <div className='flex-1 text-base leading-relaxed'>
            <SkeletonLine chars={12} />
            <br />
            <SkeletonLine chars={30} />
            <br />
            <SkeletonLine chars={22} />
          </div>
        </div>
      </Row>
      <Row name='转圈'>
        <Spinner label='加载中' className='text-ink-3' />
        <span className='flex items-center gap-2 text-base text-ink-2'>
          <Spinner />
          正在拉第 2 页
        </span>
      </Row>
      <Row name='分隔线'>
        <div className='flex h-6 items-center gap-3 text-sm text-ink-2'>
          赞 1.2 万
          <Separator orientation='vertical' />
          评论 128
          <Separator orientation='vertical' />
          收藏 3,401
        </div>
      </Row>
      <Row name='滚动区'>
        <ScrollArea
          label='会话列表'
          className='h-40 w-full max-w-[360px] rounded-control border border-line'
        >
          <ul className='m-0 list-none p-0'>
            {SESSIONS.map((s) => (
              <li
                key={s}
                className='flex h-10 items-center border-b border-line px-3 text-base text-ink-2'
              >
                {s}
              </li>
            ))}
          </ul>
        </ScrollArea>
      </Row>
    </Section>
  );
}
