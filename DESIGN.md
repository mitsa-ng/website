# DESIGN.md

Direction supplied by the owner on 2026-11-30, through the antislop direction questions. The agent only transcribed it. This file replaces the Apple/iOS look that was never written down.

## Identity

- Personal site, and the storefront for a paid service: slimming over-built code and removing AI slop.
- Personality: a warm, easy-to-talk-to freelancer. Trust and approachability come first.

## Dials

ENERGY 7 / RHYTHM 6 / MOTION 6 (the owner chose "lively"). Motion respects `prefers-reduced-motion`.

## Color

| Token | Light | Dark |
|---|---|---|
| Background | `#FAF8F4` (warm white) | `#121614` |
| Accent (links, primary buttons, focus) | `#0E6B6B` (deep teal), 5.94:1 on background | `#4FB3B3`, 7.33:1 on background |
| Text on an accent button | `#FFFFFF`, 6.30:1 | `#121614`, 7.33:1 |

One accent only. Every other color (text, muted, borders, surfaces) is derived from these and must be measured with `contrast-check.py`: text 4.5:1, large text and UI indicators 3:1.

## Typography

- Headings: Space Grotesk (Latin), self-hosted with `next/font/google` at build time. No runtime font requests.
- Chinese: Noto Sans TC for headings and body.
- Latin body: not specified by the owner. Keep the system sans stack.
