# TEMPO design language (extracted from `reference-design.html`)

Use ONLY the design language of `reference-design.html` (visual style, tokens, component shapes).
Ignore its content, screens and data: it is an old version of the product.
The final approved UX/UI may replace this later, so ALL values below live in ONE theme file
(`mobile/src/theme/tokens.ts`). Components must never contain raw hex values, raw font sizes or raw radii.

## Mode
Dark only (v1). Direction: RTL. Language: Persian. Font: Vazirmatn (bundled locally, weights 400/500/700).

## Colors
| Token | Hex | Use |
|---|---|---|
| page | #06130E | app background |
| surface | #0D261E | cards, grouped lists |
| elevated | #0A1D16 | tiles, bottom navigation, camera badge |
| hairline | #1F3F34 | 1px borders and row dividers |
| strong | #2E5B4A | stronger borders, active tile border |
| white | #FFFFFF | primary text |
| muted | #A9C7B8 | secondary text, units |
| subtle | #7FA894 | captions, dates, chevrons, inactive nav |
| mint | #BCEFD3 | accent, links, active icon/text |
| onMint | #06130E | text/icon on mint fill |
| mintSoft | #14392D | active tile / active tab background |
| amber | #E8C27A | warning |
| danger | #E58B8B | danger/negative value |

Status colors for numbers: good = mint, warn = amber, danger = danger, neutral = muted.

## Typography (Vazirmatn)
| Role | Size / line-height | Weight |
|---|---|---|
| H1 / greeting | 28 / 1.4 | 700 |
| Hero number | 40 / 1.1 | 700 |
| Profile name | 22 / 1.5 | 700 |
| Value number | 20 / 1.2 | 700 |
| H2 section title | 18 / 1.5 | 700 |
| Row name | 16 / 1.45 | 500 |
| Body small / button | 14 | 500 |
| Caption, unit, status pill, action link | 13 / 1.45 | 400-500 |
| Note | 11-12 / 1.6 | 400 |
| Bottom-nav label | 10 / 1.2 | 400 |

## Shape and spacing
- Radius: card/group 16, tile/nav-item 12, pill/status/avatar/FAB 999.
- Screen padding: 20. Section gap: 32. Row min-height: 64, row padding 12x16, gap 10.
- Tile: 40x40, radius 12, 1px hairline border, elevated background; active tile uses mintSoft bg + strong border + mint icon.
- Group: surface bg, 1px hairline border, radius 16, rows separated by 1px hairline.
- Metric grid: 2 columns, cells min-height 82, padding 12, hairline dividers.
- Status pill: height 24, radius 999, 1px hairline border, 6px colored dot (mint/amber/subtle) + 13px muted text.
- Primary action (FAB): 56x56 circle, mint fill, onMint glyph.
- Bottom navigation: floating, bottom 14, side margins 16, height 68, padding 6, radius 16, elevated bg, 1px hairline,
  five items; active item = mintSoft background + mint color; icon 19-20px, label 10px.
- Icons: 20px outline, stroke 1.75, round caps/joins, currentColor (use a single outline icon set).
- Numbers with units: value and unit are laid out LTR (number then unit) inside an RTL row; units are muted 13px.
- Mini sparkline in metric rows: 48x20, stroke 1.5, mint.
- Section header row: title (h2) on the start side, mint 13px action link on the end side.
- Scroll areas: hide scrollbars.
