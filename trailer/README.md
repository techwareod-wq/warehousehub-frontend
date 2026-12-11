# WareOD launch trailer (wareod.com)

A 30-second, 1920×1080 @ 30fps launch trailer built with [Remotion](https://www.remotion.dev). It is its own package: the Next app's tsconfig and eslint ignore this folder.

## Commands

```bash
cd trailer
npm install
npm run studio        # live preview + scrubbing in the browser
npm run render        # → out/trailer.mp4  (same as: npx remotion render Trailer out/trailer.mp4)
npm run still         # → out/poster.png   (CTA frame, for a thumbnail)
```

Handy flags: `--frames=0-149` renders one range, `--scale=0.5` renders a quick 540p draft, and `--crf=12` gives higher quality. Encoder defaults are in `remotion.config.ts` (H.264, CRF 16, yuv420p).

## Scenes (`src/scenes`)

| # | Scene | Frames | What it shows |
|---|-------|--------|---------------|
| 1 | `Hook` | 150 | City punches, then "Find warehouse space" with the General, Bonded and FTWZ chips |
| 2 | `AiSearch` | 210 | The home AI bar typing a real example query, which turns into parsed filters and ranked matches |
| 3 | `Listings` | 210 | A dotted India map with hub pins in the type colours, and floating verified listing cards |
| 4 | `Engine` | 210 | The four-stage WareOD engine, then the live WMS features |
| 5 | `Cta` | 180 | Logo reveal, then the `wareod.com` CTA |

Transitions overlap by 15 frames, so the total is 900 frames, or 30 s. Lengths are set in `SCENES` in `src/theme.ts`.

## Brand

The colours and fonts in `src/theme.ts` mirror the site's `.site` palette and liquid-glass tokens (`src/app/globals.css`): Outfit for display, Plus Jakarta Sans for text, `#0a1220` navy and the `#3b82f6` accent. Listing names and fit scores are illustrative mock-ups, not live data.

## Music

There's no audio yet. To add a track, put it in `public/` and add `<Audio src={staticFile("track.mp3")} />` inside `Trailer.tsx`.
