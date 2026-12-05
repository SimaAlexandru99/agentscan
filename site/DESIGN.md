---
name: Signal Amber
description: Dark-first marketing system for agentscan.space, a warm charcoal canvas with one amber signal.
colors:
  background: "oklch(0.12 0.015 91.936)"
  foreground: "oklch(0.96 0.01 91.936)"
  card: "oklch(0.16 0.015 91.936)"
  primary: "oklch(0.795 0.184 86.047)"
  primary-foreground: "oklch(0.421 0.095 57.708)"
  secondary: "oklch(0.22 0.015 91.936)"
  muted: "oklch(0.2 0.015 91.936)"
  muted-foreground: "oklch(0.72 0.02 91.936)"
  accent: "oklch(0.22 0.02 91.936)"
  destructive: "oklch(0.65 0.2 25)"
  border: "oklch(1 0 0 / 10%)"
  input: "oklch(1 0 0 / 12%)"
  ring: "oklch(0.795 0.184 86.047)"
typography:
  sans:
    fontFamily: "Geist"
  mono:
    fontFamily: "Geist Mono"
rounded:
  sm: "calc(0.75rem * 0.6)"
  md: "calc(0.75rem * 0.8)"
  lg: "0.75rem"
  xl: "calc(0.75rem * 1.4)"
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.primary-foreground}"
    rounded: "{rounded.lg}"
  agent-example-panel:
    backgroundColor: "{colors.card}"
---

# Design System: Signal Amber

