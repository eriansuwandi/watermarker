# Watermarker

A browser-based tool for overprinting document photos (ID cards, driver's licences, passports) with custom watermark text before sharing them, so a copy can't be reused for anything else.

**The image never leaves the device.** All compositing happens on a `<canvas>` in the browser. There is no upload endpoint, no storage, and no retention policy — the Cloudflare Worker serves static files and nothing else.

## Features

- Upload any image (JPEG, PNG, WebP), at any aspect ratio or resolution
- Custom watermark text, up to 200 characters
- Adjustable font (5 self-hosted typefaces), size, colour, opacity, angle and tile density
- Tiled diagonal watermark that covers the full image edge-to-edge, at any ratio or rotation
- Export as PNG (lossless), JPEG or WebP, with a quality slider for lossy formats, at the source image's native resolution
- Settings persist locally between sessions; the image itself never does

## Stack

- **Next.js 16** (App Router, TypeScript), built with `output: 'export'` — a static site, no server runtime
- **Tailwind CSS v4**
- **Vitest** for the pure geometry logic
- **Wrangler**, deploying an assets-only Cloudflare Worker (no `main` entry point — Cloudflare serves the static files directly, with no Worker invocation and no cold starts)

## Getting started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Scripts

| Command | Does |
|---|---|
| `npm run dev` | Start the Next.js dev server |
| `npm run build` | Build the static export to `./out` |
| `npm test` | Run the unit tests once |
| `npm run test:watch` | Run the unit tests in watch mode |
| `npm run preview` | Build, then serve the static output locally through Wrangler (what production actually runs) |
| `npm run deploy` | Build, then deploy to Cloudflare Workers |

## How it works

### Sizing is relative, not absolute

Type size is stored as a percentage of the image's shorter side, not as a pixel value, and resolved at draw time in [`lib/geometry.ts`](lib/geometry.ts):

```ts
const fontPx = (sizePct / 100) * Math.min(width, height);
```

This is what makes the live preview trustworthy: the preview renders on a downscaled copy of the image (capped at 1400px on the longest side, for performance), while the export renders the same options object at the source's native resolution — anywhere from a 400px thumbnail to a 6000px photo. Because size is relative, both renders come out proportionally identical.

### Tiling covers the rotated diagonal, not the bounding box

The watermark grid is built across a square whose side is the image's diagonal, centred on the image, then rotated — not across the image's plain width and height. Tiling only the bounding box leaves the corners bare once you rotate; tiling the diagonal guarantees full edge-to-edge coverage at any angle, on any aspect ratio (a 5:1 panorama and a 1:4 receipt use the same code path).

### Everything runs client-side

`lib/watermark.ts` exposes a single `renderWatermark()` function, framework-free and canvas-only, used identically by the live preview and the full-resolution export. Nothing in the app makes a network request after the page loads — enforced by the Content-Security-Policy in [`public/_headers`](public/_headers), which sets `connect-src 'none'`. That means the "your image never leaves this device" claim is independently checkable by anyone with devtools open, not just a claim in the copy.

## Project structure

```
app/            Next.js App Router — layout, the single page, global styles
components/     UI components (dropzone, preview canvas, controls, export bar)
hooks/          React state: loaded image (useSourceImage), watermark settings (useWatermarkSettings)
lib/            Framework-free core: geometry, font loading, image decoding, rendering, export
tests/          Vitest unit tests for lib/geometry.ts
public/fonts/   Self-hosted variable-font woff2 files (Latin subset, no external CDN)
```

## Deployment

The app builds to a static folder (`./out`) and deploys as a Cloudflare Worker with no server code — just static assets served from the edge. See [`wrangler.jsonc`](wrangler.jsonc) for the Worker config and [`next.config.ts`](next.config.ts) for the static export setting.

```bash
npm run deploy
```

This requires a Cloudflare account authenticated with Wrangler (`npx wrangler login`).
