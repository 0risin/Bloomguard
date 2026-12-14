import { height } from "./relief.js";
// The valley festival. Every moving piece shares one of five reusable batches.
export function ambience(T, scene) {
  let region = 0;
  const { sin, cos, PI } = Math;
  const pose = new T.Object3D(),
    tint = new T.Color();
  const lit = new T.MeshLambertMaterial({ flatShading: true });
  const batches = [];
  function batch(name, geometry, capacity, material = lit) {
    const mesh = new T.InstancedMesh(geometry, material, capacity);
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
    mesh.setColorAt(0, tint);
    mesh.instanceColor.setUsage(T.DynamicDrawUsage);
    mesh.count = 0;
    mesh.frustumCulled = false;
    mesh.name = name;
    scene.add(mesh);
    batches.push(mesh);
    return mesh;
  }
  const bead = batch("Festival", new T.IcosahedronGeometry(1), 310);
  const bar = batch("Garlands", new T.BoxGeometry(1, 1, 1), 44);
  const cloth = batch("Bunting", new T.ConeGeometry(1, 1, 6), 24);
  const vapor = batch(
    "Hearth",
    new T.IcosahedronGeometry(1, 1),
    12,
    new T.MeshBasicMaterial({
      transparent: true,
      opacity: 0.46,
      depthWrite: false,
    }),
  );
  // A soft radial texture for lanterns and the twilight fireflies.
  const pixels = new Uint8Array(32 * 32 * 4);
  for (let i = 0; i < 1024; i++) {
    const d = Math.hypot((i % 32) - 15.5, Math.floor(i / 32) - 15.5) / 15.5;
    pixels[i * 4] = pixels[i * 4 + 1] = pixels[i * 4 + 2] = 255;
    pixels[i * 4 + 3] = 255 * Math.max(0, 1 - d) ** 3;
  }
  const texture = new T.DataTexture(pixels, 32, 32);
  texture.magFilter = T.LinearFilter;
  texture.needsUpdate = true;
  const glow = batch(
    "Lights",
    new T.PlaneGeometry(1, 1).rotateX(-0.91),
    70,
    new T.MeshBasicMaterial({
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
      map: texture,
    }),
  );
  function part(
    mesh,
    color,
    x,
    y,
    z,
    w,
    h = w,
    d = w,
    yaw = 0,
    roll = 0,
    pitch = 0,
  ) {
    pose.position.set(x, y + height(x, z, region), z);
    pose.rotation.set(pitch, yaw, roll, "YXZ");
    pose.scale.set(w, h, d);
    pose.updateMatrix();
    mesh.setColorAt(mesh.count, tint.setHex(color));
    mesh.setMatrixAt(mesh.count++, pose.matrix);
  }
  const ribbons = [
    [0xff3569, 0xffd441, 0x24d4bc, 0xfff8d7],
    [0xc64054, 0xffdf39, 0x923f71, 0xff8932],
    [0x7886ff, 0xffff80, 0x23f0ff, 0xff6ba5],
  ];
  const petals = [
    [0xff87a5, 0xffd6e0, 0xfffadd],
    [0xffcd28, 0xff713b, 0xff9f33],
    [0x88ffff, 0xffef60, 0xeaff8d],
  ];
  const white = 0xfff1de,
    dark = 0x422739,
    gold = 0xffb52a;
  function streamer(time, side, season) {
    const z = -7.55;
    for (let i = 0; i < 2; i++) {
      const x = side * (2.76 + 4.54 * i);
      part(bar, 0x804632, x, 1.08, z, 0.095, 2.16, 0.095);
      part(bar, dark, x, 2.11, z, 0.34, 0.1, 0.34);
      part(bead, 0xffed83, x, 2.31, z, 0.17, 0.22, 0.17);
      part(bar, gold, x, 2.52, z, 0.35, 0.08, 0.35);
      part(bead, dark, x, 2.6, z, 0.072);
      part(glow, 0xffb83a, x, 2.39, z + 0.18, season === 2 ? 2.45 : 1.55);
    }
    let y = 2.03;
    for (let i = 1; i <= 9; i++) {
      const x = side * (2.76 + ((i - 0.5) * 4.54) / 9);
      const next = 2.03 - 0.32 * sin((PI * i) / 9);
      const angle = Math.atan((next - y) * 1.98) * side;
      const wind = sin(time * 4 - x * 1.1);
      part(bar, 0x7d4237, x, (next + y) / 2, z, 0.54, 0.035, 0.035, 0, angle);
      part(
        cloth,
        ribbons[season][(i + side) % 4],
        x + 0.045 * wind,
        (next + y) / 2 - 0.22,
        z + 0.075,
        0.235,
        0.49,
        0.038,
        wind * 0.28,
        PI + angle + wind * 0.18,
        -0.36 + wind * 0.24,
      );
      y = next;
    }
  }
  // Two families of tiny rabbits hopping from the cottages to the castle.
  function villager(time, side, j, season) {
    const phase = time * (0.67 + j * 0.09) + side * 2 + j * 3;
    const x = side * (3.12 + (side > 0 ? 0.62 : 0.39) * sin(phase));
    const z = -8.52 + j * 2.92 + 0.28 * cos(phase);
    const walk = cos(phase) * side;
    const hop = Math.max(0, sin(phase * 12)) * Math.abs(walk);
    const y = 0.18 + 0.19 * hop;
    const coat = ribbons[season][j + (side > 0 ? 2 : 0)];
    part(bead, 0x567042, x, 0.016, z, 0.22, 0.018, 0.14);
    part(bead, coat, x, y, z, 0.18, 0.21, 0.17);
    part(bead, white, x, y + 0.25, z, 0.235, 0.215, 0.21);
    for (let s = -1; s <= 1; s += 2) {
      part(
        bead,
        white,
        x + s * 0.098,
        y + 0.46,
        z,
        0.069,
        0.175,
        0.064,
        0,
        -s * 0.2 + walk * 0.16,
      );
      part(
        bead,
        0xff918a,
        x + s * 0.105,
        y + 0.48,
        z + 0.041,
        0.037,
        0.113,
        0.029,
        0,
        -s * 0.2 + walk * 0.16,
      );
      part(
        bead,
        dark,
        x + s * 0.075 + walk * 0.066,
        y + 0.306,
        z + 0.17,
        0.032,
        0.044,
        0.032,
      );
      part(
        bead,
        white,
        x + s * 0.102 + walk * 0.07,
        y - 0.117,
        z + 0.076,
        0.085,
        0.064,
        0.11,
      );
    }
    part(bead, 0xff6997, x + walk * 0.062, y + 0.251, z + 0.2, 0.034);
    part(bead, white, x - walk * 0.19, y, -0.11 + z, 0.096);
  }
  function butterfly(t, i, side, season) {
    const a = t * 0.9 + i * 8.15;
    const x = side * (6.78 + 1.52 * sin(a)),
      z = -2.6 + i * 2.35 + cos(a * 1.7);
    const y = 0.93 + 0.32 * sin(a * 2.2) + 0.12 * sin(t * 7);
    const yaw = side * Math.atan2(1.52 * cos(a), -1.7 * sin(a * 1.7));
    const flap = 0.65 + 0.61 * sin(t * 19 + i);
    part(bead, dark, x, y, z, 0.041, 0.045, 0.155, yaw);
    for (let s = -1; s <= 1; s += 2) {
      for (let j = 0; j < 2; j++) {
        const d = (j ? 0.106 : 0.154) * s;
        const dx = d * cos(flap),
          dz = j ? -0.075 : 0.076;
        part(
          bead,
          j ? gold : ribbons[season][i % 3],
          x + dx * cos(yaw) + dz * sin(yaw),
          y + Math.abs(d) * sin(flap),
          z - dx * sin(yaw) + dz * cos(yaw),
          Math.abs(d) * 1.12,
          0.025,
          j ? 0.09 : 0.14,
          yaw,
          s * flap,
        );
      }
    }
  }
  return function tick(time, season, home, wave) {
    region = season;
    for (let i = 0; i < batches.length; i++) batches[i].count = 0;
    for (let side = -1; side <= 1; side += 2) {
      streamer(time, side, season);
      if (home || wave >= 2) {
        villager(time, side, 0, season);
        if (home || wave >= 5) villager(time, side, 1, season);
      }
      if (season !== 2)
        for (let i = 0; i < 4; i++) butterfly(time, i, side, season);
    }
    for (let i = 0; i < 10; i++) {
      const u = (time * 0.31 + i * 0.1) % 1;
      const drift = 1.86 * u * u + u * 0.16 * sin(8 * u + time);
      const r = (0.12 + 0.27 * u) * Math.min(1, (1 - u) * 4, u * 10);
      part(
        vapor,
        0xfff6ea,
        1.015 + drift,
        3.43 + u * 2.55,
        -8.22 - 0.56 * u,
        r * 1.28,
        r,
        r,
        time * 0.55 + i,
      );
    }
    for (let i = 0; i < 56; i++) {
      const q = i * 37.27,
        side = i % 2 ? 1 : -1;
      const u = (time * (0.095 + 0.019 * cos(q)) + i * 0.618) % 1;
      const x = side * (6.69 + 1.82 * cos(q)) + sin(time * 0.88 + q) + u * 0.8;
      const z = 13 * sin(i * 5.34) + 0.74 * cos(time + q);
      const color = petals[season][i % 3];
      if (season === 2) {
        const y = 1 + 0.64 * sin(time * 1.65 + q);
        const r = 0.042 + 0.032 * cos(time * 3 + q);
        part(bead, color, x, y, z, r);
        part(glow, color, x, y + 0.055, z + 0.046, r * 19);
      } else {
        const r =
          (season === 1 ? 0.147 : 0.103) * Math.min(1, u * 7, (1 - u) * 9);
        part(
          bead,
          color,
          x,
          5.4 * (1 - u),
          z,
          r,
          r * 0.18,
          r * 0.56,
          q + time * 2,
          sin(time * 3 + q),
          time + q,
        );
      }
    }
    for (let i = 0; i < batches.length; i++) {
      const m = batches[i];
      m.instanceMatrix.needsUpdate = true;
      m.instanceColor.needsUpdate = true;
    }
  };
}
