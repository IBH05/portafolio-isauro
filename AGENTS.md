<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

# Portafolio de Isauro Bucio

## What This Is
Portafolio personal en Next.js. Una sola ruta `/` -> `src/components/portfolio/portfolio.tsx` (datos en `data.ts`, ayudas en `ui.tsx`, retrato ASCII en `portrait.tsx`). Imágenes en `public/portfolio/`.

## Tech Stack
- **Framework:** Next.js 16 (App Router, React 19, TypeScript strict)
- **UI:** Tailwind CSS v4, `cn()` utility; smooth scroll via `lenis`
- **Fonts:** Inter, Oswald, Plus Jakarta Sans via `next/font/google`

## Commands
- `npm run dev` — Start dev server
- `npm run build` — Production build
- `npm run lint` — ESLint check
- `npm run typecheck` — TypeScript check
- `npm run check` — Run lint + typecheck + build

## Code Style
- TypeScript strict mode, no `any`
- Named exports, PascalCase components, camelCase utils
- Tailwind utilities or scoped CSS; avoid inline styles unless behavior needs dynamic values
- 2-space indentation
- Responsive: mobile-first

## Project Structure
```
src/
  app/                          # routes, globals.css (motion keyframes)
  components/
    ui/                         # shadcn/ui primitives
    portfolio/                  # el sitio (portfolio.tsx, data.ts, ui.tsx, portrait.tsx)
public/portfolio/               # imágenes y SVG
docs/                           # contenido y prompts de imágenes
```
