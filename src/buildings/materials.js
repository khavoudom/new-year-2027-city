// Materials shared by every building of a type. Sharing them lets the batch merge
// all buildings that use the same material into one mesh.
import {
  facadeTextures,
  signTexture,
  crossTexture,
  stripeTexture,
  shopFrontTexture,
  ledWallTexture,
  clockTexture,
  flagTexture,
} from './textures.js';

const WARM = ['#ffcf7a', '#ffe3a8', '#ffd98a'];

function facade(options, extra = {}) {
  const { map, emissiveMap } = facadeTextures(options);
  return new THREE.MeshStandardMaterial({
    map,
    emissive: 0xffffff,
    emissiveMap,
    emissiveIntensity: 1,
    roughness: 0.75,
    metalness: 0,
    ...extra,
  });
}

// Two versions of each facade, with different lit windows, so neighbours differ.
function facadePair(options, extra) {
  return [facade(options, extra), facade(options, extra)];
}

function standard(color, extra = {}) {
  return new THREE.MeshStandardMaterial({ color, roughness: 0.8, ...extra });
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
  const glassLook = { roughness: 0.3, metalness: 0.5 };
  return {
    // walls with windows
    office: facadePair(
      {
        wall: '#1d3550',
        glass: '#24405e',
        lit: ['#ffe9b8', '#cfe8ff', '#9ad0ff'],
        litRatio: 0.45,
        style: 'glass',
      },
      glassLook,
    ),
    skyscraper: facadePair(
      {
        wall: '#183048',
        glass: '#1f4a72',
        lit: ['#9ad0ff', '#cfe8ff', '#ffffff'],
        litRatio: 0.5,
        style: 'glass',
      },
      glassLook,
    ),
    apartment: facadePair({
      wall: '#c9b8a0',
      glass: '#3a3a46',
      lit: ['#ffcf7a', '#ffcf7a', '#9ad0ff'],
      litRatio: 0.4,
    }),
    hotel: facadePair({
      wall: '#4a3a5a',
      glass: '#2e2438',
      lit: ['#ffe3a8', '#ffd98a'],
      litRatio: 0.55,
    }),
    hospital: facadePair({
      wall: '#e6eaee',
      glass: '#5a7088',
      lit: ['#cfe8ff', '#e8f6ff'],
      litRatio: 0.7,
      style: 'wide',
    }),
    school: facadePair({
      wall: '#c98a4a',
      glass: '#4a3a2a',
      lit: ['#ffd98a'],
      litRatio: 0.5,
      style: 'wide',
    }),
    shophouse: ['#e8d8b8', '#d9c7a3', '#cfe0d0', '#f0c8b0'].map((wall) =>
      facade({ wall, glass: '#3a3a46', lit: WARM, litRatio: 0.45 }),
    ),

    // plain walls
    restaurantWall: standard(0x7a3a2a),
    supermarketWall: standard(0xf2f2f2),
    museumStone: standard(0xd9cba8, { emissive: 0x2a2010 }),
    mallWall: standard(0x2a2a3a, { metalness: 0.3 }),

    // shared parts
    roof: standard(0x3a3d46),
    darkMetal: standard(0x22252e, { metalness: 0.6, roughness: 0.4 }),
    lightMetal: standard(0x9aa0aa, { metalness: 0.8, roughness: 0.3 }),
    balcony: standard(0x6a5e50),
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

    // signs and pictures
    signs: {
      hotel: sign(signTexture('HOTEL', '#c9302c', '#ffd34d')),
      hospital: sign(signTexture('HOSPITAL', '#ffffff', '#d9302c')),
      supermarket: sign(signTexture('SUPERMARKET', '#2f9e44', '#ffd34d', 512, 64)),
      restaurant: sign(signTexture('NOODLE HOUSE', '#ffd34d', '#c9302c', 512, 64)),
      museum: sign(signTexture('NATIONAL MUSEUM', '#3a3328', '#ffd98a', 512, 64)),
      school: sign(signTexture('SCHOOL', '#2f6fb3', '#ffffff')),
      mall: sign(signTexture('CITY MALL', '#1a1a2a', '#ffc94a')),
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
    awning: new THREE.MeshStandardMaterial({
      map: stripeTexture('#d9302c', '#ffffff'),
      roughness: 0.8,
      emissive: 0x220000,
      side: THREE.DoubleSide,
    }),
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
