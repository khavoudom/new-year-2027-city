// Materials shared by every building of a type. Sharing them lets the batch merge
// all buildings that use the same material into one mesh.
import {
  facadeTextures,
  ledSignTexture,
  signTexture,
  crossTexture,
  stripeTexture,
  shopFrontTexture,
  ledWallTexture,
  clockTexture,
  flagTexture,
} from './textures.js';
import { lite } from '../config.js';
import { FACADE_RECIPES, FACADE_VARIANTS } from './facadeStyles.js';
import {
  HOTEL_NAMES,
  HOSPITAL_NAMES,
  RESTAURANT_NAMES,
  SUPERMARKET_NAMES,
  SCHOOL_NAMES,
  MUSEUM_NAMES,
  MALL_NAMES,
  LED_COLORS,
} from './names.js';

function facade(look) {
  const { map, emissiveMap } = facadeTextures(look);
  return new THREE.MeshStandardMaterial({
    map,
    emissive: 0xffffff,
    emissiveMap,
    emissiveIntensity: 0.9 + Math.random() * 0.3,
    roughness: look.metal ? 0.3 : 0.8,
    metalness: look.metal ? 0.5 : 0,
  });
}

// A set of different facade looks for one building type (half as many on phones, to save memory).
function facadeSet(type) {
  const looks = [];
  const count = lite ? Math.ceil(FACADE_VARIANTS[type] / 2) : FACADE_VARIANTS[type];
  for (let i = 0; i < count; i++) looks.push(facade(FACADE_RECIPES[type]()));
  return looks;
}

function standard(color, extra = {}) {
  return new THREE.MeshStandardMaterial({ color, roughness: 0.8, ...extra });
}

// A plain wall that glows faintly in its own colour, like the facades.
function wallMaterial(color, extra = {}) {
  return standard(color, { emissive: color, emissiveIntensity: 0.16, ...extra });
}

function glowing(color, intensity = 1) {
  return new THREE.MeshStandardMaterial({
    color: 0x111111,
    emissive: color,
    emissiveIntensity: intensity,
    roughness: 0.4,
  });
}

function sign(texture) {
  return new THREE.MeshBasicMaterial({ map: texture });
}

