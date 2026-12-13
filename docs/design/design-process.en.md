# twintide design

[한국어](README.md) | **English**

twintide uses a **pop style with cobalt for velog and bonbon pink for dev.to**, and the logo is **two friends: two overlapping smiley circles**.

## Principles

1. **One color per community.** velog and dev.to keep the same color everywhere: bars, labels, tags and post numbers.
2. **Data colors and decoration colors stay separate.** The accents (lime, tomato) never carry data.
3. **Colors differ in lightness too,** so the two communities stay distinct with color vision deficiency.
4. **No flag-like pairs.** Large blue and yellow blocks side by side were ruled out.

## Colors

![twintide color palette](assets/colors.png)

| Role              | Name        | HEX       |
| ----------------- | ----------- | --------- |
| velog             | Cobalt      | `#2340E8` |
| velog text        | Cobalt Ink  | `#1A30B8` |
| velog background  | Cobalt Soft | `#DEE3FC` |
| dev.to            | Bonbon      | `#FF8FC1` |
| dev.to bars       | Bonbon Deep | `#E0458C` |
| dev.to text       | Bonbon Ink  | `#B02A6B` |
| dev.to background | Bonbon Soft | `#FFE3EF` |
| Rising (only)     | Lime        | `#C6F24E` |
| Decoration (only) | Tomato      | `#FF4A1C` |
| Page              | Cream       | `#FFF8EE` |
| Text, outlines    | Ink         | `#17151F` |
| Secondary text    | Muted       | `#4A4553` |

Light colors are hard to see as thin bars or text on white, so each has a deeper shade (Deep, Ink). Tomato stays out of the data because red reads as an error.

## Typography

![twintide typefaces](assets/typography.png)

| Use                         | Font                | Weight     |
| --------------------------- | ------------------- | ---------- |
| Korean headings             | Noto Sans KR        | 900        |
| Korean body                 | Noto Sans KR        | 400 to 700 |
| Logo, tag names, UI         | Bricolage Grotesque | 700 to 800 |
| Numbers, percentages, dates | Geist Mono          | 500 to 600 |

Bricolage Grotesque has no Hangul, so Korean text uses Noto Sans KR. Monospaced numbers line up vertically.

## Logo

![twintide logo](assets/logo.png)

The cobalt circle is velog and the pink circle with a black outline is dev.to: two communities, side by side. It still reads at 16px. Source file: [`assets/logo.svg`](assets/logo.svg)

## Icons and elements

![twintide icons and elements](assets/elements.png)

- **Star shapes** are decoration only, in tomato or lime.
- **Stickers** are rounded pills with a 2px black outline. Rising and +% stickers are lime.
- **Tag chips** use the community's Soft background with its Ink text.
- **Comparison bars** put the tag name in the middle, velog to the left and dev.to to the right, always with the number beside the bar.

## Process

| Step   | Draft                                | Decision                                     |
| ------ | ------------------------------------ | -------------------------------------------- |
| 1      | v1: light, blue/orange               | Kept the layout, colors felt plain           |
| 2      | v2: dark theme                       | Looked like any dev tool                     |
| 3      | v3: editorial, cream                 | Midnight blue/butter read as a flag          |
| 4 to 5 | Color rounds 1 and 2 (12 calm pairs) | Wanted more pop                              |
| 6      | Color round 3 (pop)                  | **Picked P2 Cobalt/Bonbon**, lime for rising |
| 7      | v4: P2 applied                       | Final direction, spiky star logo too sharp   |
| 8      | 6 logo options                       | **Picked two friends**                       |
