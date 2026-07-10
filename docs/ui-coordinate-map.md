# UI Coordinate Map

## Coordinate System

- Reference design size: `941 x 1672`.
- Actual reference PNG sizes:
  - `docs/reference/ui-01-gameplay.png`: `941 x 1672`
  - `docs/reference/ui-02-home.png`: `941 x 1672`
  - `docs/reference/ui-03-reward.png`: `941 x 1672`
  - `docs/reference/ui-04-pause.png`: `941 x 1672`
  - `docs/reference/ui-05-result.png`: `941 x 1672`
- Origin: top-left.
- Units: design pixels.
- Runtime scale:

```ts
const scaleX = runtimeWidth / 941;
const scaleY = runtimeHeight / 1672;
```

Coordinates below are implementation rectangles based on visual inspection of the five comps. Treat them as first-pass layout anchors; after assets are generated, tune by 2-12 px where needed.

## Reference Naming Note

The current filenames appear semantically inverted for the last two states:

- `ui-03-reward.png` visually depicts the challenge-end/result settlement page.
- `ui-05-result.png` visually depicts the task-complete reward modal.

The maps below are organized by screen purpose, and each section records the source file used.

## Home

Source file: `docs/reference/ui-02-home.png`

| Area | x | y | width | height | Anchor | Use | Dynamic | Click Hotspot |
|---|---:|---:|---:|---:|---|---|---|---|
| top profile | 22 | 18 | 332 | 116 | top-left | Avatar, name, rank, level badge | yes | yes |
| currency | 386 | 34 | 232 | 62 | top-left | Coin balance and add button | yes | yes |
| energy | 671 | 33 | 255 | 103 | top-left | Energy value, add button, recovery timer | yes | yes |
| logo | 180 | 148 | 590 | 272 | top-center | Main title treatment and ribbon | no | no |
| mascot | 38 | 462 | 494 | 550 | top-left | Home hero dog chef and grill counter | optional | no |
| continue card | 511 | 704 | 407 | 350 | top-left | Current level card, score, pass rewards | yes | yes |
| start button | 217 | 1086 | 532 | 172 | top-center | Primary start action and energy cost | yes | yes |
| daily task | 63 | 1285 | 282 | 177 | top-left | Daily task card | yes | yes |
| album | 360 | 1286 | 274 | 176 | top-left | Album / ingredient collection card | yes | yes |
| settings | 650 | 1284 | 277 | 177 | top-left | Settings card | yes | yes |
| shop | 17 | 1515 | 226 | 139 | top-left | Bottom shop tab | yes | yes |
| furnace upgrade | 244 | 1513 | 235 | 141 | top-left | Furnace upgrade tab | yes | yes |
| chef | 478 | 1515 | 232 | 139 | top-left | Chef tab | yes | yes |
| backpack | 705 | 1512 | 221 | 143 | top-left | Backpack tab | yes | yes |
| side buttons | 807 | 150 | 114 | 390 | top-left | Event, leaderboard, mail vertical shortcuts | yes | yes |

## Gameplay

Source file: `docs/reference/ui-01-gameplay.png`

| Area | x | y | width | height | Anchor | Use | Dynamic | Click Hotspot |
|---|---:|---:|---:|---:|---|---|---|---|
| top title | 27 | 20 | 350 | 106 | top-left | Game title/logo | no | no |
| currency | 423 | 35 | 225 | 60 | top-left | Coin balance and add button | yes | yes |
| function buttons | 681 | 16 | 242 | 116 | top-left | Leaderboard, settings, more | yes | yes |
| mascot area | 27 | 126 | 335 | 394 | top-left | Gameplay dog chef / grill scene | optional | no |
| target score bubble | 353 | 206 | 259 | 130 | top-left | Target score display | yes | no |
| stats card | 655 | 121 | 268 | 410 | top-left | Level, rank, multiplier, current score | yes | optional |
| task panel | 19 | 519 | 319 | 160 | top-left | Task target and progress | yes | optional |
| energy panel | 348 | 545 | 290 | 132 | top-left | Energy value, timer/add control | yes | yes |
| tool buttons | 640 | 551 | 283 | 132 | top-left | Two tool buttons with charge badges | yes | yes |
| board rect | 77 | 731 | 818 | 694 | top-left | Playable 8x10 grid cells and pieces | yes | yes |
| board frame | 17 | 691 | 908 | 767 | top-left | Wooden board frame and row/col labels | no | no |
| next preview rect | 18 | 1469 | 907 | 112 | top-left | Next incoming bottom row ghost bars | yes | no |
| back button | 29 | 1575 | 107 | 89 | bottom-left | Return/home action | yes | yes |
| shop button | 797 | 1574 | 108 | 91 | bottom-right | Shop/navigation action | yes | yes |
| floating feedback layer | 77 | 731 | 818 | 694 | top-left | Score popups, combo ribbon, clear flashes | yes | no |

### Gameplay Grid Metrics

Use these values as a first pass for mapping board coordinates:

| Metric | Value |
|---|---:|
| grid x | 77 |
| grid y | 731 |
| grid width | 818 |
| grid height | 694 |
| columns | 8 |
| rows | 10 |
| cell width | 102.25 |
| cell height | 69.4 |

The visual comp uses a taller-than-wide cell rectangle. If the final implementation chooses square cells for logic clarity, keep the outer board/preview placement and adjust piece art to the chosen cell metric.

## Reward

Screen purpose: task-complete reward modal.

Source file: `docs/reference/ui-05-result.png`