Dark-first marketing system for [agentscan.space](https://agentscan.space).
Token values are the ones set in `app/globals.css`; the frontmatter is
normative and the prose below only says how to apply them.

## Overview

Quiet terminal energy: warm charcoal canvas, one amber signal for CTAs and
finding emphasis. The brand name **agentscan** is the hero-level mark; copy and
the static terminal demo do the rest. No purple, no magenta, no gradient text.

**Key Characteristics:**

- Dark only: the document root always has `className="dark"`
- One accent (Signal Amber) on warm neutrals that share hue 91.936
- Flat surfaces, low-contrast borders, no shadows
- CSS-only motion that ends in the visible state

## Colors

One amber signal on a warm dark neutral ramp. Tokens are set on `:root` and
`.dark` in `app/globals.css` with identical values; Tailwind reads them through
`@theme inline` as `--color-*`.

### Primary

- **Signal Amber** (`--primary`, `oklch(0.795 0.184 86.047)`): CTAs, links,
  focus ring (`--ring`) and finding emphasis. Text on amber is
  `--primary-foreground` (`oklch(0.421 0.095 57.708)`). `--sidebar-primary` is
  the same amber: no purple sidebar accent.

### Neutral

- **Warm Charcoal** (`--background`, `oklch(0.12 0.015 91.936)`): the canvas.
- **Raised Charcoal** (`--card`, `oklch(0.16 0.015 91.936)`): panels such as the
  agent selector's example finding.
- **Bone** (`--foreground`, `oklch(0.96 0.01 91.936)`): primary text.
- **Quiet Bone** (`--muted-foreground`, `oklch(0.72 0.02 91.936)`): supporting
  prose.
- **Charcoal steps** (`--muted` `oklch(0.2 0.015 91.936)`, `--secondary`
  `oklch(0.22 0.015 91.936)`, `--accent` `oklch(0.22 0.02 91.936)`): hover and
  quiet fills.
- **White alpha lines** (`--border` `oklch(1 0 0 / 10%)`, `--input`
  `oklch(1 0 0 / 12%)`): borders stay low-contrast.
- **Alert Red** (`--destructive`, `oklch(0.65 0.2 25)`): defined for the shadcn
  `Button` destructive and invalid states; the site does not use it on pages.

## Typography

**Sans:** Geist → `--font-sans` (also `--font-heading`).
**Mono:** Geist Mono → `--font-mono`: command, file paths, rule ids, version
line and finding samples.

Wired in `app/layout.tsx` via `next/font/google` and consumed by shadcn theme
tokens in `globals.css`. Headings are `font-semibold tracking-tight`; prose is
`text-muted-foreground` with `leading-relaxed` and `text-pretty`.

## Layout

- Horizontal padding `px-6` on every page and in the header and footer
- Shell width `max-w-5xl`: header, footer, home, `/changelog`, `/results`;
  `/checks` widens to `max-w-6xl` for its table; `/docs`, the article layout
  and the 404 narrow to `max-w-3xl`. The home hero copy is `max-w-3xl`
- Landing sections: one job each (hero, trust, honesty, install)
- Docs: long-form read mode with code blocks and a flags table
- Trust section is a bordered prose list — not an icon+title+text card grid

## Elevation & Depth

Flat. The site has no `shadow-*` classes; depth is tonal: `--card` sits one
step above `--background`, and surfaces are separated by `--border` hairlines.
The only focus glow is the `Button` `ring-3` on `focus-visible`.

## Shapes

`--radius` is `0.75rem`; `@theme inline` derives `--radius-sm` to
`--radius-4xl` from it (×0.6, ×0.8, ×1, ×1.4, ×1.8, ×2.2, ×2.6). The shadcn
`Button` is `rounded-lg`. Pills are a per-use `rounded-full` override: the home
CTAs, `SiteNav` links, the `CopyCommand` field and button, the explainer
and `ChecksFilter` chips.

## Components

- shadcn `Button` (base-nova) for primary/ghost actions; `default` is amber on
  `--primary`, `ghost` and `outline` stay neutral
- `CopyCommand` — client clipboard for `npx @chimix/agentscan check`
- `ConfigDiskExplainer` — client; `.claude/settings.json` names a hook
  script, `.claude/hooks/` lacks it, `claude.hook.missing-script` (error,
  score 90/100). Plays once, "Run again" re-mounts it
- `AgentSelector` — client; pills with `aria-pressed` pick one of ten agents
  and show the files read and one finding it can raise (data in `lib/home.ts`)
- `ChecksFilter` — client; search, agent family and severity filters over the
  server-rendered `/checks` table. Without JS every row shows
- `InlineCode` — renders markdown backticks in release text as `<code>`
- `SiteHeader` / `SiteNav` (client, `aria-current="page"` from
  `usePathname`) — Checks, Results, Changelog, Docs, GitHub
- `SiteFooter` — the same plus About, Contact, Privacy, npm

### Motion

CSS only, in `app/globals.css`; `transform` and `opacity` only (the explainer
wire animates SVG `stroke-dashoffset`). Every base style is the end state and
each keyframe names only its start frame, played with `both` fill: without JS,
or once the animation ends, everything is visible.

- Curves: `--ease-out: cubic-bezier(0.23, 1, 0.32, 1)` for entrances and
  feedback, `--ease-in-out: cubic-bezier(0.77, 0, 0.175, 1)` for things that
  move on screen (wire, bars).
- Entrances (`.rise`): 500 ms, 8 px rise. Stagger 60–80 ms through
  `animationDelay` (hero 70 ms, changelog 60 ms, results rows 70 ms).
- UI feedback 140–220 ms: `.chip` buttons and pills press to `scale(0.97)`;
  `.swap` (agent selector panel) rises in 220 ms. Hover effects only inside
  `@media (hover: hover) and (pointer: fine)`.
- Config-vs-disk explainer: the wire draws (900 ms, from 700 ms), the break
  marker snaps in (220 ms at 1650 ms), the missing script dims to 0.35
  (300 ms at 1600 ms), the finding rises (400 ms at 1950 ms). Plays once on
  mount; "Run again" re-mounts it with a React `key`.
- Bars: `/checks` provenance bars grow from `scaleX(0)` (600 ms); the
  `/results` findings bar shrinks from full width to 251/692 (1200 ms).
- `prefers-reduced-motion: reduce`: entrances become 160 ms opacity fades; the
  explainer and bars drop their animation and show the end state.

## Do's and Don'ts

### Do:

- **Do** keep amber for CTAs, links, finding emphasis and the focus ring
  only.
- **Do** keep every base style at its end state, so the page is complete
  without JS or after an animation.
- **Do** keep product claims aligned with repo `README.md` and `PRODUCT.md`.

### Don't:

- **Don't** add eyebrow kickers above headings (a ban in the skill's
  `reference/craft-floor.md`).
- **Don't** use icon+title+text card grids as page structure
  (`reference/craft-floor.md`).
- **Don't** use gradient text (`reference/craft-floor.md`).
- **Don't** use purple or magenta.
- **Don't** add fake logos, testimonials, or invented metrics.
