# quire

React UI primitives on Radix and Tailwind CSS v4: Button, Menu, ContextMenu, Popover, HoverCard (one card shared by hundreds of inline triggers; a bottom sheet on touch), Dialog (centre, bottom sheet, side, reading panel), Select, Combobox, Tabs, Segmented, Input and Field, NumberField, RangeSlider, Switch, Checkbox, Badge, Pill, Avatar, Card, WordParts (a word annotated by hand, part by part), WordTree (words branching from a shared root), Kbd, Progress, Skeleton, Spinner, Toast, Tooltip and more, with light and dark design tokens, one focus ring and three control heights.

Each component is its own module (no barrel file). Components are TypeScript source (`.tsx`), so your bundler compiles them; there is no build step and no npm release.

## Use

Quire is a git dependency pinned to a commit, the same way you would pin any unpublished library:

```json
{
  "dependencies": {
    "quire": "github:yebei199/quire#<commit-sha>"
  }
}
```

Peer dependencies: `react`, `react-dom`, `tailwindcss` (v4).

```tsx
import { Button } from 'quire/Button';
import {
  Dialog,
  DialogContent,
  DialogTrigger,
} from 'quire/Dialog';
import { toast } from 'quire/toasts';
```

Tokens (colours, fonts, control heights, radii, shadows, animations, the `focus-ring` utility) are a Tailwind CSS file. Import it right after Tailwind in your stylesheet:

```css
@import "tailwindcss";
@import "quire/tokens.css";
```

To change a token (the font stack, the accent colour, a radius), redeclare it after the import, for example `@theme { --font-sans: "Inter", system-ui, sans-serif; }`; the default font is the system stack.

Three font roles are for words being studied, and fall back to system fonts until you set them: `--font-display` (the large word), `--font-serif` (Chinese meanings) and `--font-hand` (handwritten notes). WordParts and WordTree measure the text and lay it out again when a web font arrives.

It also defines three marks for running text, usable on any inline element: `mark-underline`, `mark-highlight` (a highlighter stroke over the lower half of the letters) and `mark-selected`. `Brushed` paints a full-height highlighter stroke under a passage of any length, one per line; set its colour with `--brush`.

The file carries `@source`, so Tailwind scans the components for the utilities they use. The dark palette applies under `[data-theme="dark"]` on an ancestor (usually `<html>`); the light palette under `[data-theme="light"]`. Set the attribute yourself, for example from `prefers-color-scheme`; `examples/main.tsx` shows one way.

`quire/layer` (`LayerRoot`) tells popups where to portal when they must sit inside a top-layer element such as a fullscreen player.

## Gallery

`examples/` draws every component in every variant and state (hover, keyboard focus and pressed are forced over CDP). It is also what the Playwright tests run against.

```sh
bun install
bun run gallery      # http://127.0.0.1:5194/  (?split=1 shows both themes; ?open=menu|select|popover|tooltip|dialog|sheet|toast|speed|side|panel)
bun run e2e          # min font size, axe WCAG AA, overflow, keyboard behaviour; QUIRE_SHOTS=<dir> saves screenshots
```

Set `PLAYWRIGHT_CHROME` to a local Chrome binary to use it instead of Playwright's Chromium.

## Development

```sh
bun run typecheck
bun run lint
bun run test
```

MIT licensed.