| Area | x | y | width | height | Anchor | Use | Dynamic | Click Hotspot |
|---|---:|---:|---:|---:|---|---|---|---|
| modal rect | 165 | 452 | 612 | 873 | center | Task-complete reward modal body, title ribbon, reward cards | yes | no |
| claim button | 226 | 1118 | 225 | 82 | top-left | Claim reward | yes | yes |
| continue button | 492 | 1118 | 225 | 82 | top-left | Continue playing | yes | yes |

Recommended overlay region:

| Area | x | y | width | height | Anchor | Use | Dynamic | Click Hotspot |
|---|---:|---:|---:|---:|---|---|---|---|
| dimmed gameplay backdrop | 0 | 0 | 941 | 1672 | top-left | Darkened gameplay state behind reward | yes | no |
| reward mascot/ribbon cap | 250 | 414 | 456 | 265 | top-center | Mascot, glow, large task-complete ribbon | yes | no |

## Pause

Source file: `docs/reference/ui-04-pause.png`

| Area | x | y | width | height | Anchor | Use | Dynamic | Click Hotspot |
|---|---:|---:|---:|---:|---|---|---|---|
| modal rect | 157 | 285 | 629 | 1093 | center | Pause modal panel, title plate, illustration, controls | yes | no |
| continue button | 230 | 758 | 479 | 99 | top-left | Resume game primary button | yes | yes |
| restart button | 230 | 878 | 479 | 99 | top-left | Restart current game | yes | yes |
| sfx toggle | 230 | 997 | 479 | 83 | top-left | Sound effects on/off row | yes | yes |
| music toggle | 230 | 1088 | 479 | 83 | top-left | Music on/off row | yes | yes |
| home button | 230 | 1193 | 479 | 99 | top-left | Return to home/menu | yes | yes |
| close button | 706 | 292 | 83 | 86 | center | Close modal / resume | yes | yes |

Recommended overlay region:

| Area | x | y | width | height | Anchor | Use | Dynamic | Click Hotspot |
|---|---:|---:|---:|---:|---|---|---|---|
| dimmed gameplay backdrop | 0 | 0 | 941 | 1672 | top-left | Paused gameplay behind modal | yes | no |
| modal illustration | 180 | 403 | 559 | 313 | top-left | Mascot/grill art inside pause modal | optional | no |

## Result

Screen purpose: challenge-end/result settlement page.

Source file: `docs/reference/ui-03-reward.png`

| Area | x | y | width | height | Anchor | Use | Dynamic | Click Hotspot |
|---|---:|---:|---:|---:|---|---|---|---|
| final score rect | 474 | 395 | 369 | 229 | top-left | Final score and record ribbon | yes | no |
| stats row | 39 | 667 | 863 | 181 | top-left | Best combo, cleared rows, elapsed time | yes | no |
| collected ingredients | 53 | 858 | 837 | 203 | top-left | Collected ingredient counts | yes | optional |
| reward row | 53 | 1073 | 560 | 262 | top-left | Reward cards and first-clear badge | yes | optional |
| rank panel | 611 | 1073 | 280 | 262 | top-left | Current rank and progress | yes | optional |
| replay button | 105 | 1471 | 352 | 114 | bottom-left | Replay / new run | yes | yes |
| home button | 489 | 1471 | 352 | 114 | bottom-right | Return home | yes | yes |
| share button | 339 | 1592 | 264 | 58 | bottom-center | Share result | yes | yes |

Additional result layout anchors:

| Area | x | y | width | height | Anchor | Use | Dynamic | Click Hotspot |
|---|---:|---:|---:|---:|---|---|---|---|
| top title | 22 | 26 | 330 | 96 | top-left | Game title/logo | no | no |
| top currency | 370 | 33 | 252 | 64 | top-left | Coin balance and add button | yes | yes |
| top function buttons | 647 | 25 | 270 | 96 | top-left | Leaderboard, settings, more | yes | yes |
| result hero panel | 62 | 145 | 826 | 517 | top-center | Wooden challenge-end panel, mascot, score card | yes | no |
| result message | 251 | 1358 | 552 | 76 | top-left | Encouragement copy bubble | yes | no |

## Dynamicization Requirements

### Must Be Dynamic On Gameplay

- Board occupancy and piece sprites.
- Drag preview, valid/invalid highlights, snap/back animations.
- Row clear flash and score/combo feedback.
- Next-row preview ghost bars, driven by `nextRowPieces`.
- Score, target score, steps, multiplier, rank/level, energy, task progress.
- Tool charges and selected/disabled states.
- Back/shop/function button hit areas.

### Can Stay Static Longer

- Home background/stall atmosphere.
- Gameplay background behind HUD.
- Non-interactive decorative parts of the mascot area.
- Result and reward background ambience.
- Wood texture behind board/preview.

### Must Not Be Static In Final

- Gameplay board and pieces.
- Next-row preview.
- Any numeric counter.
- Any progress bar.
- Any button/toggle state.
- Reward contents.
- Result stats, collected ingredient counts, rank progress.

## Implementation Notes

- Keep these coordinates in a layout config rather than scattering magic numbers through render code.
- Use the full-screen templates only to compare composition during visual QA.
- For hit areas, prefer slightly larger rectangles than visible art on mobile.
- Modal backdrops should cover `0,0,941,1672` and block gameplay input.
- Floating feedback should render above board pieces but below blocking modals.
- The next preview must render ghost bars by `col` and `length`, not ingredient icons.
- The board should expose both outer frame rect and playable grid rect because labels/frame and gameplay cells have different alignment needs.
