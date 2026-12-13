# Reclaim — Design Baseline (pulled from Figma)

**Source:** Figma Make file `KXrfuTg3sqEgw43JAQL3EM` (`https://www.figma.com/make/KXrfuTg3sqEgw43JAQL3EM/`)
**Pulled:** 2026-07-11 via Figma MCP `get_design_context` (nodeId `0:1`) + MCP resource reads.

Every agent building a screen reads this file first. Do not invent tokens, fonts, or components — they are all defined here.

---

## 1. What the Figma file actually is

It is **not** a vector design file. It is a **Figma Make** file, i.e. a full React + Tailwind v4 + shadcn/ui source tree. The MCP exposes the source directly. Consequences:

- `get_metadata`, `get_variable_defs`, `get_screenshot` **do not work** on `/make/` URLs. Only `get_design_context` with `nodeId: 0:1` works, and it returns a resource list of source files.
- There are **no Figma variables** to sync. The design tokens are plain CSS custom properties in `src/styles/theme.css` — copied verbatim into `docs/design/theme.css`.
- The design system is **stock shadcn/ui** (Radix + CVA + tailwind-merge), unmodified. Reproduce it by installing shadcn/ui, not by hand-porting components from Figma.

## 2. ⚠️ Version-history limitation — READ THIS

`CLAUDE.md` says the file has 11 versions, each holding a different screen. **The Figma MCP has no version parameter.** It only ever returns the *latest* version of the Make file. That latest version contains **only the signup screen** (a 390×844 phone mock with an email/ID/password form). The claimant, staff, and admin screens live in older versions and are **not reachable through the MCP.**

So: the theme/styling baseline below is complete and trustworthy. The **per-screen layouts are not available** and must be obtained another way before any screen is built. See `figma-versions.md` for status.

## 3. Design tokens

Full token set: [`theme.css`](./theme.css). Import it as-is. Key values:

| Token | Light | Dark |
|---|---|---|
| `--primary` | `#1e1b4b` (indigo-950) | `#818cf8` |
| `--primary-foreground` | `#ffffff` | `#0f0d1e` |
| `--background` | `#f5f4f8` | `#0c0a1a` |
| `--foreground` | `#0f0d1e` | `#ede9fe` |
| `--card` | `#ffffff` | `#13112a` |
| `--secondary` | `#ede9fe` | `#1e1b4b` |
| `--muted` / `--muted-foreground` | `#ece9f4` / `#6b6580` | `#1a1730` / `#8b85a8` |
| `--accent` / `--accent-foreground` | `#eef2ff` / `#3730a3` | `#1e2354` / `#a5b4fc` |
| `--destructive` | `#c4182e` | `#7f1d1d` |
| `--border` | `rgba(30,27,75,0.1)` | `rgba(129,140,248,0.12)` |
| `--input-background` | `#f0eef8` | — |
| `--ring` | `#6366f1` | `#818cf8` |
| `--radius` | `0.625rem` (10px) | same |

Note: the palette is **deep indigo / violet**, not MMU's literal cyan-blue. `spec-general.md` §9 says "MMU blue-based" but §10 says Figma is the source of truth. **Figma wins** — use these tokens. Do not substitute another blue.

Hardcoded semantic colours used outside the token set (keep consistent): success `#059669` on `#ecfdf5`; warning `#d97706`; error `#dc2626`.

## 4. Typography

- **Body / UI:** `DM Sans` (300–700, optical size 9..40).
- **Wordmark "Reclaim" only:** `Instrument Serif`.
- Base `html` font-size **16px**. Headings h1–h4 all `font-weight: 500`, `line-height: 1.5`.
- Import: [`fonts.css`](./fonts.css) (Google Fonts).

## 5. Component kit

Stock **shadcn/ui**, full set present in Figma: accordion, alert, alert-dialog, aspect-ratio, avatar, badge, breadcrumb, button, calendar, card, carousel, chart, checkbox, collapsible, command, context-menu, dialog, drawer, dropdown-menu, form, hover-card, input, input-otp, label, menubar, navigation-menu, pagination, popover, progress, radio-group, resizable, scroll-area, select, separator, sheet, sidebar, skeleton, slider, sonner, switch, table, tabs, textarea, toggle, toggle-group, tooltip. Plus `ImageWithFallback`.

**Icons:** `lucide-react`. **Toasts:** `sonner`. **Charts:** `recharts`. **Animation:** `motion`.

## 6. Dependencies to install in this repo

The prototype repo is currently bare Vite + React 19 + TS with **no Tailwind and no UI kit**. To match Figma:

```
tailwindcss@4  @tailwindcss/vite  tw-animate-css
class-variance-authority  clsx  tailwind-merge
lucide-react  sonner  recharts  motion
react-hook-form  react-router
@radix-ui/*   (pulled in per-component by `npx shadcn@latest add …`)
```

Figma pins React 18; this repo runs React 19 — fine, shadcn/Radix support both.

CSS entry mirrors Figma's `src/styles/index.css`:

```css
@import './fonts.css';
@import 'tailwindcss' source(none);
@source '../**/*.{js,ts,jsx,tsx}';
@import 'tw-animate-css';
@import './theme.css';
```

## 7. Visual conventions observed in the Figma source

Extracted from the signup screen — apply these across all screens for consistency.

- **Claimant phone frame:** 390×844, `borderRadius: 52`, `background: var(--card)`, inner screen radius 42, centred on `bg-background` with `p-8`. Decorative dynamic island (120×34 pill, `bg-foreground`) + fake status bar ("9:41", signal/wifi/battery SVGs) + centred `Instrument Serif` "Reclaim" wordmark above the screen body.
- **Inputs:** `w-full pl-10 pr-4 py-3 rounded-2xl border bg-input-background text-sm`, leading lucide icon absolutely positioned at `left-3`, `focus:ring-2 focus:ring-ring/30`. Valid state → green check at `right-3` + `border-green-400/50`; error → `border-destructive/50` + an inline `<AlertTriangle>` + 11px destructive message.
- **Field labels:** `text-[11px] font-semibold uppercase tracking-wider text-muted-foreground mb-1.5`.
- **Primary button:** `w-full py-3.5 rounded-2xl text-sm font-semibold`, `background: var(--primary)`, `active:scale-[0.98]`, trailing `<ArrowRight class="w-4 h-4">`. Disabled look = `var(--muted)` bg + `var(--muted-foreground)` text.
- **Secondary button:** `rounded-2xl border border-border px-5 py-2.5 text-sm font-medium hover:bg-muted`.
- **Fake latency:** spinner phase ~1800ms (`Loader2` spinning in a `w-16 h-16 rounded-full bg-accent`), then a success state — matches `spec-general.md` §6 "short fake spinner".
- Rounded-2xl (16px) is the dominant control radius, **not** the `--radius` 10px default. Follow the Figma usage.