export function createMaterials() {
  const led = (name, i) =>
    sign(
      ledSignTexture(
        name,
        LED_COLORS[i % LED_COLORS.length][0],
        LED_COLORS[i % LED_COLORS.length][1],
        512,
        96,
      ),
    );
  return {
    // walls with windows: several looks per type
    office: facadeSet('office'),
    skyscraper: facadeSet('skyscraper'),
    apartment: facadeSet('apartment'),
    hotel: facadeSet('hotel'),
    hospital: facadeSet('hospital'),
    school: facadeSet('school'),
    shophouse: facadeSet('shophouse'),

    // plain walls, a few colours each
    restaurantWalls: [0x7a3a2a, 0x3a5a3a, 0x5a3a5a, 0x2a3a5a, 0x8a6a3a].map((c) => wallMaterial(c)),
    supermarketWalls: [0xf2f2f2, 0xe8f0e0, 0xf0e8d8].map((c) => wallMaterial(c)),
    museumStones: [0xd9cba8, 0xc8c0b0, 0xe0d0b8].map((c) => wallMaterial(c)),
    mallWalls: [0x3a3a4a, 0x4a3a3a, 0x2e3e4a, 0x3a4a3e].map((c) =>
      wallMaterial(c, { metalness: 0.3 }),
    ),

    // trims for fins, bands and crowns
    accents: [
      standard(0x9aa0aa, { metalness: 0.8, roughness: 0.3 }),
      standard(0x22252e, { metalness: 0.6, roughness: 0.4 }),
      standard(0xc9a24a, { metalness: 0.6, roughness: 0.35, emissive: 0x3a2a08 }),
      standard(0x8a6a4a, { metalness: 0.5, roughness: 0.4 }),
      standard(0xd8d4cc),
      standard(0x8a4a3a),
    ],

    // shared parts
    roof: standard(0x3a3d46),
    roofLight: standard(0x6a6e78),
    roofGarden: standard(0x2f6a3a, { roughness: 1 }),
    helipad: standard(0x2a2d36),
    helipadMark: sign(signTexture('H', '#2a2d36', '#ffffff', 64, 64)),
    darkMetal: standard(0x22252e, { metalness: 0.6, roughness: 0.4 }),
    lightMetal: standard(0x9aa0aa, { metalness: 0.8, roughness: 0.3 }),
    balcony: standard(0x6a5e50),
    balconyLight: standard(0xd8d4cc),
    acUnit: standard(0xd8d8d8),
    waterTank: standard(0x8a8f99, { metalness: 0.4 }),
    teal: standard(0x2f9e8f),
    gold: standard(0xc9a24a, { metalness: 0.6, roughness: 0.35, emissive: 0x3a2a08 }),
    stoneLight: standard(0xece0c4),
    stoneStep: standard(0xb8a67e),
    brownRoof: standard(0x8a4a2a),

    // things that light up
    lobby: glowing(0xffd98a, 0.9),
    coolGlass: glowing(0xcfe8ff, 0.75),
    warmWindow: glowing(0xffd98a, 1),
    redCanopy: glowing(0xd9302c, 0.5),
    greenBand: glowing(0x2f9e44, 0.6),
    yellowBand: glowing(0xffd34d, 0.7),

    // signs with invented business names
    signs: {
      hotels: HOTEL_NAMES.map(led),
      malls: MALL_NAMES.map((name, i) => led(name, i + 3)),
      hospitals: HOSPITAL_NAMES.map((name) =>
        sign(signTexture(name, '#ffffff', '#d9302c', 512, 64)),
      ),
      restaurants: RESTAURANT_NAMES.map((name, i) =>
        sign(
          signTexture(
            name,
            ['#ffd34d', '#c9302c', '#1d6f5a', '#3b1d12', '#f2b632', '#2f6fb3'][i % 6],
            ['#c9302c', '#ffffff', '#ffffff', '#ffb070', '#3b1d12', '#ffffff'][i % 6],
            512,
            64,
          ),
        ),
      ),
      supermarkets: SUPERMARKET_NAMES.map((name, i) =>
        sign(
          signTexture(
            name,
            ['#2f9e44', '#d9472b', '#2f6fb3', '#f2b632'][i % 4],
            ['#ffd34d', '#ffffff', '#ffffff', '#1a1033'][i % 4],
            512,
            64,
          ),
        ),
      ),
      schools: SCHOOL_NAMES.map((name) => sign(signTexture(name, '#2f6fb3', '#ffffff', 512, 64))),
      museums: MUSEUM_NAMES.map((name) => sign(signTexture(name, '#3a3328', '#ffd98a', 512, 64))),
      shops: [
        ['PHARMACY', '#1d6f5a', '#ffffff'],
        ['CAFE', '#3b1d12', '#ffb070'],
        ['BAKERY', '#d9472b', '#ffffff'],
        ['GOLD SHOP', '#c9302c', '#ffd34d'],
        ['PHO', '#2f6fb3', '#ffffff'],
        ['MINI MART', '#f2b632', '#1a1033'],
        ['PHONES', '#6b3fa0', '#ffffff'],
        ['BOOKS', '#1d3550', '#ffd98a'],
      ].map(([text, bg, fg]) => sign(signTexture(text, bg, fg))),
    },
    cross: sign(crossTexture()),
    awnings: [
      ['#d9302c', '#ffffff'],
      ['#1d6f5a', '#ffffff'],
      ['#2f6fb3', '#ffffff'],
      ['#f2b632', '#5a3a22'],
    ].map(
      ([a, b]) =>
        new THREE.MeshStandardMaterial({
          map: stripeTexture(a, b),
          roughness: 0.8,
          emissive: 0x220000,
          side: THREE.DoubleSide,
        }),
    ),
    shopOpen: sign(shopFrontTexture(true)),
    shopShut: new THREE.MeshStandardMaterial({
      map: shopFrontTexture(false),
      roughness: 0.6,
      metalness: 0.4,
    }),
    ledWall: sign(ledWallTexture()),
    clock: sign(clockTexture()),
    flag: new THREE.MeshBasicMaterial({ map: flagTexture(), side: THREE.DoubleSide }),
  };
}
