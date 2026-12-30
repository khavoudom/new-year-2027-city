// A tap on the sky (a press and release without dragging) launches a firework
// where the sky was tapped.
import { pointOnScreen, screenSize } from '../screen.js';

export function listenForTaps(canvas, camera, launch, wasTap) {
  const ray = new THREE.Raycaster();
  const mouse = new THREE.Vector2();
  canvas.addEventListener('pointerup', (e) => {
    if (!wasTap()) return;
    const { x, y } = pointOnScreen(e);
    const { width, height } = screenSize();
    mouse.set((x / width) * 2 - 1, -(y / height) * 2 + 1);
    ray.setFromCamera(mouse, camera);
    const direction = ray.ray.direction;
    const origin = ray.ray.origin;
    const t = (90 - origin.y) / direction.y;
    let p;
    if (t > 0 && isFinite(t)) p = origin.clone().addScaledVector(direction, t);
    else p = new THREE.Vector3((Math.random() - 0.5) * 100, 90, -30);
    launch(
      Math.max(-150, Math.min(150, p.x)),
      Math.max(-150, Math.min(150, p.z)),
      Math.max(50, Math.min(130, p.y)),
    );
  });
}
