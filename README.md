# Strata

Strata is a browser-based topographic wallpaper generator. Create a seeded terrain map, tune its appearance, and download it as a PNG wallpaper.

## Features

- Generate reproducible terrain from a numeric seed.
- Adjust terrain scale, contour spacing, roughness, and detail.
- Customize background color, contour color, and line width.
- Choose preview, desktop, ultrawide, or mobile resolutions, including 4K.
- Download the generated wallpaper as a PNG.
- Switch between light and dark themes.

Terrain generation runs in a Web Worker to keep the interface responsive. The seed is included in the generator URL, so a shared URL reproduces the same terrain.

## Run locally

Requirements: Node.js and npm.

```bash
npm install
npm run dev
```

Vite prints a local URL after the development server starts.

## Available scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the local development server. |
| `npm run build` | Type-check and create a production build in `dist/`. |
| `npm run preview` | Preview the production build locally. |
| `npm run lint` | Run ESLint. |

## How to use

1. Open the generator and choose a resolution.
2. Adjust terrain, contour, and color settings. Use **Randomize** for a new seed, or enter a seed to reproduce a design.
3. Select **Download** to save the wallpaper as a PNG.

## Built with

React, TypeScript, Vite, Tailwind CSS, shadcn/ui components, and simplex-noise.

## License

Strata is released under the [MIT License](LICENSE).
