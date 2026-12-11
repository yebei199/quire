// 组合框的按键（纯函数）：焦点一直在输入框，当前项由 aria-activedescendant 指。
// ↓↑ 打开、在候选里移（到头绕回）；回车选当前的；Esc 收起（收着时不吞，交给外面：在面板里 Esc 只收起下拉，
// 不连带关上面板）；退格在空的输入框里去掉最后一个已选的。用掉的键不往外传。

interface ComboState {
  readonly open: boolean;
  readonly active: number;
}

export type ComboEffect = 'pick' | 'close' | 'pop' | null;

interface ComboStep {
  readonly state: ComboState;
  readonly effect: ComboEffect;
  /** 这个键用掉了：preventDefault 并不往外传。 */
  readonly used: boolean;
}

export function comboKey(
  key: string,
  s: ComboState,
  n: number,
  emptyQuery: boolean,
): ComboStep {
  const move = (d: 1 | -1): ComboStep => ({
    state: {
      open: true,
      active: s.open && n > 0 ? (s.active + d + n) % n : 0,
    },
    effect: null,
    used: true,
  });
  switch (key) {
    case 'ArrowDown':
      return move(1);
    case 'ArrowUp':
      return move(-1);
    case 'Enter':
      return {
        state: s,
        effect: s.open && n > 0 ? 'pick' : null,
        used: s.open,
      };
    case 'Escape':
      return {
        state: { open: false, active: 0 },
        effect: s.open ? 'close' : null,
        used: s.open,
      };
    case 'Backspace':
      return {
        state: s,
        effect: emptyQuery ? 'pop' : null,
        used: false,
      };
    default:
      return { state: s, effect: null, used: false };
  }
}
