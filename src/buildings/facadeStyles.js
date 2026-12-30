// Recipes for facade looks. Each building type has a family of looks (wall colours,
// window shapes, lit-window colours); every call to a recipe makes a different one.
import { pick, between } from './details.js';

const WALLS = {
  glass: ['#2a4a6a', '#24405e', '#3a4a5a', '#2e4050', '#28384e', '#304a4a', '#3e3a52'],
  concrete: ['#c9b8a0', '#b8b0a4', '#d8d0c0', '#a8a098', '#c0a890', '#e0d8c8', '#b8c0c0'],
  brick: ['#8a4a3a', '#7a3a2a', '#9a5a40', '#7a4a3a'],
  dark: ['#4a4058', '#5a4a6a', '#3e4a5a', '#5a5048', '#4a3a3a', '#3a4a40'],
  white: ['#e6eaee', '#f0f0ea', '#dfe6e0'],
  pastel: ['#e8d8b8', '#d9c7a3', '#cfe0d0', '#f0c8b0', '#d8d0e8', '#e8e0a8', '#c8e0e8'],
  warm: ['#c98a4a', '#b8743a', '#d9a060', '#c0805a'],
};

const LIT = {
  warm: ['#ffcf7a', '#ffe3a8', '#ffd98a'],
  cool: ['#cfe8ff', '#9ad0ff', '#e8f6ff'],
  mixed: ['#ffe9b8', '#cfe8ff', '#9ad0ff', '#ffcf7a'],
  white: ['#fff6e0', '#ffffff', '#f0f0ff'],
  tv: ['#ffcf7a', '#ffcf7a', '#9ad0ff', '#b48cff'],
};

// Where a window sits inside one bay of one floor (fractions of the cell).
// A cell is twice as tall as it is wide on the wall.
const SHAPES = {
  square: { x: 0.22, y: 0.3, w: 0.56, h: 0.42 },
  tall: { x: 0.28, y: 0.14, w: 0.44, h: 0.7 },
  slit: { x: 0.38, y: 0.12, w: 0.24, h: 0.76 },
  band: { x: 0.02, y: 0.3, w: 0.96, h: 0.42 },
  glass: { x: 0.03, y: 0.06, w: 0.94, h: 0.78 },
  small: { x: 0.3, y: 0.34, w: 0.4, h: 0.32 },
};

const FRAMES = [
  'rgba(150,170,190,.6)',
  'rgba(60,60,70,.8)',
  'rgba(160,120,70,.7)',
  'rgba(220,220,220,.5)',
];

function recipe(walls, glassFor, shapes, lights, litMin, litMax, extra = {}) {
  const wall = pick(walls);
  return {
    wall,
    glass: glassFor(wall),
    shape: SHAPES[pick(shapes)],
    lit: LIT[pick(lights)],
    litRatio: between(litMin, litMax),
    frame: Math.random() < 0.5 ? pick(FRAMES) : null,
    bandEvery: Math.random() < 0.4 ? pick([4, 8]) : 0,
    ...extra,
  };
}

const darkGlass = () => pick(['#24405e', '#1f4a72', '#2a3a50', '#203040', '#2a2a3a', '#304050']);
const greyGlass = () => pick(['#3a3a46', '#2e3440', '#40404a', '#2a3038']);

export const FACADE_RECIPES = {
  office: () =>
    recipe(
      WALLS.glass,
      darkGlass,
      ['glass', 'band', 'glass'],
      ['mixed', 'cool', 'white'],
      0.3,
      0.6,
      { metal: true },
    ),
  skyscraper: () =>
    recipe(
      WALLS.glass,
      darkGlass,
      ['glass', 'glass', 'band'],
      ['cool', 'white', 'mixed'],
      0.35,
      0.65,
      { metal: true },
    ),
  apartment: () =>
    recipe(
      [...WALLS.concrete, ...WALLS.brick],
      greyGlass,
      ['square', 'tall', 'small'],
      ['warm', 'tv', 'mixed'],
      0.25,
      0.5,
    ),
  hotel: () =>
    recipe(
      [...WALLS.dark, ...WALLS.concrete, ...WALLS.brick],
      greyGlass,
      ['tall', 'band', 'square'],
      ['warm', 'warm', 'mixed'],
      0.45,
      0.75,
    ),
  hospital: () =>
    recipe(
      WALLS.white,
      () => pick(['#5a7088', '#4a6078', '#607890']),
      ['band', 'square'],
      ['cool', 'white'],
      0.6,
      0.85,
    ),
  school: () =>
    recipe(
      [...WALLS.warm, ...WALLS.brick, ...WALLS.concrete],
      greyGlass,
      ['band', 'square'],
      ['warm', 'white'],
      0.35,
      0.6,
    ),
  shophouse: () =>
    recipe(WALLS.pastel, greyGlass, ['tall', 'square', 'slit'], ['warm', 'tv'], 0.3, 0.55),
};

// How many different looks each type gets. Buildings pick one at random.
export const FACADE_VARIANTS = {
  office: 6,
  skyscraper: 5,
  apartment: 6,
  hotel: 5,
  hospital: 3,
  school: 3,
  shophouse: 7,
};
