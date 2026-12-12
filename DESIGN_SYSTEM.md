# Cardis Design System

## Purpose
The Cardis design system provides a single source of truth for colors, typography, spacing, radii, shadows, borders, layout dimensions, icons, and UI primitives used across the Cardis web application. Every token is extracted directly from the Paper design file (`Sincere unicorn` → `Screen 01 - Edit card - Information`, `1440 × 720`).

---

## Token Naming Convention
All tokens are named by **semantic role**, never by visual appearance or raw value:
- **Use:** `canvas`, `surface`, `surface-subtle`, `surface-muted`, `secondary`, `surface-disabled`, `border`, `border-subtle`, `text`, `text-muted`, `primary`, `primary-foreground`, `brand-accent`, `brand-accent-soft`, `brand-accent-foreground`, `avatar-bg`, `danger`.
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
- **Component variants:** Variations (such as `Button` `primary` / `secondary` / `accent` / `ghost` / `dropdown` or `TabsList` `pills` / `segmented`) live inside the primitive components via `cva`, not as ad-hoc inline overrides.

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
- **Preview panel (`Frame 1171277360`):** `flex-direction: column` with `justify-content: space-between` (vertical; Paper reports a resolved `gap: 50` at 720px height).
- **Preview top row (`Frame`, `Front | Back` on left, `Download` on right):** `flex-direction: row` with `justify-content: space-between` (horizontal; Paper reports a resolved `gap: 480` at 720px width).
- **Edit panel (`Frame 1171277359`):** `flex-direction: column` with `justify-content: space-between` and `40px` (`space-10`) minimum gap between the form stack and footer button.
- **Sidebar (`Frame 1171277221`):** `flex-direction: column` with `justify-content: space-between` (nav links pinned top, user profile pinned bottom).
- **Workspace top bar (`Frame 1171277366`):** `flex-direction: row` with `justify-content: space-between` (card title/edit button left, `Get pro` + `What's new?` right).
- **Edit panel header (`Frame 1171277368`):** `flex-direction: row` with `justify-content: space-between` (`Edit card` title left, help icon right).
- **Toggleable field `Label` rows (`Website`, `Phone Number`, `Email address`):** `flex-direction: row` with `justify-content: space-between` (label left, `Switch` right).
