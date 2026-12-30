// Everything the building and landmark builders share: the batch that merges
// their parts, the materials, and lists of small lights (shop bulbs, garden lamps,
// red warning lights on towers) that are drawn as glowing dots.
import { GeometryBatch } from './batch.js';
import { createMaterials } from './materials.js';

function dots(positions, options, colors = null) {
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  if (colors) geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  return new THREE.Points(geometry, new THREE.PointsMaterial(options));
}

export function createBuildingKit() {
  const kit = {
    batch: new GeometryBatch(),
    materials: createMaterials(),
    lights: {
      bulbs: [],
      bulbColors: [],
      warm: [],
      red: [],
    },
  };

  // Hands out the items of a list one after another, starting at a random place, so
  // two buildings of the same type in a row never get the same look or name.
  const counters = {};
  kit.next = (key, list) => {
    if (!(key in counters)) counters[key] = (Math.random() * list.length) | 0;
    counters[key] = (counters[key] + 1) % list.length;
    return list[counters[key]];
  };

  // Merges all parts into meshes and adds them, and the light dots, to the scene.
  kit.finish = (scene) => {
    kit.batch.build(scene);
    const { bulbs, bulbColors, warm, red } = kit.lights;
    if (bulbs.length) scene.add(dots(bulbs, { size: 0.45, vertexColors: true }, bulbColors));
    if (warm.length) scene.add(dots(warm, { size: 1.1, color: 0xffe9b8 }));
    if (red.length) scene.add(dots(red, { size: 1.3, color: 0xff3030 }));
  };

  return kit;
}
