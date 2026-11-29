# Portafilter Scrollytelling

An interactive product story for a 58 mm bottomless espresso portafilter.

![Exploded view of the portafilter](public/portafilter-exploded.png)

## Run locally

```bash
pnpm install
pnpm dev
```

## Build

```bash
pnpm build
```

## Deploy

Deploy to Cloudflare Pages with build command `pnpm build` and output directory
`dist`. Or run with Docker using `docker compose up --build` and open
http://localhost:8080.

Downloadable CAD and mesh assets are in `public/models/`.

## Stack

- Vite, React, TypeScript, Tailwind CSS
- Three.js, React Three Fiber, GSAP, Lenis
- Zustand

## Stack

- Vite 8 + React 19 + TypeScript
- Tailwind CSS 4 (`@tailwindcss/vite`)
- three.js + `@react-three/fiber` + `@react-three/drei`
- GSAP + ScrollTrigger, Lenis smooth scroll
- Zustand for the scroll store

## Run

```bash
pnpm install
pnpm dev        # http://localhost:5173
pnpm build      # typecheck + production build
pnpm preview
```

## Deploy

### Docker

```bash
docker compose up --build
```

Open http://localhost:8080. The image serves the production build with an
unprivileged Nginx container.

### Cloudflare Pages

Connect this repository to Cloudflare Pages. The Wrangler config points to the
static build output, and Pages build settings are:

- Build command: `pnpm build`
- Build output directory: `dist`
- Node.js version: `22`

Alternatively, build and deploy with Wrangler: `pnpm build && pnpm dlx wrangler
pages deploy dist` (authenticate first with `pnpm dlx wrangler login`).

## Structure

```
src/
  App.tsx
  index.css                      Tailwind theme + base styles
  components/fullmoon/
    FullmoonLanding.tsx          fixed Canvas, vignette, grain, page shell
    Scene.tsx                    Canvas, studio environment, silver/amber rim lights
    PortafilterRig.tsx           model, staggered explode/assemble, camera choreography,
                               idle float + cursor tilt and a cursor-following light
    Sections.tsx                 header + hero / craft / extraction / visit
    SmoothScroll.tsx             Lenis + ScrollTrigger reveals, progress bar
    scroll-store.ts              scroll progress (read in useFrame, never React state)
```

## How the scroll drives the scene

One page-wide progress value (0 → 1) is written to the Zustand store by
`SmoothScroll` and read with `useScrollStore.getState()` inside `useFrame`, so the
3D scene never re-renders while scrolling. The camera follows spherical keyframes
(radius / azimuth / elevation) so it arcs around the product instead of cutting
through it.

- **Hero** — three-quarter shot, silver-dominant; the rig slides right on scroll.
- **Craft** — `filter_basket` lifts on world Y, `handle_body` + `end_cap` withdraw
  along their own axis, leaving their pivots in place.
- **Extraction** — parts return to zero offset; the camera swings below the basket
  and the amber point light + amber rim light take over.
- **Visit** — camera pulls back, the assembly rotates slowly and dims behind the CTA.

## Model notes

`portafilter.glb` is 1:220-ish scale in millimetres, Y-up after the glTF root's
−90° X rotation. Each part node already carries its pivot:

| Node | Pivot (mm, CAD space) |
|---|---|
| `portafilter_head` | `(0, 0, 0)` |
| `filter_basket` | `(0, 0, 16)` |
| `neck_collar` | `(0, −31, 0)` |
| `handle_body` | `(0, −56.114, −6.729)` |
| `end_cap` | `(0, −56.114, −6.729)` |

Because the part nodes live under the −90° X root, vertical lift is applied along
the root's local **+Z**, which is why `PortafilterRig` resolves an `upAxis` instead
of using `position.y`.

## Credits

Model designed in SolidCraft (`~/Documents/SolidCraft/portafilter.sc`). The GLB is
post-processed so every part is a named node with its own pivot. CAD is exposed at
`public/models/portafilter.step` and the mesh at `public/models/portafilter.glb`.

3D assets were created in SolidCraft using an MCP-connected AI workflow powered
by DeepSeek V4.1 Flash 1017.
