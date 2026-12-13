# Cardis Template Authoring Guide

Templates in Cardis are declarative data structures validated at development startup by `TemplateSchema` ([template-schema.ts](file:///c:/Users/User/Documents/Cardis/src/lib/template-schema.ts)) and resolved purely against a `CardDesign` without mutating template defaults ([resolve-card.ts](file:///c:/Users/User/Documents/Cardis/src/lib/resolve-card.ts)).

For app UI tokens, editor chrome, and motion rules, see [DESIGN_SYSTEM.md](file:///c:/Users/User/Documents/Cardis/DESIGN_SYSTEM.md).

---

## 1. Declaring Color Roles

Every template declares an ordered `colors` array of color roles. Do not confuse template **color roles** with app UI design-system tokens.

### Standard Role Vocabulary
Prefer the standard role IDs and user-facing labels first so user color choices carry over cleanly and the Colors tab displays consistent names across templates:

| Role ID | Standard Label | Intended Role |
| --- | --- | --- |
| `background` | `Background Color` | Base card background fill (default target of side backgrounds and link `over`) |
| `foreground` | `Primary Text` | Primary readable text, logos, and foreground icons |
| `accent` | `Primary Color` | High-emphasis brand highlight, patterns, or focal badges |
| `foregroundMuted` | `Secondary Text` | Secondary text, subtle dividers, or secondary vector details |
| `surface` | `Surface Color` | Elevated panel or container shape fill sitting on `background` |
| `accentSecondary` | `Secondary Color` | Optional supporting accent color when two distinct accents are needed |

Templates may also declare custom domain-specific role IDs (such as `highlight` or `stroke`) alongside the standard vocabulary.

### Role Suggestions (`suggestions`)
- Every color role (independent or linked) accepts an optional `suggestions` array of up to **5** `#RGB` or `#RRGGBB` hex colors shown as quick swatches for that role in the Colors tab.
- `TemplateSchema` validates that `suggestions.length <= 5` and every entry is a valid hex color.
- When `suggestions` is omitted (as in `moverr-01`), the Colors tab falls back to `DEFAULT_COLOR_SUGGESTIONS` (Paper's 5 preset swatches defined in one place).

### How the Colors Tab Works
- **Generated from declared roles:** The Colors tab renders one section per declared role in `template.colors` declaration order (never showing sections for undeclared roles). If `template.palettes` is defined, a Palettes row renders at the top.
- **Linked role behavior:** Linked roles follow their `link.to` target (and `link.over` when `opacity < 1`) dynamically and show a **Link** icon (`bold`) with explanatory tooltip and muted hex input text. Picking a preset swatch (highlighted with a ring when matched; the rainbow `"Custom color"` button opens the popover and never shows a selection ring), picking via the rainbow popover, or typing a custom hex overrides and unlinks the role (changing the header icon to **LinkBreak**, which calls `resetColor(roleId)` on click to relink).
- **Legibility feedback (header indicator vs. toast):** All non-decorative active contrast issues (`< 3:1` on visible text, tinted artwork, or filled shapes) display a `danger`-colored (`#DC2626`) `Warning` (`fill`) indicator with tooltip in the affected role's section header. Separately, completed picks (`swatch`, settled/Enter/blur `hex`, picker release, `resetColor`, relink, or `applyPalette`) emit non-blocking single-line `toast.error` notices (`"{text role label} may be hard to read on {against label}."`, up to 2 per pick; `"{N} more color pairs may be hard to read."` on the 2nd when >2 pairs fail) only for visible **text** legibility issues involving the picked role (directly or via active links).
- **"Not used" state:** A role is marked `"Not used"` when `isRoleUsed(template, design, roleId)` returns `false` — meaning no side background (`front.background` / `back.background`) and no visible non-QR layer (toggled ON, non-empty text, inside visible stacks) references it directly or through an active link chain. Empty or whitespace-only text layers and toggled-off layers/stacks do not count as active usage (`getRoleDormantUsage` supplies the layer label and `"toggled off"` / `"empty text"` reason shown in the hover & keyboard-focus tooltip). Unused sections dim smoothly while remaining editable.

### Independent vs. Linked Roles
Every entry in `colors` has `id`, `label`, optional `group` (for organizing controls in the future Colors panel), and **either** `default` or `link` (never both):

- **Independent role:** `{ id: "foreground", label: "Foreground", group: "Text", default: "#FFFFFF" }`
  - `default` must be a valid `#RGB` or `#RRGGBB` hex color (normalized internally to uppercase `#RRGGBB`, no alpha).
- **Linked role:** `{ id: "foregroundMuted", label: "Muted Text", group: "Text", link: { to: "foreground", opacity: 0.7, over: "background" } }`
  - `to`: target role ID this color derives from.
  - `opacity` (`0..1`, default `1`): opacity `1` equals `to` directly; `opacity < 1` RGB-blends `to` toward `over`.
  - `over` (default `"background"`): backing role blended against when `opacity < 1`.
  - Rules enforced by `TemplateSchema`: unique `id`s, all targets exist, zero cycles across `to`/`over`, and max link depth `<= 3`.
  - Setting a custom hex via `setColor(roleId, hex)` unlinks a linked role (`"custom"` state); `resetColor(roleId)` removes the override and relinks it (`"linked"` state).

---

## 2. Layer Types

All layers live on `sides.front.layers` or `sides.back.layers` (bottom-to-top paint order).

### Common Fields (Every Layer)
- `id`: unique camelCase identifier (stable across versions because `CardDesign` keys overrides by `layer.id`).
- `label`: human-readable label displayed in the editor.
- `visible`: default visibility boolean.
- `toggleable`: whether the user can toggle the layer on/off.
- `decorative?: boolean`: exempts visual-only flourishes (e.g., low-contrast background patterns or dividers) from WCAG 3:1 contrast checks.
- `contrastAgainst?: ColorRoleId`: overrides the backing role used when checking contrast (defaults to the side's `background` role).
- `position` (top-level layers only): `{ x, y, width?, height?, anchor: "top-left" | "top-right" | "bottom-left" | "bottom-right" }`.

### 1. `"text"`
- Properties: `content`, `fontFamily` (`"Inter"` or `"Inter Tight"`), `fontWeight`, `fontSize`, `lineHeight` (multiplier), `letterSpacing`, `align` (`"left" | "center" | "right"`), `color` (role ID), `overflow` (`"wrap" | "shrink"`), `maxWidth?`, `minFontSize?`, `maxLength?`, `maxLines?`.
- **Empty text rule:** resolved text that is empty or whitespace-only hides cleanly without leaving flex gaps.
- **`maxLength` & `maxLines`:**
  - Set `maxLength` on every user-editable text layer so both `<Input maxLength={...} />` and the Zustand store (`setText`) clamp long inputs/pastes.
  - Use `overflow: "wrap"` + `maxLines` (with `minFontSize`) for multi-line titles/names; `TextLayer` shrinks down to `minFontSize` and clamps with `...` at `maxLines`.
  - Use `overflow: "shrink"` + `maxWidth` + `minFontSize` for single-line contact rows; `TextLayer` shrinks down to `minFontSize` and truncates with `...` at `maxWidth`.

### 2. `"artwork"` (Single `tint` & Multi-Slot `tints`)
- Properties: `src` (asset key registered in `INLINE_SVG_ASSETS`), `width`, `height`, `tint?: ColorRoleId`, `tints?: Record<string, ColorRoleId>`, `replaceable?: { fit: "contain" | "cover", box?: Box }`.
- **Single-slot `tint`:** sets CSS `color` on the wrapper; inline SVG shapes with `fill="currentColor"` or `stroke="currentColor"` follow that role.
- **Multi-slot `tints`:** maps arbitrary SVG slot names (e.g., `{ main: "foreground", detail: "foregroundMuted" }`) to color roles. `ArtworkLayer` exposes each slot as `--card-slot-<slotName>`.
- **Preparing a multi-slot SVG:**
  1. Export a clean SVG whose `viewBox` matches the artwork bounding box (`width="100%" height="100%" style="display:block"`).
  2. Replace fixed hex fills/strokes with `var(--card-slot-<slotName>, currentColor)` so each region follows its assigned role and falls back gracefully if used with single `tint`.
  3. Add the SVG file under `public/templates/<template-id>/` and register its inline markup in [inline-svg-assets.ts](file:///c:/Users/User/Documents/Cardis/src/templates/inline-svg-assets.ts).
  4. When a user uploads a custom raster/SVG replacement image (`design.assets[layer.id]`), `resolveCard` clears both `tint` and `tints` automatically.

### 3. `"shape"`
- Properties: `shape: "rect" | "ellipse" | "line"`, `width`, `height` (`height > 0` for `rect`/`ellipse`; stroke thickness handles `line`), `fill?: ColorRoleId`, `stroke?: ColorRoleId`, `strokeWidth?: number`, `radius?: number` (`rect` only), `opacity?: number` (`0..1`).
- Rendered crisp at design units via inline `<svg>` in [ShapeLayer.tsx](file:///c:/Users/User/Documents/Cardis/src/components/card/ShapeLayer.tsx), usable both top-level and inside `stack` containers.
- Note: contrast checks inspect shapes with a `fill`; mark pure structural panels or dividers `decorative: true` when they sit intentionally close to `background` (and set `contrastAgainst` on text/icons placed on top of a filled shape!).

### 4. `"qr"`
- Properties: `value`, `size`, `foreground` (role ID), `background` (role ID or `"transparent"`), `margin` (quiet-zone modules).
- Generated synchronously as vector SVG via `qrcode`. QR layers are excluded from general role-usage (`getRoleUsage`) and contrast checks.

### 5. `"stack"`
- Flex container (`direction: "row" | "column"`, `gap`, `align: "start" | "center" | "end"`, `justify: "start" | "between" | "end"`, `children: Layer[]`).
- Hidden or empty children are omitted cleanly so remaining siblings reflow without dead gaps; a stack with zero visible children collapses completely.

---

## 3. Palettes & Cross-Template Color Carryover

- Templates may define optional `palettes`: `{ id, name, colors: Record<ColorRoleId, HexColor> }[]`.
- Every palette must define **every independent (non-linked) role** declared by the template. Linked roles may be omitted so they keep following their link rules dynamically.
- Calling `applyPalette(paletteId)` clears prior color overrides, omits values equal to independent defaults, keeps omitted linked roles linked, and writes only differing overrides.
- `getActivePalette(template, design)` compares resolved hex values across all declared roles and returns the matching palette `id` (or `null`).
- **Cross-template carryover:** `CardDesign.colors` stores `{ [roleId]: hex }` by role name. Unknown role keys are ignored when rendering a template that does not declare them, and **preserved** on load/save (never deleted) so switching back restores them seamlessly. Using standard role names (`background`, `foreground`, `accent`, `foregroundMuted`, `surface`, `accentSecondary`) lets user color choices carry across templates automatically.

---

## 4. Naming Conventions

- **Template IDs:** lowercase kebab-case with numeric/semantic suffix (e.g., `moverr-01`, `studio-02`).
- **Role IDs:** camelCase matching the standard vocabulary first (`background`, `foreground`, `accent`, `foregroundMuted`, `surface`, `accentSecondary`).
- **Layer IDs:** concise camelCase names (`fullName`, `title`, `surfacePanel`, `logoMark`, `contactBlock`, `qr`). Keep semantic layer IDs consistent across templates so text overrides also transfer cleanly.
- **Asset folder:** `public/templates/<template-id>/<asset>.svg` registered in `INLINE_SVG_ASSETS` for immediate first-paint inline SVG rendering.

---

## 5. Checklist for Adding a New Template

- [ ] Define `id`, `name`, `version: 1`, `size: { width: 595, height: 340 }`, `cornerRadius: 8`.
- [ ] Declare ordered `colors` using the standard vocabulary, `group` labels, and `<= 3`-hop acyclic `link` chains.
- [ ] Export/inline SVG assets into `public/templates/<id>/` and `INLINE_SVG_ASSETS` (using `currentColor` or `var(--card-slot-*, currentColor)`).
- [ ] Set `maxLength` on every text field, `maxLines`/`minFontSize` or `maxWidth`/`minFontSize` for fitting, and concise editor `label`s.
- [ ] Set `decorative: true` on non-text/non-UI pattern swirls, dividers, or container shapes; set `contrastAgainst` on text/icons placed over a `surface` shape.
- [ ] Define `palettes` covering all independent roles (omitting linked roles unless a custom fixed shade is desired).
- [ ] Register the template in `src/templates/index.ts` (development validation runs `TemplateSchema.safeParse` automatically).
- [ ] Run `pnpm test`, `pnpm exec tsc --noEmit`, `pnpm lint`, `pnpm check:ui-hardcoded`, and `pnpm build` to verify validation and rendering.
