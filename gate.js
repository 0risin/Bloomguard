import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import B from "./balance.json";
export function fort(T, scene, height) {
  const root = new T.Group();
  scene.add(root);
  const materials = new Map();
  function block(x, y, z, w, h, d, color, top = false) {
    const geom = top ? new T.ConeGeometry(w, h, 8) : new T.BoxGeometry(w, h, d);
    geom.translate(x, y, z);
    if (!materials.has(color)) materials.set(color, []);
    materials.get(color).push(geom);
  }
  for (const i of [-1, 1]) {
    const x = i * 1.98;
    block(x, 0.82, 0, 0.94, 2, 1.08, 0x72658e);
    block(x, 0.26, 0, 1.12, 0.48, 1.2, 0xa39ab0);
    block(x, 1.55, 0, 1.13, 0.32, 1.15, 0xf2cec1);
    block(x, 2, 0, 0.82, 0.9, 0.95, 0xffd5a5);
    block(x, 2.77, 0, 0.93, 1.05, 1, 0x168181, true);
    block(x, 3.32, 0, 0.19, 0.32, 1, 0xffc036, true);
    block(x, 1.95, 0.51, 0.28, 0.5, 0.08, 0x733559);
  }
  for (let i = -4; i <= 4; i++) {
    block(i * 0.34, 0.57, 0, 0.3, 1.5, 0.21, 0x9f4e3b);
    block(i * 0.34, 1.46, 0, 0.21, 0.4, 0.21, 0xffd365, true);
  }
  for (const h of [0.33, 1.09]) block(0, h, 0.17, 3.35, 0.15, 0.18, 0xf7a947);
  for (const [color, geos] of materials) {
    const m = new T.Mesh(
      mergeGeometries(geos),
      new T.MeshStandardMaterial({ color, flatShading: true }),
    );
    m.castShadow = true;
    root.add(m);
    geos.forEach((g) => g.dispose());
  }
  return (gate, time, season) => {
    root.visible = !!gate?.hp;
    if (!root.visible) return;
    root.position.set(gate.x, height(gate.x, gate.y, season) - 0.09, gate.y);
    root.rotation.y = gate.angle;
    const t = Math.min(1, (time - gate.born) * 2);
    root.scale.y = 1 - Math.cos(t * 10) * (1 - t) ** 3;
    root.rotation.x = (gate.flash || 0) * -0.16;
  };
}
