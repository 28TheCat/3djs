# Premium 3D Card Renderer

A polished web demo for a 3D collectible card with drag-tilt, flip, and four
shader-driven visual presets (Normal, Holo Foil, Masked Holo, Ultimate). Built
with Vite + React + TypeScript + Three.js (`@react-three/fiber` + `drei`).

This is a focused renderer/interaction prototype, not a game. Drop new card
art and masks into `public/cards/` and they swap straight into the demo.

## Quick start

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # type-check + production build to dist/
npm run preview  # preview the production build
```

## Interactions

- Mouse / touch drag anywhere on the card area to tilt the card. It eases
  back to a gentle idle float on release.
- Double-click the card or press the **Flip card** button to flip front/back.
- Use the preset chips (Normal / Holo Foil / Masked Holo / Ultimate) to swap
  between visual treatments.
- Click **Adjust effects** to reveal the foil intensity and shimmer speed
  sliders.

## Visual presets

| Preset | Behaviour |
|--------|-----------|
| Normal | Plain artwork with subtle gloss + soft shadow. |
| Holo Foil | Full-card animated rainbow shimmer driven by view angle. |
| Masked Holo | Foil applied only inside the white pixels of `ultrarare-mask.png`, so the rainbow follows custom shapes (swirls, glows, borders, etc). |
| Ultimate | Premium tier on the Ultra Rare art -- masked foil + parallax mask shift + crossed glint bands + procedural micro-sparkles in the shader + 3D `<Sparkles>` particles in front of the card. |

## Replacing assets

Drop new PNGs into `public/cards/`:

| File | Purpose |
|------|---------|
| `common-front.png` | Front art for Normal / Holo Foil / Masked Holo. |
| `ultrarare-front.png` | Front art for Ultimate. |
| `card-back.png` | Back art shared across all presets. |
| `ultrarare-mask.png` | Black/white mask used by Masked Holo + Ultimate. White = foil active, black = no foil, grey gives soft falloff. |

If you want to swap the asset mapping, edit
[`src/data/cardAssets.ts`](src/data/cardAssets.ts) and
[`src/data/cardPresets.ts`](src/data/cardPresets.ts). Adding a new preset is
~10 lines of config.

## Project structure

```
public/
  cards/                       # all replaceable card art
src/
  App.tsx                      # state + layout
  main.tsx                     # React bootstrap
  components/
    CardViewer.tsx             # <Canvas>, lights, environment, sparkles
    Card3D.tsx                 # geometry + ShaderMaterial + flip + idle float
    ControlsPanel.tsx          # preset chips, flip, sliders
    SceneLoader.tsx            # texture-load overlay
  hooks/
    useDragRotation.ts         # pointer -> target rotation, lerp + release ease
  shaders/
    cardVertex.ts              # vertex shader (passes uv, view dir, face id)
    cardFragment.ts            # fragment shader (lighting + foil + glints + sparkles)
  data/
    cardAssets.ts              # texture path config
    cardPresets.ts             # per-preset uniform values + which card art
  utils/
    roundedCardGeometry.ts     # rounded extruded card with per-face material groups
  styles/
    globals.css
```

## How the shader works

The card is a single `ExtrudeGeometry`-derived mesh with three "face groups"
(front / back / edge), each tagged with a per-vertex `aFaceId` attribute so a
single `ShaderMaterial` can branch in the fragment shader rather than relying
on multi-material draws.

For the front face, the shader composes:

1. Texture lookup from `uFrontTex`.
2. Per-pixel ambient + key + fill + Blinn-Phong lighting.
3. **Foil layer** (skipped when `uMode == 0`):
   - Hue is dominated by view angle (`(1 - N.V) * uRainbowScale`) so the
     rainbow visibly shifts as you tilt.
   - Mask sample is a max-blend of two slightly-offset reads of the foil
     mask, giving the foil pattern a subtle "breathing" motion without
     needing a tileable texture.
   - Holo Foil uses a full-card mask; Masked Holo / Ultimate use the actual
     mask texture; Ultimate adds a tiny parallax offset to the mask UV.
4. **Two crossed glint bands** sweeping in opposite diagonals, multiplied by
   the mask + a Fresnel falloff so they ride the foil regions, not the dark
   art.
5. **Procedural sparkles** (Ultimate only) -- hash-based, timed cell blinks
   that twinkle on top of the foil. The drei `<Sparkles>` mesh adds a few
   floating 3D particles in front of the card on top of that.

Output is converted to sRGB via Three's `<colorspace_fragment>` chunk.

## Drag feel

`useDragRotation` keeps two refs (`targetX`, `targetY`) updated from pointer
events on the scene-host element. `Card3D` lerps the actual mesh rotation
toward those targets every frame:

- While dragging: tighter follow rate, immediate response.
- On release: slower follow rate **and** the target itself relaxes back
  toward a gentle sine-driven idle float, so the card never snaps to zero
  -- it eases home, then sways.

Pointer events handle mouse and touch uniformly; rotation is clamped to
prevent the card from spinning past the edges.

## Tweaking the feel

All the magic numbers live near the top of
[`src/components/Card3D.tsx`](src/components/Card3D.tsx):

- `DRAG_LERP_RATE`, `REST_LERP_RATE`, `TARGET_DECAY_RATE` -- responsiveness.
- `IDLE_AMPLITUDE_X/Y`, `IDLE_SPEED_X/Y` -- idle float subtlety.
- `FLIP_LERP_RATE` -- flip animation snap.

Per-preset shader values live in
[`src/data/cardPresets.ts`](src/data/cardPresets.ts).

## What this is **not**

Per the source brief, this prototype intentionally has no progression,
currencies, inventory, packs, backend, accounts, multiplayer, collection
screens, or tycoon mechanics. It is the renderer foundation that a future
pack-opening / tycoon system can sit on top of.
