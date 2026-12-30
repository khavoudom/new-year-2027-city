// "2027" flag banners on poles around the plaza, swaying.

// The flags stand this far from the middle: on the plaza's edge, clear of the cars.
const FLAG_RING = 30.4;

export function createFlags(scene, frameMat) {
  const flags = [];
  {
    const cols = [
      ['#ffc94a', '#3a0f5c'],
      ['#ff5fa2', '#10224a'],
      ['#7fd8ff', '#0b2140'],
      ['#7dffb2', '#0f3324'],
    ];
    const flagMaterials = cols.map(([a, b]) => {
      const canvas = document.createElement('canvas');
      canvas.width = 128;
      canvas.height = 256;
      const ctx = canvas.getContext('2d');
      ctx.fillStyle = b;
      ctx.fillRect(0, 0, 128, 256);
      ctx.fillStyle = a;
      ctx.fillRect(0, 0, 128, 14);
      ctx.fillRect(0, 242, 128, 14);
      ctx.textAlign = 'center';
      ctx.font = '900 46px "Big Shoulders Display",Impact,sans-serif';
      ctx.fillText('20', 64, 110);
      ctx.fillText('27', 64, 160);
      ctx.font = '600 16px "DM Sans",sans-serif';
      ctx.fillStyle = '#fff';
      ctx.fillText('HAPPY', 64, 205);
      ctx.fillText('NEW YEAR', 64, 225);
      const texture = new THREE.CanvasTexture(canvas);
      return new THREE.MeshStandardMaterial({
        map: texture,
        emissive: 0xffffff,
        emissiveMap: texture,
        emissiveIntensity: 0.5,
        side: THREE.DoubleSide,
      });
    });
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2 + 0.1,
        x = Math.cos(a) * FLAG_RING,
        z = Math.sin(a) * FLAG_RING;
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.12, 9, 6), frameMat);
      pole.position.set(x, 4.5, z);
      scene.add(pole);
      const flag = new THREE.Mesh(
        new THREE.PlaneGeometry(1.4, 2.8),
        flagMaterials[i % flagMaterials.length],
      );
      flag.geometry.translate(0.75, 0, 0);
      flag.position.set(x, 7.2, z);
      flag.rotation.y = Math.atan2(x, z) + Math.PI / 2;
      scene.add(flag);
      flags.push({
        f: flag,
        base: flag.rotation.y,
        ph: i,
      });
    }
  }
  return function swayFlags(t) {
    flags.forEach((o) => (o.f.rotation.y = o.base + Math.sin(t * 1.6 + o.ph) * 0.25));
  };
}
