# AGENTS.md — CINTHORA

Free, browser-only instant photo strip maker. **Capture moments. Keep them forever.**

## Golden rules

- **No backend, no paid APIs, no mandatory login.** All processing happens in the browser.
- **Never upload user photos** anywhere. Persist only to IndexedDB/localStorage.
- **Every button must work.** Do not ship placeholder/dead controls.
- **No emoji icons in the UI.** Use `lucide-react` icons only.
- **QR sharing only for real links.** A locally saved project has no public URL. The
  share dialog may encode a real link (user-supplied URL or a generated template URL).
  It must clearly state when sharing is unavailable.
- **Exports must contain only artwork**, never selection handles, editor chrome, or
  the canvas background outside the board.
- **Warn before discarding unsaved work** (reset, layout change, navigating away).

## Commands

```bash
npm install          # install dependencies
npm run dev          # start dev server
npm run build        # production build (must pass)
npm run preview      # preview production build
npm run lint         # eslint (must pass)
npm run test         # vitest logic tests
```

## Stack

- React 18 + Vite 5
- JavaScript only (no TypeScript)
- Tailwind CSS v3.4 (config-based theme)
- Fabric.js v6 (ESM imports: `import { Canvas, Rect, FabricImage, ... } from 'fabric'`)
- IndexedDB via `idb`
- JSZip (ZIP), jsPDF (PDF), qrcode (QR)
- Self-hosted fonts via `@fontsource/*` (no Google Fonts CDN)
- Vitest for logic tests

## Project structure

```
src/
  lib/            pure modules: layouts, templates, filters, backgrounds, stickers,
                  export, db, image, serialize, random, qr, webcam
  store/          zustand stores (editor UI state, toasts)
  components/
    ui/           Button, Modal, Drawer, Slider, Swatch, Tabs, Toast, EmptyState
    layout/       Navbar, Footer, Logo, PageShell
    home/         Hero, SampleStrips, Features, PopularTemplates, HowItWorks, HomeFaq
    editor/       EditorPage, CanvasStage, TopToolbar, LeftSidebar, RightSidebar,
                  panels/*, WebcamModal, ExportModal, PreviewModal, ShareModal,
                  BeforeAfterModal, CropModal, MobileDock
    gallery/      TemplateCard, TemplatePreview
    creations/    ProjectCard
  pages/          Home, Editor, Templates, Collage, MyCreations, About, FAQ, NotFound
  hooks/          useMediaQuery, useAutoSave, useKeyboardShortcuts
  test/           vitest specs
```

## Design tokens (Tailwind)

| Token        | Hex       |
| ------------ | --------- |
| cream        | `#F7F1E8` |
| warmwhite    | `#FFFDF9` |
| softpink     | `#EBCFD0` |
| brown        | `#795C4B` |
| dark         | `#292521` |
| beige        | `#E7DACA` |

- Fonts: `font-serif` = Playfair Display, `font-hand` = Caveat, `font-sans` = Inter,
  `font-script` = Dancing Script, `font-display` = Cormorant Garamond.
- Rounded corners, subtle shadows, soft pastel, minimal. No excessive gradients or
  animation. Smooth transitions only.

## Editor architecture (critical)

- Canvas is a Fabric v6 `Canvas` whose internal dimensions equal the board size.
  CSS width/height scale it responsively; Fabric handles pointer mapping.
- **Document model** (`doc`): `{ layoutId, board:{w,h}, background, slots[], freeform }`
  - `slots[i]`: `{ id, assetId, geometry{x,y,w,h}, transform{left,top,angle,scaleX,scaleY},
    frame{color,pad,cap,radius,shadow}, photo{zoom,panX,panY,flipX,flipY,rotate,preset,adjust} }`
  - `freeform`: serialized Fabric objects (text, stickers, drawings) minus slots/background.
- **Slot group** = `Group([frameRect, clippedImage, optional caption])`. The photo is
  clipped with a `clipPath` rect sized to the crop region so the clip is relative to the
  image and therefore follows group move/scale/rotate. Pan/zoom is implemented by
  changing `cropX/cropY/cropW/cropH` while keeping displayed size constant — never by
  translating the image.
- Assets live in IndexedDB (`assets` store) keyed by `id`; images reference `assetId` so
  undo history and saved JSON stay small. Hydrate by swapping `assetId` → data URL.
- Undo/redo = serialized document snapshots (source data URLs stripped, referenced by
  assetId), max ~40 entries, throttled for slider drags.
- Background is one locked image/rect at the bottom of the stack (`customType:
  'background'`). Export excludes nothing but editor overlays (handled by Fabric).
- Selecting a slot group drives the right sidebar (frame/photo settings). Selecting
  text/sticker/drawing drives the matching right sidebar section.
- Freeform object changes sync back into the document on `object:modified` and on text
  edit. Photo crop/filter changes mutate the live image then `requestRenderAll()`.
- Before export: `discardActiveObject()`, hide object borders/controls, export, restore.

## Data / persistence

- IndexedDB `polaroid-studio` v1: `projects` (keyPath `id`), `assets` (keyPath `id`).
- Project record: `{ id, name, thumbnail, doc, createdAt, updatedAt, favorite, templateId }`.
- Asset record: `{ id, dataURL, width, height, name }`.
- Template favorites and preferences: `localStorage`.
- Save project = persist referenced assets, then project record. Load = hydrate assets
  into an in-memory `Map<id, {dataURL, img}>`, then rebuild the canvas from `doc`.

## Image handling

- Accept JPG/JPEG/PNG/WebP. Validate type and size; show useful errors.
- Downscale imports larger than ~3000px longest edge to protect memory (keep aspect).
- Use `URL.createObjectURL`/FileReader carefully; always revoke object URLs.
- Loading indicators for imports, filtering, export, webcam.

## Exports

- PNG/JPG via `canvas.toDataURL({ format, multiplier, quality })`.
- PDF via jsPDF; paper sizes A4 / 4×6 / 5×7 with orientation, margins, DPI choice.
- ZIP via JSZip: current project bundle = PNG + PDF + JPG + `project.json`.
- Multipliers chosen so print sizes reach target DPI; never include controls.

## Testing / QA

- `npm run test` — Vitest specs for layouts, export sizing, filter presets, serialization.
- `npm run lint` and `npm run build` must pass before hand-off.
- Manual checklist: upload all formats, drag/drop, webcam permissions, every panel
  control, undo/redo, save/load/duplicate/delete, all export formats, mobile layout,
  touch gestures, keyboard shortcuts, error states, unsaved-work warning.
