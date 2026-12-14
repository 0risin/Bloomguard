import * as T from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { height } from "./relief.js";
export function winter(scene) {
  const group = new T.Group(),
    parts = [],
    lights = [];
  scene.add(group);
  function put(g, c, x, y, z, glow = false) {
    const rgb = new T.Color(c),
      colors = new Float32Array(g.attributes.position.count * 3);
    for (let i = 0; i < colors.length; i += 3) rgb.toArray(colors, i);
    g.setAttribute("color", new T.BufferAttribute(colors, 3));
    g.translate(x, y, z);
    (glow ? lights : parts).push(g);
  }
  const ball = (x, y, z, r, c) =>
    put(new T.SphereGeometry(r, 8, 6), c, x, y, z, true);
  const colors = [0xff3249, 0xffd347, 0x55ffcc, 0xfffdd4];
  for (const [x, z, h] of [
    [-4, -3.7, 1.3],
    [4.4, -5, 1],
    [-7, 1, 0.95],
    [7.6, 6, 0.86],
    [-6.9, 6.6, 0.69],
  ]) {
    put(new T.CylinderGeometry(0.24, 0.29, 1, 7), 0x6a3440, x, 0.5, z);
    for (let j = 0; j < 3; j++) {
      const r = (1.34 - j * 0.26) * h,
        y = (1.36 + j * 0.89) * h;
      put(new T.ConeGeometry(r, 2 * h, 9), 0x057456 + j * 0x001002, x, y, z);
      put(
        new T.ConeGeometry(r * 0.83, 1.75 * h, 9),
        0xd6faff,
        x,
        y + 0.24 * h,
        z,
      );
      for (let i = 0; i < 12; i++) {
        const a = (i * Math.PI) / 6 + j;
        ball(
          x + r * 0.86 * Math.sin(a),
          y - 0.67 * h,
          z + r * 0.86 * Math.cos(a),
          0.105 * h,
          colors[(i + j) % 4],
        );
      }
    }
    for (let i = 0; i < 5; i++) {
      const a = (i * Math.PI * 2) / 5;
      put(
        new T.ConeGeometry(0.15 * h, 0.46 * h, 5).rotateZ(a),
        0xffd258,
        x - 0.21 * h * Math.sin(a),
        4.21 * h + 0.21 * h * Math.cos(a),
        z,
        true,
      );
    }
    for (let i = -1; i <= 1; i++) {
      const px = x + i * 0.65,
        pz = z + 1;
      put(new T.BoxGeometry(0.61, 0.55, 0.57), colors[i + 1], px, 0.29, pz);
      put(new T.BoxGeometry(0.105, 0.61, 0.6), 0xffef99, px, 0.3, pz);
      put(new T.BoxGeometry(0.64, 0.095, 0.6), 0xffef99, px, 0.36, pz);
    }
  }
  for (let i = 0; i <= 36; i++) {
    const x = i / 3 - 6;
    ball(x, 3.8 + 0.51 * Math.cos(x * 1.52), -6.9, 0.104, colors[i % 4]);
  }
  const lit = new T.MeshBasicMaterial({ vertexColors: true });
  group.add(
    new T.Mesh(
      mergeGeometries(parts),
      new T.MeshStandardMaterial({ vertexColors: true }),
    ),
    new T.Mesh(mergeGeometries(lights), lit),
  );
  const snow = new T.BufferGeometry(),
    dots = new Float32Array(360 * 3);
  snow.setAttribute("position", new T.BufferAttribute(dots, 3));
  const flakes = new T.Points(
    snow,
    new T.PointsMaterial({
      color: 0xffffff,
      size: 0.077,
      transparent: true,
      opacity: 0.88,
    }),
  );
  flakes.frustumCulled = false;
  scene.add(flakes);
  return (t, on, season) => {
    group.visible = flakes.visible = on;
    if (!on) return;
    group.position.y = height(0, -5, season);
    lit.color.setScalar(0.85 + 0.15 * Math.sin(t * 4));
    for (let i = 0; i < 360; i++) {
      dots[3 * i] = ((i * 7.31) % 23) - 11.5 + Math.sin(t + i);
      dots[3 * i + 1] = 14 - ((i * 3.153 + t * (1 + (i % 4) * 0.31)) % 14);
      dots[3 * i + 2] = ((i * 4.74) % 35) - 20;
    }
    snow.attributes.position.needsUpdate = true;
  };
}
