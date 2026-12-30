// Fills the city blocks with many kinds of buildings: skyscrapers, office towers,
// hotels and malls near the centre; apartments, shophouses, restaurants, supermarkets,
// schools, a hospital and a museum further out. Some blocks become parks.
// Returns the parks and the list of buildings, which trees and billboards use.
import { CANAL_X, SEARCHLIGHT_SPOTS, LANDMARK_LOTS, LOT_SPACING, LOT_INNER } from '../config.js';
import { BuildingBuilder } from './builder.js';
import { buildSkyscraper } from './skyscraper.js';
import { buildOfficeTower } from './officeTower.js';
import { buildHotel } from './hotel.js';
import { buildApartment } from './apartment.js';
import { buildMall } from './mall.js';
import { buildShophouses } from './shophouses.js';
import { buildRestaurant } from './restaurant.js';
import { buildSupermarket } from './supermarket.js';
import { buildSchool } from './school.js';
import { buildHospital } from './hospital.js';
import { buildMuseum } from './museum.js';

const TYPES = {
  skyscraper: buildSkyscraper,
  office: buildOfficeTower,
  hotel: buildHotel,
  apartment: buildApartment,
  mall: buildMall,
  shophouses: buildShophouses,
  restaurant: buildRestaurant,
  supermarket: buildSupermarket,
  school: buildSchool,
  hospital: buildHospital,
  museum: buildMuseum,
};

// How likely each type is near the centre and further out.
const NEAR_WEIGHTS = { skyscraper: 3, office: 3, hotel: 2, apartment: 1.5, mall: 1 };
const FAR_WEIGHTS = {
  apartment: 3,
  shophouses: 3.5,
  restaurant: 2,
  office: 1.5,
  hotel: 0.8,
  skyscraper: 0.6,
  supermarket: 0.8,
  school: 0.6,
  hospital: 0.25,
  museum: 0.2,
  mall: 0.25,
};
const NEAR_DISTANCE = 90;

function weightedPick(weights) {
  const entries = Object.entries(weights);
  let total = 0;
  for (const [, weight] of entries) total += weight;
  let r = Math.random() * total;
  for (const [name, weight] of entries) {
    r -= weight;
    if (r <= 0) return name;
  }
  return entries[0][0];
}

function isLandmarkLot(x, z) {
  return Object.values(LANDMARK_LOTS).some(([lx, lz]) => lx === x && lz === z);
}

function holdsSearchlight(x, z) {
  return SEARCHLIGHT_SPOTS.some(
    ([sx, sz]) => Math.abs(sx - x) < LOT_INNER + 1.4 && Math.abs(sz - z) < LOT_INNER + 1.4,
  );
}

// Front of the building faces the city centre, turned to the nearest street direction.
function facingCentre(x, z) {
  const angle = Math.atan2(-x, -z);
  return Math.round(angle / (Math.PI / 2)) * (Math.PI / 2);
}

export function createBuildings(kit) {
  const parks = [];
  const bldgs = [];
  const lots = [];

  for (let gx = -6; gx <= 6; gx++) {
    for (let gz = -6; gz <= 6; gz++) {
      const x = gx * LOT_SPACING;
      const z = gz * LOT_SPACING;
      const dist = Math.hypot(x, z);
      if (dist < 46) continue;
      if (z > -90 && z < -50) continue;
      if (Math.abs(x - CANAL_X) < 14) continue;
      if (isLandmarkLot(x, z)) continue;
      if (holdsSearchlight(x, z) || Math.random() < 0.15) {
        parks.push([x, z]);
        continue;
      }
      const near = dist < NEAR_DISTANCE;
      lots.push({ x, z, near, type: weightedPick(near ? NEAR_WEIGHTS : FAR_WEIGHTS) });
    }
  }

  // make sure every type appears at least once
  for (const type of Object.keys(TYPES)) {
    if (lots.some((lot) => lot.type === type)) continue;
    const prefersNear = type in NEAR_WEIGHTS && !(type in FAR_WEIGHTS);
    const candidates = lots.filter((lot) => lot.near === prefersNear);
    const pool = candidates.length ? candidates : lots;
    const counts = {};
    for (const lot of lots) counts[lot.type] = (counts[lot.type] || 0) + 1;
    // take a lot from a type that has plenty
    const spare = pool.filter((lot) => counts[lot.type] > 1);
    const lot = (spare.length ? spare : pool)[(Math.random() * (spare.length || pool.length)) | 0];
    if (lot) lot.type = type;
  }

  for (const lot of lots) {
    const rotationY = facingCentre(lot.x, lot.z);
    const builder = new BuildingBuilder(kit, lot.x, lot.z, rotationY);
    const size = TYPES[lot.type](builder);
    const turned = Math.abs(Math.sin(rotationY)) > 0.5;
    bldgs.push({
      x: lot.x,
      z: lot.z,
      w: size.w,
      d: size.d,
      h: size.h,
      round: false,
      ry: rotationY,
      n: null,
      type: lot.type,
      // half size along the world x and z axes, for keeping trees off the building
      hx: (turned ? size.d : size.w) / 2,
      hz: (turned ? size.w : size.d) / 2,
      noWallAds: !size.wallAds,
      noRoofAds: !size.roofAds,
    });
  }

  return { parks, bldgs };
}
