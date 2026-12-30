# New Year 2027 City

A 3D city celebrating the international New Year, built with Three.js.

- Live countdown to midnight on January 1, 2027 (viewer's local time)
- Crowd in the plaza waving lights, sweeping searchlights, fireworks over the skyline
- Tower with a big countdown screen
- Drag to orbit, scroll or pinch to zoom, tap the sky to launch fireworks
- "Play the last 10 seconds" button to preview the midnight finale

## Run locally

It's a static site with no build step. Serve the folder with any static server:

```
npx serve .
```

## Files

- `index.html` page and HUD
- `style.css` styles
- `main.js` scene, crowd, fireworks and countdown
