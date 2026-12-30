# New Year 2027 City

A 3D city celebrating the international New Year, built with Three.js.

Live site: https://new-year-2027-city.vercel.app

- Live countdown to midnight on January 1, 2027 (viewer's local time)
- Crowd in the plaza waving lights, sweeping searchlights, fireworks over the skyline
- Tower with a big countdown screen
- Drag to orbit, scroll or pinch to zoom, tap the sky to launch fireworks
- "Play the last 10 seconds" button to preview the midnight finale; it is hidden until you press Alt+T (Option+T on a Mac)
- At midnight, a 30-second show: fireworks without a break, a big ending, confetti and a cheering crowd
- Sound: fireworks, crowd cheers and countdown beeps, plays by itself if the browser allows it, and otherwise after a click on the Sound button, which also mutes it

## Run locally

It's a static site with no build step. Serve the folder with any static server:

```
npx serve .
```

## Files

- `index.html` page and HUD
- `style.css` styles
- `favicon.svg` fire tab icon, and `apple-touch-icon.png` the same flame for phone home screens
- `src/main.js` builds the city from the modules below and runs the animation loop
- `src/config.js` device checks (phone lite mode), map layout, bridge positions, shared helpers
- `src/screen.js` screen size and touch positions; a phone held upright shows the page turned sideways, so the city is always wide
- `src/renderer.js` WebGL renderer, scene and camera
- `src/lighting.js` night sky light, moon and stars
- `src/plaza.js` ground, the central plaza, its lamps and string lights
- `src/water.js` river, canal, curved bridges and floating lanterns
- `src/boats.js` riverboats and canal boats
- `src/buildings/` city buildings, one file per type: skyscraper, office tower, hotel, apartment block, shopping mall, shophouses, restaurant, supermarket, school, hospital, museum; `index.js` places them on the blocks, `builder.js`, `batch.js`, `materials.js` and `textures.js` are shared
- `src/landmarks/` Phnom Penh landmarks: Royal Palace Throne Hall, Independence Monument, a garden with a fountain, Wat Phnom
- `src/cityGround.js` roads, sidewalks, parks and the lamp glow on the ground
- `src/trees.js` park trees and street trees
- `src/lamps.js` street lamps
- `src/cars.js` cars driving the roads and bridges; `src/carRoutes.js` their routes, which go around the plaza
- `src/billboards.js` wall screens, rooftop billboards and street billboards
- `src/ads/` what the screens show: ad content, product drawings, heritage and history scenes
- `src/flags.js` 2027 flags around the plaza
- `src/tower.js` landmark tower, glowing ball and big countdown screen; `src/towerSkin.js` its panels and lights
- `src/crowd.js` the crowd of people and their handheld lights
- `src/searchlights.js` searchlight beams
- `src/fireworks.js` rockets, bursts and particles
- `src/confetti.js` confetti during the New Year show
- `src/camera/` the camera: `view.js` where it sits (high over the whole city by default, down to the plaza facing the tower; height moves it straight up and down like a lift, never inside a building), `lens.js` fits the view to the device: phone, tablet, laptop or wide monitor, `panel.js` the Camera panel, `keys.js` keyboard (A/D side, W/S height, Q/E distance), `taps.js` tap the sky to launch fireworks, `storage.js` remembers the chosen view, `index.js` drag, zoom and sway
- `src/countdown.js` countdown, the last 10 seconds demo and the celebration
- `src/audio/` makes every sound in code, with no sound files: firework launches, bangs with echoes off the buildings, crackle and sizzle (`fireworks/`), the crowd murmur and cheers (`crowd/`), countdown beeps, and the Sound on/off button. Sound plays by itself if the browser allows it, and otherwise after a click on the button

The code uses plain JavaScript modules, so open it through a local server (as above), not by double-clicking `index.html`.
