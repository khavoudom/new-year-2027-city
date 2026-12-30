// Phnom Penh landmarks, each on its own city block: the Royal Palace Throne Hall,
// Independence Monument, a garden with a fountain, and Wat Phnom.
// Returns their footprints (so trees and ads keep clear) and an update for the fountain.
import { LANDMARK_LOTS } from '../config.js';
import { BuildingBuilder } from '../buildings/builder.js';
import { createLandmarkMaterials } from './materials.js';
import { buildPalace } from './palace.js';
import { buildMonument } from './monument.js';
import { buildGarden } from './garden.js';
import { buildWatPhnom } from './watPhnom.js';

// Front of the landmark faces the city centre, turned to the nearest street direction.
function facingCentre(x, z) {
  const angle = Math.atan2(-x, -z);
  return Math.round(angle / (Math.PI / 2)) * (Math.PI / 2);
}

export function createLandmarks(scene, kit) {
  const materials = createLandmarkMaterials();
  const footprints = [];
  let updateGarden = () => {};

  const place = (lot, build) => {
    const [x, z] = lot;
    const rotationY = facingCentre(x, z);
    const builder = new BuildingBuilder(kit, x, z, rotationY);
    const size = build(builder);
    const turned = Math.abs(Math.sin(rotationY)) > 0.5;
    footprints.push({
      x,
      z,
      w: size.w,
      d: size.d,
      h: size.h,
      round: false,
      ry: rotationY,
      n: null,
      hx: (turned ? size.d : size.w) / 2,
      hz: (turned ? size.w : size.d) / 2,
      noAds: true,
    });
  };

  place(LANDMARK_LOTS.palace, (b) => buildPalace(b, materials));
  place(LANDMARK_LOTS.monument, (b) => buildMonument(b, materials));
  place(LANDMARK_LOTS.watPhnom, (b) => buildWatPhnom(b, materials));
  place(LANDMARK_LOTS.garden, (b) => {
    const garden = buildGarden(b, materials, scene);
    updateGarden = garden.update;
    return garden.size;
  });

  return { footprints, update: (t) => updateGarden(t) };
}
