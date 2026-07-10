# UI Asset Manifest

## Purpose

This document defines the formal asset package needed to turn the five reference UI comps in `/docs/reference` into a maintainable Phaser UI. The comps are visual targets, not a complete layered asset set.

All production assets must be original and project-owned. Do not cut, trace, crop, import, or reuse pixels from external screenshots, videos, or reference games. The full-screen templates listed below may be used only as temporary prototype guides/backgrounds while the UI is being rebuilt as components.

Reference design size: `941 x 1672`.

## Asset Count

- Asset categories: `11`
- Explicit asset files in this manifest: `83`
- Core dynamic gameplay piece files: `33`
  - Ingredient pieces: `24`
  - Special pieces: `5`
  - Next-row ghost bars: `4`

## Source Rules

- `template` assets can be whole-page, project-owned reference renders for fast visual lock-in only.
- `opaque background` assets can be generated as full-scene art, but interactive UI must sit above them.
- `transparent PNG` assets should be generated or illustrated as independent, project-owned layers.
- `9-slice` assets must be authored as reusable panels/buttons, not cropped from flattened UI comps.
- `procedural placeholder` means Phaser Graphics can temporarily draw the asset during MVP.
- Ingredient pieces must be single horizontal strip assets for each `length`, not repeated single-cell icons.
- Never cut individual mascot, ingredient, icon, button, panel, modal, or reward pixels out of the reference PNG files.

## Screen Templates

These may be used to quickly lock style, composition, and color while component assets are being produced. They are not the long-term final implementation path because gameplay, counters, buttons, modals, board pieces, and previews must be dynamic.

| Asset | Type | Intended Use | Long-Term Role |
|---|---|---|---|
| `home_template.png` | full-screen template | Temporary home background/style guide | Replace with componentized home UI |
| `gameplay_template.png` | full-screen template | Temporary gameplay visual guide | Replace board/HUD with dynamic components |
| `reward_template.png` | full-screen template | Temporary reward overlay guide | Replace modal/buttons/reward cards |
| `pause_template.png` | full-screen template | Temporary pause overlay guide | Replace modal/buttons/toggles |
| `result_template.png` | full-screen template | Temporary result page guide | Replace result stats/rewards/buttons |

## Backgrounds

| Asset | Type | Intended Use | Can Be Static? |
|---|---|---|---|
| `home_bg.png` | opaque background | Home street/stall atmosphere behind all home UI | Yes |
| `gameplay_bg.png` | opaque background | Gameplay scene behind HUD, board, and modals | Yes |
| `stall_bg.png` | opaque background | Grill counter / stall layer used behind mascot and panels | Yes |
| `board_area_bg.png` | opaque or transparent composite | Wood surface behind board and next preview strip | Mostly static |

## Mascot

Mascot assets should be transparent PNGs with enough empty padding for small idle motion. They must be original drawings; do not crop the dog from the flattened comps.

| Asset | Type | Intended Use | Dynamic Notes |
|---|---|---|---|
| `dog_chef_home.png` | transparent PNG | Home hero mascot | Optional idle bounce/blink |
| `dog_chef_gameplay.png` | transparent PNG | Gameplay top mascot area | Optional small wave/idle |
| `dog_chef_reward.png` | transparent PNG | Reward modal celebration | Optional glow layer behind |
| `dog_chef_result.png` | transparent PNG | Result page encouragement | Optional expression variant |

## Logo

| Asset | Type | Intended Use | Notes |
|---|---|---|---|
| `logo_barbecue_master.png` | transparent PNG | Main title treatment on home/gameplay/result | Original typography; do not copy external game title art |

## UI Panels / 9-slice

These are reusable UI materials and should be authored as clean 9-slice PNGs with transparent corners where appropriate. They should match the reference language: chunky wood, cream cards, red ribbons, gold/green buttons, warm shadows, and thick outlines.

