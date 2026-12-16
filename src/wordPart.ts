// 词的一段，和它该用什么颜色：WordParts 与 WordTree 共用，同一段在两处同一个颜色。
// 颜色跟着角色走：前缀琥珀、词根紫、后缀青，不管它是第几段。一个词里谁都没标角色（日文的两个汉字）才按先后轮换；
// 有的标了有的没标，没标的是连接用的字母（speed-o-meter 的 o），用墨色。
// 拆开的不是词素（一个词拆成一个个音）时颜色没有角色可跟：各段都标 plain，同一种安静的墨色；要人留意的那段标 marked。

export type PartRole =
  'prefix' | 'root' | 'suffix' | 'plain' | 'marked';

export interface WordPart {
  /** 词里实际的拼写：词根变了形就写变了的（incubate 里的 cub）。各段接起来就是整个词。 */
  readonly text: string;
  /** 这一段的小注（意思、词性）。 */
  readonly note?: string | undefined;
  readonly role?: PartRole | undefined;
}

const ROLE: Readonly<Record<PartRole, string>> = {
  prefix: 'text-part-3',
  root: 'text-part-2',
  suffix: 'text-part-1',
  plain: 'text-ink-3',
  marked: 'text-part-4',
};
export const ROOT_TONE = ROLE.root;

/** 超过四段从头来：隔着三段不会认混，而且各段的注就写在自己底下。 */
const TURNS = [
  'text-part-1',
  'text-part-2',
  'text-part-3',
  'text-part-4',
] as const;

/** 各段的颜色（class），按先后。 */
export function tones(
  parts: readonly WordPart[],
): readonly string[] {
  const named = parts.some((p) => p.role);
  return parts.map((p, i) =>
    p.role
      ? ROLE[p.role]
      : named
        ? 'text-ink-2'
        : (TURNS[i % TURNS.length] ?? ''),
  );
}

/** 单独提到这一段时怎么写：前后缀带上连字符。 */
export const spelled = ({ text, role }: WordPart) =>
  role === 'prefix'
    ? `${text}-`
    : role === 'suffix'
      ? `-${text}`
      : text;

export const wordOf = (parts: readonly WordPart[]) =>
  parts.map((p) => p.text).join('');
