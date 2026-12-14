import { lanes } from "./lanes.js";
import { height, rim } from "./relief.js";
import B from "./balance.json" with { type: "json" };

const palettes = [
  {
    turf: [0x358854, 0x88ce47, 0xd4ed63],
    cliff: [0x534659, 0x906256, 0xcd9164],
    leaf: [0x0b5749, 0x198455, 0x55ad3d, 0x9bd944],
    road: [0xb97037, 0xf5bd69, 0xffde90],
    water: [0x0362ad, 0x00c5e0, 0x98fff3],
    flowers: [0xf83378, 0xff9ecf, 0xfffef3, 0xffda28],
  },
  {
    turf: [0x842d37, 0xcb5533, 0xffb345],
    cliff: [0x3e2539, 0x6f3449, 0xa54c43],
    leaf: [0x87213a, 0xc83535, 0xf55c17, 0xffb133],
    road: [0x86302d, 0xe3874a, 0xffcd6f],
    water: [0xe51b01, 0xff6700, 0xffef41],
    flowers: [0xfad566, 0xffa324, 0xff6034],
  },
  {
    turf: [0x242958, 0x536e9a, 0x55ddbc],
    cliff: [0x231942, 0x473b74, 0x7565a8],
    leaf: [0x362369, 0x6944bf, 0x975cea, 0xfc88e6],
    road: [0x4d4079, 0x9884d4, 0xd1bbfe],
    water: [0x222173, 0x136df5, 0x3bffff],
    flowers: [0xff60d5, 0x46ffff, 0xc387ff],
  },
];
import trails from "./trails.json" with { type: "json" };
import A from "./atlas.json";
export function terrain(T, scene, season, path, map) {
  const group = new T.Group();
  scene.add(group);
  const { turf, cliff, leaf, road, water, flowers } =
    map < 3
      ? palettes[season]
      : Object.fromEntries(
          Object.entries(palettes[season]).map(([k, v]) => [
            k,
            v.map((c) =>
              new T.Color(c)
                .lerp(
                  new T.Color(
                    trails.worlds[(map - 3) % A.worlds.length][
                      k === "water" ? 7 : 6
                    ],
                  ),
                  k === "road" ? 0.16 : 0.63,
                )
                .getHex(),
            ),
          ]),
        );
  const lava = season === 1,
    moon = season === 2;
  const { sin, cos, abs, min, max, PI } = Math;
  const h = (x, z) => height(x, z, season),
    bank = (x) => rim(x, season);
  let seed = 812 + map;
  const r = () =>
    (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
  const choose = (a) => a[Math.floor(r() * a.length)];
  const batches = new Map(),
    luminous = new Set(),
    pose = new T.Object3D();
  const color = (v) => new T.Color(v);
  const rock = new T.IcosahedronGeometry(1),
    tree = new T.ConeGeometry(1, 1, 7),
    pillar = new T.CylinderGeometry(0.88, 1, 1, 7),
    box = new T.BoxGeometry(),
    gem = new T.OctahedronGeometry(),
    blade = new T.ConeGeometry(1, 1, 3),
    glow = new T.OctahedronGeometry(),
    lightbox = new T.BoxGeometry();
  luminous.add(glow);
  luminous.add(lightbox);
  function put(
    g,
    tint,
    x,
    y,
    z,
    w,
    a = w,
    d = w,
    yaw = 0,
    roll = 0,
    pitch = 0,
  ) {
    pose.position.set(x, y, z);
    pose.rotation.set(pitch, yaw, roll, "YXZ");
    pose.scale.set(w, a, d);
    pose.updateMatrix();
    if (!batches.has(g)) batches.set(g, []);
    batches.get(g).push([pose.matrix.clone(), color(tint)]);
  }
  const lit = new T.MeshLambertMaterial({ flatShading: true });
  const shine = new T.MeshBasicMaterial();
  function surface(geom, colors, unlit = false) {
    geom.setAttribute("color", new T.Float32BufferAttribute(colors, 3));
    geom.computeVertexNormals();
    const m = new T.Mesh(
      geom,
      unlit
        ? new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide })
        : new T.MeshLambertMaterial({ flatShading: true, vertexColors: true }),
    );
    m.receiveShadow = !unlit;
    group.add(m);
    return m;
  }
  const source = lava ? 7.72 : moon ? -3.15 : -3.04;
  const lip = bank(source);
  function stream(z) {
    return (
      source + (lava ? -2.28 : moon ? 1.86 : 0.96) * sin(max(0, z - lip) * 0.37)
    );
  }
  function width(z) {
    return (
      1.18 + sin(1.37 * z) * 0.16 + max(0, z - 13) * 0.94 + (moon ? 0.45 : 0)
    );
  }
  function wet(x, z) {
    return z > lip - 0.1 && abs(x - stream(z)) < width(z) + 0.15;
  }
  function bed(x, z) {
    if (z < lip - 0.05) return h(x, z);
    return (
      h(x, z) -
      0.66 * min(1, max(0, (width(z) - abs(x - stream(z)) + 0.18) * 3))
    );
  }
  const ground = new T.PlaneGeometry(38, 60, 152, 240);
  ground.rotateX(-PI / 2);
  const tones = [],
    pos = ground.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i),
      z = pos.getZ(i),
      y = bed(x, z);
    pos.setY(i, y);
    const edge = max(0, min(1, (max(abs(x), abs(z) - 6) - 6.5) / 3));
    const b =
      0.37 +
      0.22 * sin(x * 1.41 + z) +
      0.21 * cos(z * 1.65 - x * 0.24) +
      0.1 * r();
    const c = color(turf[1]).lerp(color(turf[2]), b).lerp(color(turf[0]), edge);
    if (y < -0.03) c.setHex(cliff[2]);
    if (y > 0.08 && y < 2.36 && abs(z - bank(x)) < 0.31 && x < -1.95)
      c.setHex(cliff[1]);
    tones.push(...c.multiplyScalar(0.94 + r() * 0.09).toArray());
  }
  surface(ground, tones);
  // Meander and shallow shelf. Cross sections follow the valley downstream.
  function ribbon(rows, bands, point, litWater = false) {
    const verts = [],
      colors = [],
      index = [];
    for (let i = 0; i <= rows; i++)
      for (let j = 0; j < bands; j++) {
        const [x, y, z, tint] = point(i, j);
        verts.push(x, y, z);
        colors.push(...color(tint).toArray());
        const k = i * bands + j;
        if (i && j)
          index.push(k - bands - 1, k - 1, k, k - bands - 1, k, k - bands);
      }
    const g = new T.BufferGeometry();
    g.setAttribute("position", new T.Float32BufferAttribute(verts, 3));
    g.setIndex(index);
    surface(g, colors, litWater);
  }
  ribbon(
    104,
    9,
    (i, j) => {
      const z = lip + i * 0.25,
        x = stream(z) + ((j - 4) * width(z)) / 4;
      return [
        x,
        -0.15 + 0.022 * r(),
        z,
        color(water[0])
          .lerp(color(water[1]), 0.11 + r() * 0.25 + (0.56 * abs(j - 4)) / 4)
          .lerp(color(water[2]), j === 0 || j === 8 ? 0.72 : 0),
      ];
    },
    true,
  );
  const samples = path.getSpacedPoints(Math.ceil(path.getLength() * 6));
  const clear = (x, z, d) =>
    samples.every((p) => (p.x - x) ** 2 + (p.z - z) ** 2 > d * d);
  const safe = (x, z, d) =>
    B.pads.every(([u, v]) => (x - u) ** 2 + (z - v) ** 2 > d * d);
  const deck = moon
    ? [0x6d56ab, 0xab9ae2]
    : lava
      ? [0x513544, 0x794352]
      : [0xad4f29, 0xe69142];
  ribbon(samples.length - 1, 15, (i, j) => {
    const p = samples[i],
      t = path.getTangentAt(i / (samples.length - 1));
    const off = (j - 7) * 0.244,
      x = p.x + t.z * off,
      z = p.z - t.x * off;
    const a = abs(j - 7);
    if (a === 7 && r() < 0.68) {
      const size = 0.06 + r() * 0.13;
      if (!wet(x, z))
        put(
          rock,
          choose(road),
          x,
          h(x, z) + 0.02,
          z,
          size,
          size * 0.52,
          size * 0.9,
        );
    }
    if (j === 7) {
      const x1 = p.x + t.z * (r() - 0.5) * 2.8;
      put(
        gem,
        choose(road),
        x1,
        h(x1, p.z) + 0.065,
        p.z,
        0.13,
        0.017,
        0.065,
        r() * 3,
      );
    }
    return [
      x,
      h(x, z) + 0.062 - (a === 7 ? 0.03 : 0),
      z,
      color(road[a === 7 ? 0 : a > 4 ? 1 : 2]).multiplyScalar(
        0.96 + 0.05 * r(),
      ),
    ];
  });
  // Split approaches are deliberately narrower, paved in cobbles. The rings
  // light up on the first wave that uses each gate.
  group.userData.portals = [];
  for (const { branch, from } of lanes[map]) {
    const count = Math.ceil(branch.getLength() * 6);
    const forks = branch.getSpacedPoints(count);
    ribbon(count, 9, (i, j) => {
      const p = forks[i],
        t = branch.getTangentAt(i / count);
      const off = (j - 4) * 0.26,
        x = p.x + t.z * off,
        z = p.z - t.x * off;
      const stone = (Math.floor(i / 3) + Math.floor(j / 3)) % 2;
      return [
        x,
        h(x, z) + 0.038,
        z,
        color(road[j === 0 || j === 8 ? 0 : 1 + stone]).multiplyScalar(0.92),
      ];
    });
    for (let i = 3; i < count - 4; i += 5) {
      const p = forks[i],
        t = branch.getTangentAt(i / count);
      for (const side of [-1, 1]) {
        const x = p.x + t.z * 1.1 * side,
          z = p.z - t.x * 1.1 * side;
        put(rock, choose(cliff), x, h(x, z) + 0.05, z, 0.19, 0.12, 0.19);
      }
    }
    const p = forks.find((p) => Math.abs(p.x) < 8.05) || forks[0];
    const portal = new T.Group();
    portal.position.set(p.x, h(p.x, p.z) + 1, p.z);
    const ring = new T.Mesh(
      new T.TorusGeometry(1.02, 0.105, 6, 16),
      new T.MeshBasicMaterial({ color: 0xff69ac }),
    );
    const disc = new T.Mesh(
      new T.CircleGeometry(1, 20),
      new T.MeshBasicMaterial({
        color: 0x902159,
        transparent: true,
        opacity: 0.77,
        side: T.DoubleSide,
      }),
    );
    portal.add(ring, disc);
    for (let k = 0; k < 6; k++) {
      const a = (k * Math.PI) / 3;
      const spark = new T.Mesh(
        gem,
        new T.MeshBasicMaterial({ color: 0xffdb94 }),
      );
      spark.scale.set(0.16, 0.18, 0.16);
      spark.position.set(Math.cos(a), Math.sin(a), 0.1);
      ring.add(spark);
    }
    portal.rotation.x = -0.48;
    group.add(portal);
    group.userData.portals.push({ group: portal, from });
  }
  // Find the actual crossing rather than assuming a fixed road direction.
  const crossing = samples.findIndex(
    (p) => abs(p.x - stream(p.z)) < 0.15 && p.z >= lip - 0.1,
  );
  if (crossing >= 0) {
    for (let j = -8; j <= 8; j++) {
      const i = crossing + j * 2;
      if (!samples[i]) continue;
      const p = samples[i],
        t = path.getTangentAt(i / (samples.length - 1));
      const yaw = Math.atan2(-t.z, t.x);
      put(box, deck[abs(j) % 2], p.x, -0.028, p.z, 0.41, 0.19, 3.8, yaw);
      for (let s = -1; s <= 1; s += 2) {
        const x = p.x + t.z * 1.82 * s,
          z = p.z - t.x * 1.82 * s;
        put(box, deck[0], x, 0.34, z, 0.42, 0.12, 0.17, yaw);
        put(lightbox, water[2], x, 0.413, z, 0.42, 0.028, 0.052, yaw);
        if (j % 4 === 0) {
          put(box, deck[0], x, -0.04, z, 0.25, 1.14, 0.28, yaw);
          put(box, deck[1], x, 0.56, z, 0.35, 0.13, 0.34, yaw);
          put(glow, moon ? 0x59ffff : 0xffe26b, x, 0.72, z, 0.14, 0.21, 0.14);
        }
      }
    }
  }
  function plant(x, y, z, a) {
    if (moon && r() < 0.68) {
      for (let s = -1; s <= 1; s++) {
        const w = a * 0.15,
          l = a * (s ? 0.51 : 1);
        put(
          gem,
          choose([0x50c5ff, 0xd575ff, 0x8276ff]),
          x + s * w * 0.87,
          y + l * 0.33,
          z,
          w,
          l * 0.66,
          w,
          0,
          -s * 0.38,
        );
        put(
          glow,
          0x89ffff,
          x + s * w * 0.87 + s * l * 0.17,
          y + l * 0.81,
          z,
          w * 0.32,
          l * 0.21,
          w * 0.32,
          0,
          -s * 0.38,
        );
      }
    } else if (lava && r() < 0.8) {
      for (let i = 0; i < 4; i++) {
        const u = x + r() - 0.5,
          v = z + r() - 0.5,
          k = a * (0.42 + 0.45 * r());
        put(pillar, choose(cliff), u, y + k * 0.4, v, 0.48, k, 0.49);
        put(pillar, 0x452236, u, y + k * 0.9, v, 0.44, 0.17, 0.43);
        put(glow, 0xffb52b, u, y + k * 0.9 + 0.09, v, 0.21, 0.06, 0.21);
      }
    } else {
      put(pillar, 0x733931, x, y + a * 0.23, z, a * 0.054, a * 0.47, a * 0.054);
      const tone = r() < 0.5 ? 0 : 1;
      if (r() < 0.64)
        for (let i = 0; i < 3; i++) {
          const w = a * (0.27 - 0.05 * i);
          put(
            tree,
            leaf[i + tone],
            x,
            y + a * (0.4 + i * 0.2),
            z,
            w,
            a * 0.47,
            w,
            r() * 6,
          );
        }
      else
        for (let i = 0; i < 6; i++) {
          const w = a * (0.23 + r() * 0.11);
          put(
            rock,
            leaf[1 + Math.floor(i * 0.47)],
            x + a * 0.17 * cos(i * 2),
            y + a * (0.51 + i * 0.055),
            z + a * 0.17 * sin(i * 2),
            w,
            w,
            w,
            r() * 6,
          );
        }
    }
  }
  function bloom(x, y, z, a) {
    for (let i = 0; i < 4; i++) {
      const u = x + r() * 0.55 - 0.28,
        v = z + r() * 0.49 - 0.24;
      put(blade, leaf[2], u, y + a * 0.69, v, 0.09, a * 1.5, 0.1, 0, r() - 0.5);
      put(
        moon ? glow : rock,
        choose(flowers),
        u,
        y + a * 1.33,
        v,
        a * 0.71,
        a * 0.59,
        a * 0.69,
      );
    }
  }
  function mesa(x, y, z, w, a) {
    const rot = r();
    put(pillar, cliff[0], x, y + a * 0.37, z, w, a * 0.88, w, rot);
    put(pillar, cliff[1], x, y + a * 0.64, z, w * 0.96, a * 0.5, w * 0.96, rot);
    put(
      pillar,
      cliff[2],
      x,
      y + a * 0.91,
      z,
      w * 0.94,
      a * 0.18,
      w * 0.94,
      rot,
    );
    put(pillar, turf[0], x, y + a, z, w * 0.98, 0.22, w * 0.98, rot);
    put(pillar, turf[1], x, y + a + 0.11, z, w * 0.91, 0.12, w * 0.91, rot);
  }
  for (let s = -1; s <= 1; s += 2) {
    for (let i = 0; i < 3; i++) {
      for (let z = -24; z < 23; z += 1.55) {
        const x = s * (10.98 + 2.25 * i + r() * 1.34);
        if (!clear(x, z, 3.95)) continue;
        const a = 0.87 + i * 1.85 + 1.47 * r();
        mesa(x, h(x, z), z, 1.5 + 0.72 * r(), a);
        if (r() < 0.74) plant(x, h(x, z) + a, z, 2 + r() * 2);
      }
      for (let x = -10; x <= 10; x += 1.7) {
        const z = s * (18.5 + i * 2.35 + r() * 1.7);
        if (wet(x, z)) continue;
        const a = 1 + i * 1.76 + r() * 1.54;
        mesa(x, h(x, z), z, 1.96, a);
        plant(x, h(x, z) + a, z, 2 + r() * 2.75);
      }
    }
    for (let z = -17; z < 18; z += 0.85 + r()) {
      const x = s * (8.81 + r() * 0.8);
      if (!clear(x, z, 3.25) || wet(x, z)) continue;
      plant(x, h(x, z), z, 2 + r() * 2.2);
      bloom(x - s * 0.56, h(x, z), z, 0.23);
    }
  }
  // Layered basalt and trailing vines on the exposed cliff at the river head.
  for (let x = -10; x < 10; x += 0.57) {
    if (lava ? abs(x - 0.35) < 4.96 : x > -2.04) continue;
    const z = bank(x);
    if (abs(x - source) < 0.94 || !clear(x, z, 2.1) || !safe(x, z, 1.3))
      continue;
    mesa(x, 0, z - 0.46, 0.69 + r() * 0.24, 2.19 + r() * 0.12);
    if (r() < 0.6) bloom(x, 2.4, z - 0.52, 0.2);
    if (!lava && r() < 0.67)
      for (let i = 0; i < 5; i++)
        put(
          rock,
          leaf[1 + (i % 3)],
          x + 0.06 * cos(i),
          2.29 - i * 0.16,
          z + 0.32,
          0.19,
          0.2,
          0.17,
        );
    put(rock, choose(cliff), x, 0.04, z + 0.45, 0.41, 0.37, 0.31);
  }
  for (let i = 0; i < 18; i++) {
    const x = source - 1.09 + i * 0.127,
      z = bank(x) + 0.36;
    put(lightbox, water[i % 3 === 0 ? 2 : 1], x, 1.16, z, 0.152, 2.51, 0.91);
    put(lightbox, water[1], x, 2.411, z - 0.68, 0.16, 0.056, 1.28);
    put(rock, water[2], x, 0.016, z + 0.46, 0.27, 0.12 + r() * 0.16, 0.39);
  }

  // The headwaters are fed by a ring of springs in the high meadow.
  const poolZ = lip - 1.11;
  put(lightbox, water[1], source, 2.411, poolZ, 0.75, 0.054, 1.56);
  const pool = new T.CylinderGeometry(1, 1, 1, 17);
  luminous.add(pool);
  put(pool, water[1], source, 2.42, poolZ, 1.32, 0.048, 1.12);
  put(pool, water[0], source, 2.446, poolZ - 0.08, 1.03, 0.014, 0.84);
  for (let i = 0; i < 22; i++) {
    const angle = (i - 10.5) * 0.212,
      x = source + 1.32 * sin(angle),
      z = poolZ - 1.14 * cos(angle);
    if (!safe(x, z, 1.12)) continue;
    const a = 0.16 + r() * 0.33;
    put(rock, choose(cliff), x, 2.44, z, a, a * (0.77 + r()), a);
    if (i % 4 === 0) bloom(x, 2.57, z, 0.21);
  }
  for (const s of [-1, 1]) {
    const x = source + 1.22 * s;
    for (let i = 0; i < 5; i++) {
      const z = bank(x) + i * 0.22;
      if (!safe(x, z, 1.07) || !clear(x, z, 2.14)) continue;
      put(rock, cliff[i % 3], x, 2.04 - i * 0.45, z, 0.36, 0.53, 0.44);
    }
  }
  for (let i = 0; i < 9; i++) {
    put(
      lightbox,
      water[2],
      source + sin(i * 18) * 0.71,
      2.465,
      poolZ + 0.46 * cos(3 * i),
      0.29,
      0.018,
      0.048,
    );
  }
  // Old waystones: a carved keystone spans the two oldest pillars.
  function ruin(x, y, z, broken) {
    const trim = moon ? 0x9ca5e3 : lava ? 0xcd7440 : 0xc2b692;
    const blocks = moon ? 0x5c5b99 : lava ? 0x68384a : 0x938b77;
    for (let side = -1; side <= 1; side += 2) {
      const u = x + side * 0.88,
        rows = broken && side === 1 ? 2 : 5;
      put(box, blocks, u, y + 0.14, z, 0.99, 0.3, 0.92);
      for (let j = 0; j < rows; j++) {
        put(
          box,
          j === 1 || j === 4 ? trim : blocks,
          u,
          y + 0.45 + j * 0.36,
          z,
          0.69,
          0.34,
          0.66,
          r() * 0.12,
        );
        if (j === 3)
          put(glow, water[2], u, y + 1.49, z + 0.35, 0.125, 0.23, 0.09);
      }
      put(box, trim, u, y + 0.34 + rows * 0.36, z, 0.91, 0.2, 0.96);
      if (!lava) bloom(u + 0.28, y + 0.16, z + 0.42, 0.21);
    }
    if (!broken) {
      put(box, blocks, x, y + 2.42, z, 2.87, 0.39, 0.83);
      put(box, trim, x, y + 2.68, z, 3.04, 0.17, 0.97);
      put(box, trim, x, y + 2.44, z + 0.17, 0.58, 0.66, 0.82, 0, 0.07);
      put(glow, water[2], x, y + 2.42, z + 0.62, 0.18, 0.28, 0.08);
      if (!lava) {
        for (let i = 0; i < 9; i++)
          put(
            rock,
            choose(leaf),
            x - 1.25 + i * 0.18,
            y + 2.76,
            z,
            0.27,
            0.15,
            0.3,
          );
        for (let i = 0; i < 7; i++)
          put(
            rock,
            choose(leaf),
            x - 0.83 + 0.08 * sin(i),
            y + 2.69 - i * 0.14,
            z + 0.54,
            0.135,
            0.17,
            0.15,
          );
      }
    }
  }
  ruin(-6.1, 2.4, lava ? 2.75 : 1.84, lava);
  if (moon) ruin(-4.1, -0.55, 17.4, true);
  else if (lava) ruin(5.43, -0.65, 18.3, true);
  else ruin(7.23, 0, 14.55, true);
  // Border islets and stepping stones frame a different lake in each biome.
  for (let i = 0; i < 23; i++) {
    const z = 16 + r() * 7,
      x = stream(z) + (r() < 0.5 ? 1 : -1) * width(z) * (0.47 + r() * 0.43);
    const a = 0.29 + r() * 0.74;
    put(rock, choose(cliff), x, -0.15, z, a, a * 0.81, a * 0.75, r() * 6);
    if (moon || lava) plant(x, 0.02, z, a * 2.7);
    else if (i % 3 === 0) plant(x, 0.06, z, a * 2.95);
  }
  if (!moon && !lava) {
    // A little fishing skiff moored below the bridge.
    const x = stream(17.6),
      z = 17.6;
    put(rock, 0x793522, x, 0.026, z, 1.35, 0.46, 0.66, 0.24);
    put(rock, 0xe29b49, x, 0.25, z, 1.29, 0.23, 0.57, 0.24);
    put(box, 0x803921, x, 0.99, z, 0.095, 2.05, 0.095);
    const sail = new T.BufferGeometry();
    sail.setAttribute(
      "position",
      new T.Float32BufferAttribute([-0.93, 0, 0, 0, 0, 0, 0, 1.34, 0], 3),
    );
    sail.computeVertexNormals();
    luminous.add(sail);
    put(sail, 0xffefb9, x - 0.055, 0.57, z, 0.98, 1, 0.95, 0.18, 0, -0.27);
    put(
      sail,
      0xff5569,
      x + 0.85,
      0.57,
      z - 0.13,
      0.85,
      0.77,
      1,
      0.18,
      0,
      -0.27,
    );
    put(box, 0xef324a, x + 0.23, 1.96, z, 0.54, 0.27, 0.08);
    for (let i = 0; i < 16; i++) {
      const z1 = 14.32 + r() * 3.8,
        u = stream(z1) + (i % 2 ? 1 : -1) * width(z1) * 0.71;
      put(pillar, leaf[2], u, -0.091, z1, 0.29, 0.038, 0.29);
      if (i % 3 === 0) put(rock, 0xff8cbc, u, 0.012, z1, 0.14, 0.12, 0.17);
    }
  }
  for (let i = 0; i < 95; i++) {
    const z = lip + 0.6 + r() * 17,
      x = stream(z) + (r() < 0.5 ? -1 : 1) * (width(z) + 0.03 + r() * 0.25);
    if (!clear(x, z, 2.33) || !safe(x, z, 1.48)) continue;
    const a = 0.15 + r() * 0.36;
    put(rock, choose(cliff), x, 0.02, z, a, a * 0.82, a * 0.95, r() * 6);
    if (r() < 0.3) bloom(x, 0.06, z, 0.18);
  }
  for (let i = 0; i < 800; i++) {
    const x = r() * 20 - 10,
      z = r() * 34 - 17;
    if (!clear(x, z, 1.96) || wet(x, z) || !safe(x, z, 1.05)) continue;
    const y = h(x, z),
      a = 0.09 + r() * 0.23;
    if (r() < 0.13) bloom(x, y, z, a * 0.81);
    else
      for (let j = -1; j <= 1; j++)
        put(
          blade,
          choose([leaf[2], turf[0], turf[2]]),
          x + j * a * 0.24,
          y + 0.35 * a,
          z,
          a * 0.21,
          a,
          a * 0.23,
          0,
          -0.48 * j,
        );
  }
  for (const [g, items] of batches) {
    const m = new T.InstancedMesh(
      g,
      luminous.has(g) ? shine : lit,
      items.length,
    );
    items.forEach(([matrix, c], i) => {
      m.setMatrixAt(i, matrix);
      m.setColorAt(i, c);
    });
    m.receiveShadow = !luminous.has(g);
    m.castShadow = g === tree || g === pillar || g === rock;
    group.add(m);
  }
  const flow = new T.InstancedMesh(lightbox, shine, 95);
  flow.frustumCulled = false;
  group.add(flow);
  for (let i = 0; i < 95; i++)
    flow.setColorAt(i, color(i % 3 ? water[2] : 0xffffff));
  group.userData.tick = function (time) {
    for (let i = 0; i < 95; i++) {
      const u = (time * (i < 24 ? 0.87 : 0.065) + i * 0.618) % 1;
      if (i < 24) {
        const x = source + sin(i * 54) * 0.98;
        pose.position.set(x, 2.35 - 2.27 * u, bank(x) + 0.845);
        pose.scale.set(0.046, 0.46 * sin(u * PI), 0.03);
      } else {
        const z = lip + 0.7 + u * 17,
          x = stream(z) + width(z) * sin(i * 44) * 0.86;
        pose.position.set(x, -0.116, z);
        pose.scale.set(0.41 + 0.31 * sin(i * 72 + time * 2), 0.019, 0.063);
      }
      pose.updateMatrix();
      flow.setMatrixAt(i, pose.matrix);
    }
    flow.instanceMatrix.needsUpdate = true;
  };
  group.userData.tick(0);
  return group;
}
