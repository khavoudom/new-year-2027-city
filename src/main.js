// New Year 2027 3D city celebration (Three.js r128).
// This file builds the city from the modules in this folder and runs the animation loop.
import { $ } from './config.js';
import { createRenderer, createScene, createCamera } from './renderer.js';
import { createSkyAndLights } from './lighting.js';
import { createPlaza, createPlazaStringLights } from './plaza.js';
import { createWater } from './water.js';
import { createBoats } from './boats.js';
import { createBuildingKit } from './buildings/kit.js';
import { createBuildings } from './buildings/index.js';
import { createLandmarks } from './landmarks/index.js';
import { createCityGround } from './cityGround.js';
import { createTrees } from './trees.js';
import { createStreetLamps } from './lamps.js';
import { createCars } from './cars.js';
import { createBillboards } from './billboards.js';
import { createFlags } from './flags.js';
import { createTower } from './tower.js';
import { createCrowd } from './crowd.js';
import { createSearchlights } from './searchlights.js';
import { createFireworks } from './fireworks.js';
import { createConfetti } from './confetti.js';
import { createCameraControls } from './camera/index.js';
import { createCountdown } from './countdown.js';
import { createSounds } from './audio/index.js';

function start() {
  const canvas = $('scene');
  const renderer = createRenderer(canvas);
  if (!renderer) {
    $('load').textContent = 'This device cannot show 3D graphics (WebGL is off or not supported).';
    return;
  }
  const scene = createScene();
  const camera = createCamera(renderer);

  // build the city
  createSkyAndLights(scene);
  createPlaza(scene);
  const animateLanterns = createWater(scene);
  const moveBoats = createBoats(scene);
  const buildingKit = createBuildingKit();
  const { parks, bldgs } = createBuildings(buildingKit);
  const landmarks = createLandmarks(scene, buildingKit);
  bldgs.push(...landmarks.footprints);
  buildingKit.finish(scene);
  createCityGround(scene, parks);
  createTrees(scene, parks, bldgs);
  const lampSpots = createStreetLamps(scene);
  const moveCars = createCars(scene);
  const { updateScreens, frameMat } = createBillboards(scene, bldgs, lampSpots);
  const swayFlags = createFlags(scene, frameMat);
  const tower = createTower(scene);
  createPlazaStringLights(scene);
  const animateCrowd = createCrowd(scene, bldgs);
  const sweepBeams = createSearchlights(scene);
  const sounds = createSounds(camera, $('sound'));
  const fireworks = createFireworks(scene, sounds);
  const confetti = createConfetti(scene, camera);

  // controls and countdown
  const cameraControls = createCameraControls(canvas, camera, fireworks, bldgs);
  const countdown = createCountdown({
    drawScreen: tower.drawScreen,
    startShow: (seconds) => {
      fireworks.startShow(seconds);
      confetti.start(seconds);
    },
    randLaunch: fireworks.randLaunch,
    sounds,
  });

  // animation loop
  const clock = new THREE.Clock();
  function frame() {
    const dt = Math.min(clock.getDelta(), 0.05);
    const t = clock.elapsedTime;
    cameraControls.update(dt);
    // the last minute before midnight (and the celebration after it)
    const near = countdown.remaining() < 60000 || countdown.isCelebrated();
    fireworks.autoLaunch(dt, near);
    animateCrowd(t, near);
    animateLanterns(t, dt);
    moveCars(dt);
    swayFlags(t);
    updateScreens(t, dt);
    moveBoats(t, dt);
    landmarks.update(t);
    sweepBeams(t);
    fireworks.fadeFlash(dt);
    tower.spinBall(t, dt);
    fireworks.update(dt);
    confetti.update(t, dt);
    renderer.render(scene, camera);
    requestAnimationFrame(frame);
  }
  $('load').style.display = 'none';
  frame();
}
start();
