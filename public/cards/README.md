# Card asset folders

Add card art under the folders below. The editor's upload controls can load PNG and WebP files from these locations.

```text
cards/
  front/
    backgrounds/   # background
    arts/          # portrait art (optional)
    frames/        # card frame and portrait frame
    banners/       # title banner
    type-plaques/  # card type plaque
    energy-orbs/   # energy orb
  back/
    default.png    # default card back
  effects/
    overlays/
    highlights/
    shadows/
    edges/
    glows/
    particles/
  icons/
  fonts/
```

Card data is in `strike.json` as a sample. Its four descriptive fields are optional. The optional foil mask is stored under `effects/overlays/`.
