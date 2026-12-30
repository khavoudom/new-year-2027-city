// WebGL renderer, scene and camera setup.
import { $, lite } from './config.js';
import { screenSize } from './screen.js';

// Returns null when the device can't show WebGL.
export function createRenderer(canvas) {
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: !lite,
      powerPreference: 'high-performance',
    });
  } catch (e) {
    return null;
  }
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, lite ? 1.25 : 2));
  // if the phone runs out of graphics memory, say so and offer a reload instead of a blank screen
  canvas.addEventListener('webglcontextlost', (e) => {
    e.preventDefault();
    const d =
      $('load') ||
      document.body.appendChild(
        Object.assign(document.createElement('div'), {
          id: 'load',
        }),
      );
    d.style.display = 'flex';
    d.innerHTML = 'Graphics memory ran out. <button onclick="location.reload()">Reload</button>';
  });
  return renderer;
}
export function createScene() {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x0b1433);
  scene.fog = new THREE.FogExp2(0x0c1430, 0.003);
  return scene;
}
export function createCamera(renderer) {
  const camera = new THREE.PerspectiveCamera(55, 1, 0.5, 1200);
  function resize() {
    const { width: w, height: h } = screenSize();
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }
  addEventListener('resize', resize);
  resize();
  return camera;
}