| Asset | Type | Intended Use | Temporary Phaser Graphics Fallback |
|---|---|---|---|
| `wood_panel_9slice.png` | 9-slice | Large wooden containers, bottom nav, board base | Yes |
| `cream_card_9slice.png` | 9-slice | Status cards, task cards, stat panels | Yes |
| `red_ribbon_9slice.png` | 9-slice | Titles, badges, result/reward ribbons | Yes |
| `gold_button_9slice.png` | 9-slice | Primary buttons: start, continue, replay | Yes |
| `green_button_9slice.png` | 9-slice | Positive buttons: claim, home/confirm | Yes |
| `round_icon_button.png` | transparent PNG or 9-slice | Circular top/function buttons | Yes |
| `modal_panel_9slice.png` | 9-slice | Reward and pause modal body | Yes |
| `progress_bar_bg.png` | 9-slice or fixed PNG | Task progress background | Yes |
| `progress_bar_fill.png` | 9-slice or fixed PNG | Task progress fill | Yes |
| `energy_bar_bg.png` | 9-slice or fixed PNG | Energy panel/bar background | Yes |
| `energy_bar_fill.png` | 9-slice or fixed PNG | Energy fill | Yes |

## Icons

Icons should be original, transparent PNGs with a consistent chunky outlined style. They may be prototyped with text symbols or Phaser Graphics, but production should use owned icon art.

| Asset | Intended Use | Dynamic / Click Notes |
|---|---|---|
| `coin_icon.png` | Currency pill, reward cards | Dynamic counter companion |
| `energy_icon.png` | Energy pill, move cost, reward cards | Dynamic counter companion |
| `leaderboard_icon.png` | Top/side function button | Clickable |
| `settings_icon.png` | Top/home settings | Clickable |
| `more_icon.png` | Top more/options button | Clickable |
| `gift_icon.png` | Home event/reward side button | Clickable, badge-ready |
| `mail_icon.png` | Home mail side button | Clickable, badge-ready |
| `shop_icon.png` | Shop/nav button | Clickable |
| `task_icon.png` | Daily task and task panel | Clickable/task state |
| `album_icon.png` | Album/collection button | Clickable |
| `furnace_icon.png` | Furnace upgrade/nav button | Clickable |
| `chef_icon.png` | Chef nav button | Clickable |
| `backpack_icon.png` | Backpack nav button | Clickable |
| `brush_tool_icon.png` | Sweep/brush-style tool | Clickable charge badge |
| `tongs_tool_icon.png` | Tongs/split-style tool | Clickable charge badge |

## Board

The board must remain dynamic. The frame/cells may use image assets, but occupancy, drag state, highlights, row clear flashes, gravity, and next preview must be driven from board data.

| Asset | Type | Intended Use | Dynamic Notes |
|---|---|---|---|
| `board_frame.png` | transparent or opaque PNG | Wooden 8x10 board frame | Static frame over/under grid |
| `cell_bg.png` | tileable PNG | Cream grid cell background | Repeated 8x10 |
| `cell_highlight.png` | transparent PNG | Hover/selected cell feedback | Dynamic |
| `valid_drop_highlight.png` | transparent PNG | Legal drag target cells | Dynamic |
| `invalid_highlight.png` | transparent PNG | Invalid release warning | Dynamic |

## Ingredient Pieces

These are the most important gameplay assets. Each file represents one complete horizontal piece at that logical length. A `len4` asset is one strip occupying four cells, not four repeated `len1` icons.

Recommended properties:

- Transparent PNG.
- Sized to align to the board cell metric for length `1 | 2 | 3 | 4`.
- Includes internal garnish/texture but reads as one continuous piece.
- Has enough outline/shadow to remain readable over cream cells.
- Has no copied food art, copied skewer art, or cropped reference pixels.

| Kind | Length Assets |
|---|---|
| sausage | `sausage_len1.png`, `sausage_len2.png`, `sausage_len3.png`, `sausage_len4.png` |
| corn | `corn_len1.png`, `corn_len2.png`, `corn_len3.png`, `corn_len4.png` |
| pepper | `pepper_len1.png`, `pepper_len2.png`, `pepper_len3.png`, `pepper_len4.png` |
| mushroom | `mushroom_len1.png`, `mushroom_len2.png`, `mushroom_len3.png`, `mushroom_len4.png` |
| meat | `meat_len1.png`, `meat_len2.png`, `meat_len3.png`, `meat_len4.png` |
| tofu | `tofu_len1.png`, `tofu_len2.png`, `tofu_len3.png`, `tofu_len4.png` |

## Special Pieces

