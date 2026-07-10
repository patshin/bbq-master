# Product

## Register

product

## Users

Mobile puzzle players and project reviewers use this prototype to evaluate an original 9:16 casual game loop. They need to immediately understand that the board is a horizontal long-strip filling puzzle, not a match-3 or tile-swapping board.

## Product Purpose

The product is a browser-playable Vite, TypeScript, and Phaser prototype for an original barbecue-themed sliding puzzle. Success means the core loop is readable and playable: 8 by 10 grid, horizontal ingredient strips of length 1 through 4, full-row clears, gravity settling, upward pressure, energy, score, and next-row preview.

## Brand Personality

Warm, chunky, celebratory. The interface should feel like an inviting grill counter with wooden structure, cream panels, gold-orange score treatment, and tactile buttons while keeping all assets and expressions project-owned.

## Anti-references

Do not resemble a generic UI, sci-fi warehouse game, ordinary match-3 board, icon queue preview, browser-default typography, copied barbecue assets, external screenshots, cloned characters, copied UI text, leaderboard naming, shop styling, music, or sound effects.

## Design Principles

- Make the mechanic legible first: every ingredient piece should read as one continuous horizontal object occupying 1, 2, 3, or 4 cells.
- Preserve the reference-composition language: portrait 9:16, wood background, cream cards, thick rounded outlines, gold-orange title and feedback.
- Keep gameplay state honest: next-row preview must show ghost bars that match the actual incoming row positions and lengths.
- Favor deterministic, testable core rules over decorative systems.
- Use original project-owned drawing for all ingredients, tools, mascot areas, and feedback.

## Accessibility & Inclusion

Use readable contrast, large touch targets, clear grid boundaries, and short state-driven animations. Respect reduced-motion needs when adding CSS or DOM animation; Phaser motion should remain brief and functional.
