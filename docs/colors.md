# Color System

The source of truth is `assets/wp-content/themes/cnjr/assets/css/main.css`. Nuxt serves its identical copy from `FE/public/assets/wp-content/themes/cnjr/assets/css/main.css`; frontend overrides live in `FE/app/assets/css/site.css`. Dark is the default theme. The light palette applies when `<html data-theme="light">` is set.

## Theme tokens

| Token | Dark | Light | Use |
| --- | --- | --- | --- |
| `--bg` | `#121110` | `#f6f2ec` | Page background |
| `--bg2` | `#1a1816` | `#efe9e0` | Alternate sections and footer |
| `--surface` | `#211e1b` | `#ffffff` | Cards, menus, controls |
| `--line` | `#2f2a26` | `#e4dcd0` | Subtle borders |
| `--line2` | `#3d362f` | `#d2c7b7` | Stronger borders |
| `--text` | `#ece6dc` | `#1a1714` | Primary text |
| `--muted` | `#a1978c` | `#6d655c` | Supporting text |
| `--faint` | `#6f665d` | `#a39a8f` | Deemphasized text |
| `--accent` | `#d2ac6e` | `#b8894a` | Links, highlights, focus, primary buttons |
| `--accent2` | `#e6c992` | `#9a6f34` | Accent hover state |
| `--accent-ink` | `#1a1408` | `#fff` | Text on accent fills |

`--overlay` is a photo gradient: dark `rgba(18,17,16,.05)` to `rgba(18,17,16,.85)`; light `rgba(20,16,10,.05)` to `rgba(20,16,10,.78)`. `--shadow` is `0 20px 50px rgba(0,0,0,.45)` in dark mode and `0 18px 40px rgba(60,40,10,.14)` in light mode.

## Fixed colors and contextual accents

Pricing and course cards set local `--pc`: default gold `#d2ac6e`, basic/lighting gold `#e2b96f`, couple pink `#ef8fa3`, birthday/coaching violet `#b291ec`, and family/zero course mint `#6fcdb6`. These colors do not change with the theme.

Photo sections retain fixed contrast colors in both themes: warm white `#f4eee4`, secondary cream `#d5cdc1`, gold `#e6c992`/`#d2ac6e`, dark ink `#121110`/`#1a1408`, and dark backdrop `#0f0e0d`. Other literal neutrals (`#000`, `#fff`, `#1f1c19`) support image backdrops, icons, and effects; `#3a2a12` tints the academy gradient. Photo veils use translucent black or near-black rather than theme tokens.

Use the theme tokens for new interface elements. Reserve fixed colors for photo overlays and the existing card accents so light and dark modes remain consistent.