| Asset | Type | Intended Use | Dynamic Notes |
|---|---|---|---|
| `token_len1.png` | transparent PNG | Collectable resource token, one cell only | Non-draggable by default |
| `hard_len1.png` | transparent PNG | Hard piece length 1 | Immune to tools, clearable by full row |
| `hard_len2.png` | transparent PNG | Hard piece length 2 | Immune to tools, clearable by full row |
| `hard_len3.png` | transparent PNG | Hard piece length 3 | Immune to tools, clearable by full row |
| `hard_len4.png` | transparent PNG | Hard piece length 4 | Immune to tools, clearable by full row |

## Next Row Preview

These assets are ghost bars, not ingredient icons. They should hide exact ingredient kind and only communicate `col` and `length`.

| Asset | Type | Intended Use | Dynamic Notes |
|---|---|---|---|
| `ghost_len1.png` | transparent PNG | Next-row preview length 1 | Positioned by incoming `col` |
| `ghost_len2.png` | transparent PNG | Next-row preview length 2 | Positioned by incoming `col` |
| `ghost_len3.png` | transparent PNG | Next-row preview length 3 | Positioned by incoming `col` |
| `ghost_len4.png` | transparent PNG | Next-row preview length 4 | Positioned by incoming `col` |

## FX

FX assets can be mixed with Phaser Graphics/tweens. They should support short, state-driven feedback rather than decorative page choreography.

| Asset | Type | Intended Use | Dynamic Notes |
|---|---|---|---|
| `score_popup_bg.png` | transparent PNG or 9-slice | Score gain / combo text backing | Dynamic text over it |
| `combo_ribbon.png` | transparent PNG or 9-slice | Multi-row clear feedback | Dynamic text over it |
| `sparkle.png` | transparent PNG sprite | Reward/resource/score sparkle | Can be particle texture |
| `row_clear_flash.png` | transparent PNG | Full-row clear flash | Repeated across cleared rows |
| `reward_glow.png` | transparent PNG | Reward modal glow | Animated alpha/scale |

## Implementation Recommendations

### Pages That Can Temporarily Use Full PNG Templates

- `home_template.png`: acceptable short-term to preserve composition while start/navigation hit areas are rebuilt above it.
- `gameplay_template.png`: acceptable only as a non-interactive visual guide. The board, pieces, HUD values, tools, next preview, feedback, and bottom buttons must be dynamic overlays.
- `reward_template.png`: acceptable as a quick darkened-backdrop guide, but claim/continue buttons and rewards must be dynamic.
- `pause_template.png`: acceptable for a short visual lock pass, but toggles, close, continue, restart, and home buttons must be dynamic.
- `result_template.png`: acceptable for a one-pass layout guide, but score/stat/reward/rank values and buttons must be dynamic.

### Pages That Must Be Componentized

- Gameplay screen: board, pieces, next preview, top HUD, stats card, task/energy panels, tool buttons, bottom buttons, and floating feedback.
- Pause modal: modal panel, title plate, close button, continue/restart/home buttons, SFX/music toggles.
- Reward modal: reward cards, claim button, continue button, glow/mascot overlay.
- Result page: final score, stats row, collected ingredient row, reward row, rank panel, replay/home/share buttons.

### Assets That Need AI-Generated or Illustrated Transparent PNGs

- All mascot variants.
- `logo_barbecue_master.png`.
- All icon files.
- All ingredient pieces and special pieces.
- All next-row ghost bars if the procedural version is not expressive enough.
- FX textures such as sparkle, row clear flash, reward glow, combo ribbon.

### Assets Phaser Graphics Can Temporarily Replace

- `wood_panel_9slice.png`
- `cream_card_9slice.png`
- `red_ribbon_9slice.png`
- `gold_button_9slice.png`
- `green_button_9slice.png`
- `round_icon_button.png`
- progress and energy bars
- board cells and highlights
- ghost bars
- simple score popup backgrounds

### Assets That Must Never Be Directly Cropped From Screenshots

- Mascot heads/bodies or expressions.
- Logo/title lettering.
- Ingredient pieces.
- Icons.
- Buttons.
- 9-slice panels.
- Reward cards.
- Pause modal elements.
- Board frame/cell textures.
- Any item/reward/rank badge art.

## Suggested Folder Layout

```txt
public/assets/ui/
  templates/
  backgrounds/
  mascot/
  logo/
  panels/
  icons/
  board/
  pieces/
  preview/
  fx/
```

The code should load these through Phaser's preload step, with a manifest key matching each filename without extension.
