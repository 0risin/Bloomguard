// Vertex-painted miniatures. Batch by moving part, so trim costs no extra draws.
const models = new Map();
export function building(T, type, level = 1) {
  const key = type === 1 ? "tower" + level : type;
  if (models.has(key)) return models.get(key).clone();
  const group = new T.Group();
  const cream = 0xffe6af,
    stone = 0xc6b7b0,
    shadow = 0x807084,
    wood = 0x824138,
    dark = 0x482935,
    gold = 0xffb634,
    light = 0xffef79,
    rose = 0xff3666,
    teal = 0x0c6274,
    aqua = 0x20b2b1;
  const p = Math.PI;
  let pos = [],
    col = [],
    nor = [];
  function part(g, color, x, y, z, rz = 0, rx = 0, ry = 0) {
    g.rotateZ(rz);
    g.rotateX(rx);
    g.rotateY(ry);
    g.translate(x, y, z);
    const c = new T.Color(color);
    const { position, normal } = g.attributes;
    for (let i = 0; i < (g.index?.count ?? position.count); i++) {
      const n = g.index ? g.index.getX(i) : i;
      pos.push(position.getX(n), position.getY(n), position.getZ(n));
      nor.push(normal.getX(n), normal.getY(n), normal.getZ(n));
      col.push(c.r, c.g, c.b);
    }
  }
  function finish(name) {
    const g = new T.BufferGeometry();
    for (const [k, a] of [
      ["position", pos],
      ["normal", nor],
      ["color", col],
    ])
      g.setAttribute(k, new T.Float32BufferAttribute(a, 3));
    const m = new T.Mesh(
      g,
      new T.MeshStandardMaterial({
        vertexColors: true,
        roughness: 0.82,
        flatShading: true,
      }),
    );
    pos = [];
    nor = [];
    col = [];
    m.castShadow = true;
    m.receiveShadow = true;
    m.name = name;
    group.add(m);
    return m;
  }
  const box = (c, x, y, z, w, h, d, ...rot) =>
    part(new T.BoxGeometry(w, h, d), c, x, y, z, ...rot);
  const drum = (c, x, y, z, r, h, top = r, n = 10) =>
    part(new T.CylinderGeometry(top, r, h, n), c, x, y, z);
  const gem = (c, x, y, z, r) =>
    part(new T.IcosahedronGeometry(r, 0), c, x, y, z);
  function flag(x, y, z) {
    drum(wood, x, y + 0.31, z, 0.028, 0.65);
    gem(gold, x, y + 0.66, z, 0.073);
    box(rose, x + 0.19, y + 0.45, z, 0.38, 0.28, 0.05, 0.06);
    box(rose, x + 0.48, y + 0.42, z + 0.05, 0.25, 0.23, 0.05, -0.13, 0, -0.32);
    box(light, x + 0.18, y + 0.45, z + 0.035, 0.12, 0.12, 0.03, p / 4);
  }
  function spire(x, z, y, r, h, a, b) {
    drum(dark, x, y, z, r, 0.1);
    for (let i = 0; i < 3; i++)
      drum(
        i % 2 ? a : b,
        x,
        y + (h * (i + 0.5)) / 3,
        z,
        r * (1 - i * 0.31),
        h / 3,
        r * (0.58 - i * 0.29),
      );
    gem(gold, x, y + h, z, 0.09);
  }
  function windowAt(x, y, z, w) {
    box(wood, x, y, z, w, w * 1.25, 0.1);
    box(light, x, y, z + 0.055, w * 0.74, w * 0.98, 0.045);
    box(wood, x, y, z + 0.09, w * 0.1, w, 0.03);
    box(wood, x, y + 0.04, z + 0.09, w * 0.85, w * 0.09, 0.03);
    box(wood, x, y - w * 0.62, z + 0.05, w * 1.3, 0.085, 0.18);
  }
  function flower(x, z) {
    gem(0x439649, x, 0.25, z, 0.26);
    gem(0x86c542, x - 0.12, 0.21, z, 0.18);
    gem(rose, x + 0.09, 0.35, z + 0.085, 0.107);
    gem(light, x - 0.09, 0.32, z + 0.115, 0.076);
  }
  function heart(x, y, z, s) {
    // Tilt the badge up toward the player.
    const a = -0.52;
    for (const side of [-1, 1]) {
      part(
        new T.CylinderGeometry(0.28 * s, 0.28 * s, 0.14, 10),
        rose,
        x + side * 0.24 * s,
        y + 0.18 * s * Math.cos(a),
        z + 0.18 * s * Math.sin(a),
        0,
        p / 2 + a,
      );
    }
    box(
      rose,
      x,
      y - 0.06 * s,
      z + 0.034 * s,
      0.71 * s,
      0.71 * s,
      0.14,
      p / 4,
      a,
    );
    gem(0xffc7cf, x - 0.24 * s, y + 0.28 * s, z - 0.062 * s, 0.074 * s);
  }
  function house(w, d, h, a, b) {
    const z = d / 2;
    box(stone, 0, 0.19, 0, w + 0.12, 0.38, d + 0.12);
    box(cream, 0, h / 2 + 0.15, 0, w, h - 0.3, d);
    for (const side of [-1, 1]) {
      for (const end of [-1, 1])
        box(wood, side * (w / 2 - 0.06), h / 2, end * z, 0.14, h, 0.15);
      windowAt(w * 0.32 * side, h * 0.54, z + 0.04, w * 0.15);
      flower(w * 0.42 * side, z + 0.16);
    }
    for (const y of [0.34, h - 0.07])
      box(wood, 0, y, 0, w + 0.1, 0.13, d + 0.13);
    box(dark, 0, h * 0.32, z + 0.07, w * 0.29, h * 0.64, 0.16);
    box(wood, 0, h * 0.29, z + 0.16, w * 0.225, h * 0.58, 0.07);
    for (const y of [0.19, h * 0.44])
      box(gold, 0, y, z + 0.21, w * 0.23, 0.051, 0.035);
    gem(gold, w * 0.065, h * 0.29, z + 0.235, 0.051);
    const slope = 0.81,
      rise = w * 0.5 * slope;
    const tri = new T.Shape();
    tri.moveTo(-w / 2, 0);
    tri.lineTo(w / 2, 0);
    tri.lineTo(0, rise);
    tri.closePath();
    part(
      new T.ExtrudeGeometry(tri, { depth: d, bevelEnabled: false }),
      cream,
      0,
      h,
      -z,
    );
    box(wood, 0, h + rise * 0.44, z + 0.045, 0.12, rise * 0.92, 0.1);
    const span = w * 0.5 + 0.22;
    for (const side of [-1, 1]) {
      for (let j = 0; j < 4; j++) {
        const x = (span * (j + 0.5)) / 4;
        box(
          j % 2 ? a : b,
          x * side,
          h + rise - x * slope + 0.1,
          0,
          span * 0.36,
          0.16,
          d + 0.55,
          -side * Math.atan(slope),
        );
        box(
          wood,
          x * side,
          h + rise - x * slope + 0.06,
          z + 0.29,
          span * 0.36,
          0.14,
          0.08,
          -side * Math.atan(slope),
        );
      }
    }
    box(a, 0, h + rise + 0.17, 0, 0.22, 0.21, d + 0.72);
    box(stone, w * 0.29, h + rise - 0.23, -d * 0.25, 0.33, 0.93, 0.35);
    box(wood, w * 0.29, h + rise + 0.22, -d * 0.25, 0.43, 0.14, 0.44);
  }
  if (type === 0) {
    house(2.94, 2.38, 1.97, teal, aqua);
    box(stone, 0, 0.11, 1.64, 1.22, 0.22, 0.49);
    box(shadow, 0, 0.045, 1.93, 1.46, 0.09, 0.19);
    for (const side of [-1, 1]) {
      const x = side * 1.76;
      drum(stone, x, 1.24, 0.39, 0.61, 2.48, 0.55);
      for (const y of [0.24, 1.17, 2.43]) drum(shadow, x, y, 0.39, 0.66, 0.17);
      drum(cream, x, 2.66, 0.39, 0.67, 0.4);
      drum(gold, x, 2.87, 0.39, 0.72, 0.11);
      windowAt(x, 1.89, 0.94, 0.33);
      spire(x, 0.39, 2.98, 0.8, 1.25, teal, aqua);
      flag(x, 4.23, 0.39);
      flower(x, 1.23);
    }
    drum(cream, 0, 2.79, -0.95, 0.73, 1.16);
    spire(0, -0.95, 3.38, 0.98, 1.12, teal, aqua);
    flag(0, 4.5, -0.95);
    part(
      new T.CylinderGeometry(0.58, 0.58, 0.17, 12),
      gold,
      0,
      2.65,
      1.58,
      0,
      p / 2 - 0.52,
    );
    heart(0, 2.72, 1.72, 0.92);
  } else if (type === 1) {
    const y = 2.7 + 0.25 * (level - 1),
      magic = [0, 0x21ecff, 0xd78aff, 0xff5588, 0xffcb37, 0x71ffd9, 0xffffff][
        level
      ];
    drum(shadow, 0, 0.12, 0, 0.86, 0.24, 0.8, 8);
    drum(stone, 0, 0.37, 0, 0.77, 0.32, 0.6, 8);
    drum(cream, 0, (y - 0.38) / 2, 0, 0.57, y - 1.32, 0.42, 8);
    for (let i = 0; i < 8; i++) {
      const a = (i * p) / 4;
      box(
        teal,
        0.485 * Math.sin(a),
        (y - 0.38) / 2,
        0.485 * Math.cos(a),
        0.12,
        y - 1.25,
        0.135,
        0,
        -0.108,
        a,
      );
    }
    for (let i = 0; i < level; i++)
      drum(
        gold,
        0,
        0.58 + i * 0.245,
        0,
        0.625 - i * 0.024,
        0.11,
        0.62 - i * 0.024,
        8,
      );
    drum(teal, 0, y - 0.9, 0, 0.49, 0.42, 0.8, 8);
    drum(gold, 0, y - 0.68, 0, 0.82, 0.13, 0.8, 8);
    drum(aqua, 0, y - 0.54, 0, 0.73, 0.18, 0.52, 8);
    for (let i = 0; i < 4; i++) {
      const a = (i * p) / 2 + p / 4;
      drum(
        gold,
        Math.sin(a) * 0.67,
        y - 0.4,
        Math.cos(a) * 0.67,
        0.147,
        0.48,
        0,
        5,
      );
    }
    finish("tower");
    part(new T.IcosahedronGeometry(0.436, 1), magic, 0, y, 0);
    gem(0xffffff, -0.13, y + 0.27, 0.31, 0.1);
    const orb = finish("orb");
    orb.material.emissive.set(magic);
    orb.material.emissiveIntensity = 0.54;
  } else if (type === 2) {
    house(2, 1.57, 1.29, 0xb93b3b, 0xf87541);
    windowAt(0, 1.56, 1, 0.28);
  } else {
    drum(stone, 0, 0.16, 0, 1, 0.32, 0.95);
    drum(cream, 0, 1.33, 0, 0.925, 2.28, 0.6);
    for (const y of [0.28, 1.15, 2.39]) drum(wood, 0, y, 0, 1 - y * 0.12, 0.13);
    box(wood, 0, 0.55, 0.88, 0.47, 0.86, 0.15);
    gem(gold, 0.14, 0.58, 0.995, 0.05);
    spire(0, 0, 2.52, 0.98, 1.02, 0xc73c43, 0xf5753d);
    flower(-0.58, 0.81);
    flower(0.61, 0.79);
    part(
      new T.CylinderGeometry(0.16, 0.16, 0.66, 8),
      wood,
      0,
      2.02,
      0.82,
      0,
      p / 2,
    );
    finish("mill");
    for (let i = 0; i < 4; i++) {
      const a = (i * p) / 2;
      box(
        wood,
        -Math.sin(a) * 0.69,
        Math.cos(a) * 0.69,
        0,
        0.1,
        1.38,
        0.095,
        a,
      );
      for (let j = 0; j < 5; j++) {
        const r = 0.5 + j * 0.195;
        box(
          j === 4 ? rose : cream,
          -Math.sin(a) * r + 0.1 * Math.cos(a),
          Math.cos(a) * r + 0.1 * Math.sin(a),
          0.055,
          0.23 + j * 0.034,
          0.18,
          0.054,
          a,
        );
      }
    }
    gem(gold, 0, 0, 0.1, 0.195);
    const rotor = finish("rotor");
    rotor.position.set(0, 2.02, 1.18);
    rotor.rotation.z = 0.58;
  }
  if (pos.length) finish("body");
  models.set(key, group);
  return group.clone();
}
