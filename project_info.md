Master Prompt: Premium 3D Card Renderer Demo

You are helping me build a polished web-based prototype for a future tycoon game with collectible cards and pack opening.

The goal of this project is not to build the whole tycoon game yet.

The goal is to build a focused, high-quality 3D collectible card renderer and interaction demo using web tech, ideally Three.js.

I want this to feel like a premium digital trading card experience: clean, tactile, shiny, responsive, and satisfying to interact with.

Core Goal

Build a small web demo where I can view a card in 3D, rotate it with click/touch drag, flip it, and test different visual treatments such as:

normal card
holo foil card
rainbow foil card
“ultimate” high-tier card
masked shader effects
parallax layers inside the card
animated shine/glint effects
premium rarity-specific presentation

This is a visual/interaction prototype first.

Do not build progression, currencies, inventory, tycoon mechanics, backend, packs, saving, or account systems yet.

Technical Direction

Use:

Vite
React
Three.js
React Three Fiber if useful
Drei if useful
GLSL shaders where appropriate

Prioritise clean structure and easy iteration.

The project should be easy for me to run locally and easy to extend with new card art, masks, backs, and visual presets.

Experience Target

The card should feel like a high-quality digital collectible.

When the user drags the card:

the card should rotate smoothly
the movement should feel weighted, not twitchy
it should ease back slightly when released
lighting should react to the card angle
foil effects should shift based on view angle
the card should feel physical and glossy

The interaction should work with:

mouse drag
touch drag
mobile portrait layout
desktop browser

The demo should feel good even with placeholder assets, but must support replacing assets easily.

Demo Features

Build a single-page demo with:

1. Main Card Viewer

A centered 3D card.

The card should have:

front texture
back texture
rounded corners if possible
slight thickness/depth
realistic glossy surface
soft shadows
nice lighting
clean background

The card should be draggable/rotatable.

The user should be able to:

click/touch drag to tilt the card
release and have it softly settle
double click or press a button to flip the card front/back
see the effect change as the card moves
2. Visual Presets

Add a small debug/control panel that lets me swap between card visual modes.

Initial modes:

Normal

A clean card with basic lighting and subtle gloss.

Holo Foil

Adds a shifting rainbow/foil effect across the card surface.

The foil should respond to view angle and card rotation.

Masked Holo

Uses a black/white mask texture.

White areas receive the holo effect.

Black areas do not.

This is important because I want to create custom masks for effects such as:

rainbow stream
character glow
background shimmer
rarity cloud
special borders
card art details
Ultimate

A more premium version with stronger effects, such as:

animated rainbow foil
subtle particle sparkle
stronger glints
layered depth/parallax
richer lighting
more dramatic presentation

Keep this tasteful and not too noisy.

3. Asset System

Create a simple card asset config file.

Example structure:

const cardAssets = {
  front: "/cards/example-front.png",
  back: "/cards/example-back.png",
  foilMask: "/cards/example-foil-mask.png",
  artDepthMask: "/cards/example-depth-mask.png",
  borderMask: "/cards/example-border-mask.png"
}

Make it easy for me to replace these files.

Use placeholder assets if needed, but structure the project so I can drop my own files into /public/cards/.

4. Shader / Material Goals

The card material should support:

base card texture
optional foil mask
optional animated noise texture
view-angle-based shimmer
light-angle-based highlight
subtle rainbow gradient
opacity/intensity controls
animated UV movement for foil flow
separated effect strength per preset

For masked foil:

sample the mask texture
apply the foil only where the mask is white
allow soft falloff if the mask has grey values

For ultimate cards:

layer multiple effects carefully
avoid making the card unreadable
preserve the artwork
make it feel expensive rather than chaotic
Visual Style Direction

The style should be:

polished
premium
clean
collectible
slightly playful
suitable for a tycoon / pack-opening game
mobile-friendly

Avoid:

cluttered UI
heavy debug visuals
messy shader noise
overexposed bloom
unreadable card art
too much camera movement
building unrelated game systems
Layout

The page should have:

card centered in the screen
clean background gradient or soft environment
optional subtle particles or glow behind the card
small control panel near the bottom or side
buttons for visual mode
button to flip card
sliders for effect strength if useful

The controls should be secondary. The card should be the hero.

Interaction Feel

Focus heavily on feel.

The card drag should not directly snap to the cursor.

Use smoothing/easing.

Suggested behaviour:

pointer movement creates target rotation
actual rotation lerps toward target rotation
on release, card gently returns toward a resting angle
small idle floating motion is okay
shine/glint should react to rotation

Add sensible limits so the card cannot rotate too far.

Suggested Build Steps

Please build this in clean milestones.

Milestone 1: Project Setup

Create the Vite/React/Three project.

Show a simple centered card plane with placeholder front texture.

Milestone 2: Physical Card

Add card thickness, rounded corners if feasible, lighting, shadows, front/back support, and flip interaction.

Milestone 3: Drag Interaction

Add mouse/touch drag rotation with smoothing and release easing.

Milestone 4: Visual Modes

Add Normal, Holo Foil, Masked Holo, and Ultimate mode.

Milestone 5: Shader Polish

Improve masked foil, rainbow shimmer, glints, and animation controls.

Milestone 6: Demo Polish

Improve layout, mobile responsiveness, controls, background, and overall presentation.

Pause after each milestone and explain what changed in beginner-friendly terms.

Implementation Preferences

Keep the code understandable and modular.

Suggested files:

src/
  App.tsx
  main.tsx
  components/
    CardViewer.tsx
    Card3D.tsx
    ControlsPanel.tsx
  shaders/
    cardVertex.glsl
    cardFragment.glsl
  data/
    cardAssets.ts
    cardPresets.ts
  styles/
    globals.css
public/
  cards/
    example-front.png
    example-back.png
    example-foil-mask.png
    example-depth-mask.png

If GLSL imports are awkward, keep shader strings inside TypeScript files for now.

Prioritise working results over perfect architecture.

Important Constraints

Do not over-engineer.

Do not add:

accounts
economy
inventory
pack database
backend
multiplayer
card collection screen
full tycoon mechanics
complex routing

This is only the card rendering and interaction prototype.

The final demo should make me excited to open packs later.

Definition of Done

The demo is successful when:

I can run it locally
I see a premium 3D card
I can drag/tilt it smoothly
I can flip it front/back
I can switch between visual presets
holo effects react to card angle
masked holo works with a black/white mask
the project structure makes it easy to replace art and masks
the visuals feel clean, shiny, and collectible
Extra Notes

Assume I will provide my own card front, card back, and masks later.

For now, use simple placeholder assets or generated-looking placeholders.

The main priority is the renderer feel and visual treatment system, not the final content.

Build this like the foundation of a future pack-opening system where rare cards feel exciting when revealed.