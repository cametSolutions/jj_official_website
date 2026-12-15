# The Journey of an Instrument

## Phase 1 implementation order

1. Add the Raw Steel opening in [AnimatedHero.jsx](frontend/src/components/AnimatedHero.jsx). Reuse the lazy WebGL scene in [InstrumentShowcase.jsx](frontend/src/components/InstrumentShowcase.jsx) and [instrumentScene.js](frontend/src/components/instrumentScene.js).
2. Add the Forged scene and chapter progress in [InstrumentJourney.jsx](frontend/src/components/InstrumentJourney.jsx). A GSAP playhead drives the separation, movement and lighting of the representative scissors model.
3. Connect the scenes to [Home.jsx](frontend/src/pages/Home.jsx). Enhance specialty entrances in [CollectionExplorer.jsx](frontend/src/components/CollectionExplorer.jsx) and run the manufacturing light scan through [ScrollReveal.jsx](frontend/src/components/ScrollReveal.jsx).
4. Load [journey.css](frontend/src/journey.css) from [main.jsx](frontend/src/main.jsx). The effects use the existing editorial color variables.

The linked files contain the complete source. This phase uses the existing React, Framer Motion, GSAP, ScrollTrigger, Lenis and Three.js dependencies.

## Install, run and test

From the project root on Windows, install the existing dependencies and start the API:

    npm.cmd --prefix frontend ci
    npm.cmd --prefix backend ci
    npm.cmd --prefix backend run start

In a second terminal:

    npm.cmd --prefix frontend run dev

Open the address printed by Vite. To verify a production build:

    npm.cmd --prefix frontend run build

- Scroll slowly through Forged on desktop. Check that the section pins below the header, then releases and leads into Specialties. Scroll backwards to check that the sequence reverses.
- Select a specialty and a featured instrument. Check the catalogue links and enquiry drawer.
- On a narrow screen, check that Forged scrolls normally. With reduced motion enabled, check that the static instrument photos and all links remain available.
- Tune the desktop pin length in InstrumentJourney.jsx (the +=80% end position). In instrumentScene.js, adjust the separation multiplier and camera depth in the forgeProgress branch. In journey.css, tune the opening duration, beam opacity and dust drift.

## Optional workshop assets

The current implementation works with the local scissors image and procedural model. These paths are proposed destinations for future assets.

| Proposed path | Format and size | What to capture |
| --- | --- | --- |
| /models/forceps.glb | glTF Binary, aim under 2 MB with a 1024–2048 px texture set | A product model with separate moving parts, correct dimensions and a brushed steel finish |
| /media/hero.mp4 | 1920×1080 H.264, 5–8 s, aim under 4 MB | A fixed-camera macro shot of a polished instrument with a slow strip light moving across it |
| /media/hero-poster.webp | 1600×900 WebP | A sharp still from the hero footage for loading and reduced motion |
| /media/forge.jpg | 1600×1000 JPEG | Loose instrument parts on a dark, neutral workshop surface with angled lighting |
| /media/hand-finishing.webp | 1600×1000 WebP | Hands and a tool at a finishing bench, framed closely on the work |
| /media/inspection.webp | 1600×1000 WebP | A product under an inspection light or beside a measuring instrument |
| /media/surgical-tray.webp | 1600×1000 WebP | An overhead photo of instruments arranged on a clean tray |

Stock search phrases include “surgical instrument polishing macro”, “steel machining close-up” and “surgical tray overhead”. Use authentic JJ workshop footage for any shot presented as JJ’s own facility.

## Optional upgrades and later phases

Replace the representative model with a JJ product GLB, add real macro footage with a poster, or add a muted-by-default audio control. Route transitions and cross-page chapters, catalogue/cart effects and the About/Services/Tracking story belong to later phases.
