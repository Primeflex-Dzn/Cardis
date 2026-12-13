# Cardis Design System

## Purpose
The Cardis design system provides a single source of truth for colors, typography, spacing, radii, shadows, borders, layout dimensions, icons, and UI primitives used across the Cardis web application. Every token is extracted directly from the Paper design file (`Sincere unicorn` → `Screen 01 - Edit card - Information`, `1440 × 720`).

For authoring card templates, color roles, shapes, multi-slot artwork, and palettes (which are separate from app UI tokens), see [TEMPLATE_AUTHORING.md](file:///c:/Users/User/Documents/Cardis/TEMPLATE_AUTHORING.md).

---

## Token Naming Convention
All tokens are named by **semantic role**, never by visual appearance or raw value:
- **Use:** `canvas`, `surface`, `surface-subtle`, `surface-muted`, `secondary`, `surface-disabled`, `border`, `border-subtle`, `text`, `text-muted`, `primary`, `primary-foreground`, `brand-accent`, `brand-accent-soft`, `brand-accent-foreground`, `avatar-bg`, `danger`, `danger-soft`, `danger-border`.
- **Do not use:** `pink`, `magenta`, `light-gray`, `off-white`, `dark-gray`.

---

## Typography
The UI font is Geist. If a future sync from Paper finds a different UI font, report it and do not switch silently.

---

## Adding or Changing a Token
1. **Update Paper first:** Make the visual change in the Paper source artboard.
2. **Update [tokens.ts](file:///c:/Users/User/Documents/Cardis/src/design-system/tokens.ts):** Add or update the token entry with its `name`, `cssVar`, `value`, `role`, and `source` (Paper frame/layer name).
3. **Update [globals.css](file:///c:/Users/User/Documents/Cardis/src/app/globals.css):** Sync the `:root` / `@theme` CSS variable and `@theme inline` Tailwind mapping so utilities like `bg-surface`, `text-text-muted`, `text-muted`, `bg-brand-accent`, and `rounded-lg` stay in sync.
4. **Verify parity:** Run:
   ```bash
   pnpm check:tokens
   ```
   The script fails with a non-zero exit code if any token in `src/design-system/tokens.ts` is missing or differs in `src/app/globals.css`.

---

## How Components Consume Tokens
- **Tailwind theme utilities:** UI components in `src/components/ui/` and app routes consume tokens via Tailwind v4 utilities (`bg-surface`, `bg-surface-muted`, `text-text`, `text-text-muted`, `border-border`, `shadow-input`, `rounded-xl`, etc.) and semantic shadcn variables (`bg-primary`, `text-primary-foreground`, `bg-secondary`, `ring-ring`).
- **Component variants & primitives:** Variations (such as `Button` `primary` / `secondary` / `accent` / `ghost` / `dropdown` or `TabsList` `pills` / `segmented`) live inside the primitive components via `cva`, not as ad-hoc inline overrides.
- **UI Primitives inventory (`src/components/ui/`):** `Badge`, `Button`, `FlipCard`, `IconProvider`, `Input` / `Textarea` / `FieldError`, `Label`, `MagneticCard`, `Panel`, `Popover`, `Switch`, `Tabs` / `TabsPanels`, `Toast` (`toast` + `<Toaster />`), and `Tooltip`.

---

## Icon Rule (Phosphor Only)
**Phosphor weights: bold (default) and fill only.**
All app UI icons MUST come from `@phosphor-icons/react`:
- **Client components (`"use client"`):** Import named icons directly from `"@phosphor-icons/react"`. Default weight is `"bold"` via [IconProvider](file:///c:/Users/User/Documents/Cardis/src/components/ui/icon-provider.tsx) mounted in [layout.tsx](file:///c:/Users/User/Documents/Cardis/src/app/layout.tsx) (the one allowed provider exception).
- **Server components:** Import named icons directly from `"@phosphor-icons/react/dist/ssr"`. Because Phosphor's SSR base (`SSRBase`) does not read `IconContext` and defaults to `"regular"`, every server-side icon **must** pass `weight="bold"` or `weight="fill"` explicitly.
- **No other weights or libraries:** Never use `"thin"`, `"light"`, `"regular"`, or `"duotone"`, and never import `lucide-react`.
- **No wrapper component:** Render the Phosphor icon directly with explicit token sizes (`14` for `icon-sm`, `16` for `icon-md`).

Verify icon rules at any time with:
```bash
pnpm check:icons
```

---

## No Hardcoded Colors or One-Off Sizes Rule
App UI code (`src/app/`, `src/components/ui/`, and future editor/navigation/gallery components) must **never** contain raw hex color literals (`#...`) or ad-hoc pixel values outside the design system tokens.

**Exemptions:**
- `src/design-system/` (token registry definitions)
- `src/templates/` and `src/components/card/` (business card template data and renderer, which store template-specific colors, fonts, and print-scale dimensions)
- `src/app/globals.css` (CSS variable declarations)
- `public/` (static vector artwork assets)

Verify compliance at any time with:
```bash
pnpm check:ui-hardcoded
```

---

## Reading layout from Paper
When syncing layout values from Paper, always inspect the flex properties in the Paper JSX (`justifyContent`, `alignItems`, `flexDirection`, and `margin: auto`) **before** treating a large numeric `gap` as fixed spacing. Paper frequently serializes auto-distributed spacing (`space-between`) as resolved pixel numbers (`gap: 50`, `gap: 480`, etc.) based on the artboard's current size. Where Paper uses `space-between` (or `margin: auto`), record the layout behavior (`"space-between"`), **not** the resolved pixel number as a spacing token.

### Layout behaviors
- **Preview panel (`Frame 1171277360`):** `flex-direction: column` with `justify-content: space-between` (vertical: top row, card preview, and `Change card` button; Paper includes an extra info note below and reports a resolved `gap: 50` at 720px height).
- **Preview top row (`Frame`, `Front | Back` on left, `Download` on right):** `flex-direction: row` with `justify-content: space-between` (horizontal; Paper reports a resolved `gap: 480` at 720px width).
- **Edit panel (`Frame 1171277359`):** `flex-direction: column` with `justify-content: space-between` and `40px` (`space-10`) minimum gap between the form stack and footer button.
- **Sidebar (`Frame 1171277221`):** `flex-direction: column` with `justify-content: space-between` (nav links pinned top, user profile pinned bottom).
- **Workspace top bar (`Frame 1171277366`):** `flex-direction: row` with `justify-content: space-between` (card title/edit button left, `Get pro` + `What's new?` right).
- **Edit panel header (`Frame 1171277368`):** `flex-direction: row` with `justify-content: space-between` (`Edit card` title left, help icon right).
- **Toggleable field `Label` rows (`Website`, `Phone Number`, `Email address`):** `flex-direction: row` with `justify-content: space-between` (label left, `Switch` right).

---

## Differences from Paper (decisions)

When Paper is updated to match, remove the row. Do not revert a decision to Paper's older value during a sync without asking.

| Area | Paper | App | Why |
| --- | --- | --- | --- |
| Sidebar width (`--sidebar-width`) | `240px` (`Sidebar` frame `240×704`) | `220px` (marked `derived` in `tokens.ts`) | Gives the preview workspace additional horizontal space while keeping the edit panel at `400px` and gaps unchanged. |
| Panel tab labels (`Information`, `Colors`, `Upload`, `QR code`) | `14px` / `20px` / `500` (`ui-md`) | `13px` / `20px` / `500` (`ui-sm-medium`) on `TabsList` `pills` variant | Matches secondary segmented/nav typography and lets the 4-tab bar fit cleanly inside the edit panel. |
| Card size info note | Shows `Info` icon + `"Card size measures accurately to industry standard (2.12in by 3.16in)"` below `Change card` | Removed from preview panel (`Info` icon also removed from `/design-system` Icons inventory) | Paper's dimensions were inaccurate for a horizontal `3.5in × 2in` card and the note added visual clutter below `Change card`. |
| Initial active card side | `Back` segmented tab styled active while preview renders Front card SVG | Opens on `Front` (`activeSide: "front"`) on fresh load and dev reset; switches to `Back` on back-field focus | Ensures the selected segmented tab matches the displayed card side and starts users on the front cover. |
| `Address` field in Information tab | Only 5 fields shown (`Full Name` through `Email address`) | Includes all 6 `moverr-01` text fields (`Address` added); form scrolls internally inside the dedicated scrollbar strip | Keeps form fields complete for the `moverr-01` template without changing panel height or clipping fields. |
| Four text layers still using `Inter` in Paper | Sidebar profile name (`Agoro Oluwasegun`), profile email (`agorooluwasegun59...`), `"Full Name"` label, `"Save and continue"` text report `Inter` | All app UI text renders in `Geist` (`--font-geist-sans`) | Enforces one consistent UI font family across the entire application shell. |
| Dev-only reset control | None | Renders `"Dev: reset card"` when `process.env.NODE_ENV === "development"` | Lets developers clear `localStorage` overrides and reset card state during local testing without affecting production builds. |
| Character limits and text fitting rules | None (unbounded text on artboard) | Enforces `maxLength` in inputs & store (`30` name/title, `40` website/email, `20` phone, `60` address); wraps `nameBlock` to max 2 lines shrinking to `minFontSize` (`16px` name, `12px` title) before `…`; shrinks contact lines to `10px` with single-line `…` at `400px` | Prevents long user text from overlapping `logoMark`, `bottomRow`, or the QR code on the card. |
| Panel tabs show icon only on selected tab | Shows icon + text on all four panel tabs (`Information`, `Colors`, `Upload`, `QR code`) | Selected tab shows icon + text pill; unselected tabs show text only (no icon) in muted text | Fits all four tabs inside the `362px` edit panel content width with no clipping or horizontal scroll. |
| Edit panel scrollbar strip & `362px` content width | Content width is `368px` (`400px` minus `16px` left & right padding) with no scrollbar | Reserves a permanent `6px` scrollbar strip (`--edit-panel-scrollbar-width`) outside the `16px` right padding beside the form only, giving `362px` inputs (`--edit-panel-content-width`); header, tabs, and Save button share the inputs' right edge | Prevents layout shift when scrolling while keeping `16px` breathing room between inputs and the scrollbar strip. |
| Back `nameBlock` width & text alignment | `143px` wide with left-aligned `fullName` and `title` | `200px` wide (anchored top-right `x: 32, y: 32`, right edge `x: 563`) with right-aligned text | Lets realistic 30-character names and titles fit cleanly in 2 lines without premature ellipsis while staying clear of `logoMark`. |
| Switch OFF state | Only ON switches are designed (`Website`, `Phone Number`, `Email address`) | OFF state uses `surface-disabled` track and mirrors the ON `--switch-thumb-gap` (`1px`) on the left edge | Provides an accessible unchecked state with symmetric thumb inset matching Paper's ON geometry. |
| Colors tab opacity box omitted | Colors form renders an `82×32` `#FFFFFF` hex box beside a `61×32` `100%` opacity box | Renders only the `82×32` Hex code input; opacity box omitted | Cardis colors are opaque `#RRGGBB` values with no alpha channel in templates or exports. |
| Colors form text layers using `Inter` in Paper | Colors form labels (`Background Color`, `Pick color`, `Hex code`, hex sample) report `Inter` | Rendered in `Geist` (`--font-geist-sans`) | Enforces one consistent UI font family across the entire application shell. |
| Colors tab derived UI (`Link`, `LinkBreak`, `Reset`, `Warning`, `Palettes`, `Popover`, dimmed `"Not used"` state, rainbow button without select state) | Colors form shows only static swatch cards | Adds header `Warning` (`fill`, `--danger`), `Link` / `LinkBreak` (`bold`), and `ArrowCounterClockwise` reset (`bold`) buttons in that order; template `Palettes` chip row; `Popover` (`--shadow-popover`) around `HexColorPicker` opened by a standalone rainbow button outside `radiogroup` (never shows a selection ring; preset swatches highlight when matched); dimmed (`--opacity-dimmed`) `"Not used"` sections with hover/focus tooltip; and single-line `toast.error` notices on completed picks | Exposes color-engine features cleanly without altering the Paper card layout; keeps role cards uncluttered and treats the rainbow trigger strictly as a custom-picker launcher rather than a selected preset radio. |
| Toast notifications ([toast.tsx](file:///c:/Users/User/Documents/Cardis/src/components/ui/toast.tsx)) | None | Top-center `sonner` `richColors` light notifications (`--toast-viewport-offset: 16px`, `--toast-width: 424px`, `visibleToasts: 2`, no close button) overriding `--error-bg` (`--danger-soft`), `--error-border` (`--danger-border`), `--error-text` (`--danger`), and `icons.error` (`Warning` `fill`, `16px`) for error toasts while keeping Sonner defaults for `success`, `info`, `warning`, and `message`; app code must import `toast` only from `@/components/ui/toast` | Gives users non-blocking single-line contrast feedback matching the header danger indicator while letting Sonner own its layout, rich variants, font, duration, and animations. |
| Tab panel transitions (`TabsPanels`) | Instant tab content swap | Directional `32px` horizontal slide + fade (`250ms` `standard` easing) between tab forms with dynamic scroll-edge clipping during transitions | Connects panel tab clicks visually while preserving exact resting focus rings, static `6px` scrollbar strip, and keyboard accessibility. |
| Tooltip ([tooltip.tsx](file:///c:/Users/User/Documents/Cardis/src/components/ui/tooltip.tsx)) | None | Shared floating surface (`transitions.dev` `"Tooltip open/close"` reference) built with `motion/react` FLIP animations + synchronous `getBoundingClientRect()` placement inside a portal (`TooltipProvider`; chosen over Base UI `1.9.0` detached `Tooltip.createHandle()` because detached mode omitted `role="tooltip"`/`aria-describedby` and unmounted across gaps): `--primary` / `--primary-foreground`, `--radius-md` (`8px`), `8px 12px` padding, `--shadow-tooltip`, `240px` max width, `8px` offset + viewport collision padding, `80ms` open delay, `400ms` skip window, `150ms` scale/fade open, `160ms` travel glide, `0ms` instant out (overriding the reference `50ms` fade-out) | Gives neighboring editor actions smooth shared context without overlapping UI or re-triggering hover delay between adjacent controls. |

---

## Motion

All interactive motion tokens, component prop defaults, reduced-motion hooks, and dev time-scaling live in [motion.ts](file:///c:/Users/User/Documents/Cardis/src/design-system/motion.ts), with matching CSS variables in [tokens.ts](file:///c:/Users/User/Documents/Cardis/src/design-system/tokens.ts) (`status: "derived"`) and [globals.css](file:///c:/Users/User/Documents/Cardis/src/app/globals.css).

### Tokens (`status: "derived"`)
- **Durations:** `fast` (`150ms` / `--motion-duration-fast`), `base` (`250ms` / `--motion-duration-base`), `slow` (`450ms` / `--motion-duration-slow`).
- **Settle Timing:** `contrast-toast-settle` (`400ms` / `--contrast-toast-settle`) — wait duration before a typed hex edit or keyboard picker change counts as a completed pick for the legibility toast check.
- **Tooltip Reference & Timing (`status: "reference"` / `"derived"`):** `tooltip-open-delay` (`80ms`), `tooltip-skip-window` (`400ms`, derived), `tooltip-close-duration` (`0ms`, derived instant out vs reference `50ms`), `tooltip-travel-duration` (`160ms`), `tooltip-travel-ease` (`cubic-bezier(0.22, 1, 0.36, 1)`), `tooltip-open-ease` (`ease-out`), `tooltip-open-scale` (`0.98`), `tooltip-open-distance` (`0px`), `tooltip-open-blur` (`0px`), `tooltip-offset` (`8px`), `tooltip-max-width` (`240px`, derived), `tooltip-viewport-padding` (`8px`, derived), and `shadow-tooltip`. `?motion=slow` slows the open and travel animations (`5x` in dev), **not** the `80ms` open delay or `400ms` skip window.
- **Distances:** `tabs-panel-slide-x` (`32px` / `--tabs-panel-slide-x`).
- **Easings:** `standard` (`cubic-bezier(0.2, 0, 0, 1)` / `--motion-ease-standard`), `soft` (`cubic-bezier(0.16, 1, 0.3, 1)` / `--motion-ease-soft`).
- **Springs:**
  - `snappy` (`stiffness: 500`, `damping: 38`, `mass: 1`) — sliding selected-tab fills, tab width layout transitions, and icon expand/collapse.
  - `smooth` (`stiffness: 260`, `damping: 28`, `mass: 1`) — `FlipCard` front/back 3D rotation.
  - `soft` (`stiffness: 140`, `damping: 20`, `mass: 1`) — `MagneticCard` pointer tilt, pull, scale, and shadow tracking.

### Which Component to Use When
- **`FlipCard` ([flip-card.tsx](file:///c:/Users/User/Documents/Cardis/src/components/ui/flip-card.tsx)):** Two-sided surfaces (`front` and `back` props) that flip 180° around the vertical axis with continuous non-rotating shadow underneath and `aria-hidden` + `inert` accessibility management on the hidden face.
- **`MagneticCard` ([magnetic-card.tsx](file:///c:/Users/User/Documents/Cardis/src/components/ui/magnetic-card.tsx)):** Pointer-responsive 3D tilt, pull (`6px`), subtle scale (`1.02`), dynamic shadow, and optional clipped radial sheen (`sheen`). Defaults keep `restShadow="none"` when composed around a Paper-flat card preview, or `restShadow="elevated"` on standalone showcase cards.
- **`Tabs` & `TabsPanels` ([tabs.tsx](file:///c:/Users/User/Documents/Cardis/src/components/ui/tabs.tsx)):** Both `pills` and `segmented` variants animate their active fill with `LayoutGroup` + `layoutId`. Wrap `<TabsContent>` elements inside `<TabsPanels scrollContainerRef={...}>` for automatic directional `32px` slide-and-fade transitions (`base` duration, `standard` easing), `scrollTop` reset, leaving-panel `aria-hidden` + `inert`, and automatic `Popover`/`Tooltip` cleanup; keep `Front | Back` segmented controls without `TabsPanels`.
- **`Tooltip` & `TooltipProvider` ([tooltip.tsx](file:///c:/Users/User/Documents/Cardis/src/components/ui/tooltip.tsx)):** Single shared floating surface per `<TooltipProvider>` (mounted once in [layout.tsx](file:///c:/Users/User/Documents/Cardis/src/app/layout.tsx)), styled from `transitions.dev` `"Tooltip open/close"` mapped onto Cardis tokens and driven with `motion/react` + synchronous `getBoundingClientRect()` placement (rather than Base UI `1.9.0` detached `Tooltip.createHandle()`, which omitted `role="tooltip"` / `aria-describedby` in detached mode and unmounted across gaps).
  - **When to use:** Short clarifiers, title + description explanations, keyboard shortcut hints (`shortcut`), disabled-control reasons, and icon-only button labels. Never rely on a tooltip for critical errors or interactive links/buttons (use inline labels, [toast.tsx](file:///c:/Users/User/Documents/Cardis/src/components/ui/toast.tsx), or [popover.tsx](file:///c:/Users/User/Documents/Cardis/src/components/ui/popover.tsx) instead).
  - **Icon-only accessibility rule:** A tooltip is supplementary (`aria-describedby`) — every icon-only button **must** keep its own explicit `aria-label`.
  - **Disabled triggers rule:** Disabled controls do not emit hover or keyboard focus events; wrap disabled elements inside a focusable container (e.g., `<span tabIndex={0}>`), which `<Tooltip>` also applies automatically if a direct React element child has `disabled={true}`.
  - **Device & motion behavior:** Disabled on touch / `(hover: none)` devices via `useIsNoHover()`. Under `prefers-reduced-motion`, skips travel and scale, keeps logical `80ms` / `400ms` delays, and uses a brief fade (`80ms`) or instant content swap. Closes immediately on leave, `Escape`, `blur`, any `scroll`, or `pointerdown`.
- **`Toast` & `Toaster` ([toast.tsx](file:///c:/Users/User/Documents/Cardis/src/components/ui/toast.tsx)):** Thin wrapper around `sonner` with `richColors` enabled (`position="top-center"`, `--toast-viewport-offset: 16px`, `--toast-width: 424px`, `visibleToasts: 2`, `theme="light"`, no close button). Scoped toaster CSS variables theme `error` toasts with our derived danger tokens — `danger-soft` (`#FDF2F2`, 6% danger over white), `danger-border` (`#F8D4D4`, 20% danger over white), and `danger` (`#DC2626`) — paired with `icons.error` set to Phosphor `Warning` (`weight="fill"`, `16px`). Sonner's `success`, `info`, `warning`, and `message` variants keep Sonner's default rich colors and icons. Application code must import `toast` **only** from `@/components/ui/toast`, never directly from `"sonner"` (enforced by `pnpm check:ui-hardcoded`).
- **Colors Tab Contrast Toasts & Header Indicators ([ColorsTab.tsx](file:///c:/Users/User/Documents/Cardis/src/components/editor/ColorsTab.tsx)):**
  - **One-line `toast.error(message)` on completed picks:** Fires a single-string error toast (no separate title/description) whenever a completed pick involves a visible text layer's color or backing role (directly or through active links) below `3:1`. Each `(textRole, against)` pair reads `"{text role label} may be hard to read on {against label}."` (at most `2` toasts per pick; if more than two pairs fail, the 2nd toast reads `"{N} more color pairs may be hard to read."`). Triggers: immediately on preset swatch click/arrow pick, `resetColor`, relink (`LinkBreak`), and `applyPalette`; after `400ms` (`--contrast-toast-settle`), `Enter`, or `blur` on typed hex edits; on pointer release (`pointerup` / `pointercancel` / `touchend`) or `400ms` keyboard settle inside `HexColorPicker`. No deduplication across picks; never fires on load, reload, hydration, template change, tab switch, decorative layers, artwork/shapes, or picks that fix an issue.
  - **Header icon weights & rainbow swatch:** Section header actions keep right-side order `[Warning (fill, --danger), Link / LinkBreak (bold), ArrowCounterClockwise (bold)]`; the red `Warning` icon matches the error toast icon and marks all active non-decorative issues (text, artwork, shapes). Preset swatches sit inside `role="radiogroup"` (ring on matched preset only); the rainbow button (`aria-label="Custom color"`, `aria-haspopup`, `aria-expanded`) sits outside the radiogroup and never shows a checked state or selection ring.

### Motion Rules
1. **Transform and opacity only** (unless a `layout` / `layoutId` FLIP animation is needed, such as `pills` tabs changing width).
2. **All timings come from [motion.ts](file:///c:/Users/User/Documents/Cardis/src/design-system/motion.ts)** — never hardcode durations, easings, or spring stiffness/damping inside UI components (see the explicit Sonner exception below).
3. **No motion on first render:** components mount directly in their initial state (`initial={false}`).
4. **Always respect reduced motion and no-hover:** use `usePrefersReducedMotion()` and `useIsNoHover()`. Under reduced motion, tilt and sheen disable completely, `FlipCard` switches to a `fast` (`150ms`) opacity crossfade, `TabsPanels` uses a `fast` opacity fade with `0px` slide, and tab indicators jump without sliding. Under `(hover: none)`, `MagneticCard` disables pointer transforms.
5. **Clip transitions only while moving:** `TabsPanels` applies `overflow-x-clip` only while `isTransitioning` (`data-transitioning="true"`) so input focus shadows and swatch selection rings remain unclipped at rest, and never draws over the `6px` scrollbar strip.
6. **Wrappers only — never `CardRenderer`:** motion, 3D perspective, sheen, and hover tracking live strictly inside wrapper primitives (`FlipCard`, `MagneticCard`), keeping [CardRenderer.tsx](file:///c:/Users/User/Documents/Cardis/src/components/card/CardRenderer.tsx) pure for export and thumbnails.
7. **Interruptible:** springs and `animate(motionValue, ...)` transitions retarget cleanly from the current position and velocity on rapid clicks or pointer exits.
8. **Filled card shadows:** `box-shadow` is not painted inside its own box; draw detached shadows as filled shapes. Both `MagneticCard` and `FlipCard` render blurred filled rectangles (`--shadow-card-ambient-color` / `--shadow-card-ambient-blur` and `--shadow-card-contact-color` / `--shadow-card-contact-blur`), and `MagneticCard` caps the opposite-to-tilt shadow displacement (`maxShadowOffset: 12px`) so no background strip can appear between the card and its shadow.

### Design-System & Motion Exceptions (Sonner)
Toasts use `sonner`'s built-in `richColors` structure (`error` overridden with Cardis `danger`, `danger-soft`, and `danger-border` tokens plus the Phosphor `Warning` fill icon), but intentionally retain Sonner's default font, layout padding, duration, and CSS animations — this is an explicit, documented exception to both the Cardis typography/layout rules and motion system (`?motion=slow` does not apply to toasts). Sonner handles collapsed stacking, hover-expand, hover-pause, swipe-to-dismiss, and `@media (prefers-reduced-motion)` natively inside its own stylesheet.

### Reviewing Motion with `?motion=slow`
In development (`process.env.NODE_ENV === "development"`), append `?motion=slow` to any route URL (for example `/editor?motion=slow` or `/design-system?motion=slow`). `useMotionTimeScale()` scales durations by `5x` and slows springs in `scaleSpring()` (`stiffness / 25`, `damping / 5`) so every frame can be inspected. In production builds, the switch is compiled/guarded to a `1x` no-op.

### Recipes
- **Adding a new tab group:** Use `<Tabs><TabsList variant="pills" | "segmented"><TabsTrigger ... /></TabsList></Tabs>` from [tabs.tsx](file:///c:/Users/User/Documents/Cardis/src/components/ui/tabs.tsx). Each `Tabs` instance generates a unique React `useId()` scope for `LayoutGroup` and `layoutId`, so multiple tab bars on one page never share indicators.
- **Adding a new flipping card:** Wrap `<FlipCard side={side} front={...} back={...} />` directly (or inside `<MagneticCard>`) so both faces remain mounted with no `overflow: hidden` between the `preserve-3d` rotator and its faces; keep corner-radius clipping on each face (`radiusClassName`).
- **Adding a tooltip:** Wrap the single trigger element with `<Tooltip content="...">{trigger}</Tooltip>` (or pass `title`, `description`, `shortcut`, `side`, `align`, `disabled`). If the trigger is icon-only, keep `aria-label` on the button; if the trigger is disabled, keep it in a focusable wrapper. Do not mount extra `<TooltipProvider>` wrappers inside pages.

