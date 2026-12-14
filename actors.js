import balance from "./balance.json" with { type: "json" };
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";

// Each pivot collects its painted geometry into one rigid mesh. The hierarchy
// contains no live references in userData, so plain Group.clone() is enough.
const models = new Map();
const jointCache = new WeakMap();

export function actor(
  T,
  type,
  bossTint = 0xf73c83,
  outfit = balance.outfits[0],
) {
  const key = type === 5 ? outfit[0] : type === 3 ? bossTint : type;
  if (!models.has(key)) models.set(key, sculpt(T, type, bossTint, outfit));
  return models.get(key).clone();
}

function joints(o) {
  let map = jointCache.get(o);
  if (!map) {
    map = Object.create(null);
    o.traverse((child) => {
      if (child.name) map[child.name] = child;
    });
    jointCache.set(o, map);
  }
  return map;
}

export function animateActor(
  o,
  type,
  time,
  walk = false,
  cast = 0,
  flash = 0,
  home = false,
) {
  const rig = joints(o);
  const { body } = rig;
  const t = type === 5 ? time : time + (o.id % 127) * 0.47;
  const breath = Math.sin(t * 3);
  const hit = flash * flash;
  body.rotation.x = -hit * 0.49;
  body.position.z = -hit * 0.14;
  body.scale.y = 1 + 0.026 * breath;
  switch (type) {
    case 5: {
      const stride = walk ? Math.sin(13 * t) : 0;
      const spring = walk ? Math.cos(26 * t) : 0;
      const wave = home ? Math.max(0, Math.sin(t * 1.72)) ** 2 : 0;
      const gesture = Math.sin(9 * t);
      const reach = cast * cast;
      body.rotation.y = -stride * 0.15 + reach * 0.22;
      body.rotation.z = breath * 0.033 - stride * 0.075;
      body.rotation.x += 0.12 * Math.abs(stride) - reach * 0.16;
      rig.head.rotation.z = 0.08 * breath + 0.12 * wave;
      rig.head.rotation.y = home ? 0.23 * Math.sin(t * 1.9) : stride * 0.07;
      rig.head.position.y = 0.803 + 0.016 * breath - 0.023 * spring;
      rig.head.rotation.x = home ? -0.14 : -0.04;
      rig.charm.position.y =
        rig.charm.userData.rest + 0.037 * breath + 0.055 * reach;
      rig.charm.rotation.y = t * 2;
      rig.charm.rotation.z = 0.18 * Math.sin(t * 5);
      rig.charm.scale.setScalar(1 + 0.14 * Math.sin(t * 4) + 0.48 * reach);
      rig.eyes.scale.y = 1 - 0.94 * Math.max(0, Math.cos(2.15 * t - 2.6)) ** 90;
      for (const s of [-1, 1]) {
        const ear = s < 0 ? rig.earL : rig.earR;
        ear.rotation.z =
          -s *
          (0.13 +
            0.14 * Math.sin(t * 4 + s * 0.8) +
            spring * 0.13 +
            reach * 0.36);
        ear.rotation.x = -0.14 + 0.15 * Math.sin(t * 3.6 + s) + stride * 0.36;
        const foot = s < 0 ? rig.footL : rig.footR;
        foot.position.y = 0.112 + 0.14 * Math.max(0, s * stride);
        foot.position.z = 0.12 + s * stride * 0.15;
        foot.rotation.x = -s * stride * 0.55;
      }
      rig.cape.rotation.x =
        0.1 + 0.11 * breath + (walk ? 0.5 + 0.15 * stride : 0) + reach * 0.23;
      rig.cape.rotation.z = 0.14 * Math.sin(t * 3.5) - stride * 0.16;
      rig.hand.position.x = -0.33 - 0.22 * wave;
      rig.hand.position.y =
        0.38 - 0.07 * stride + wave * (0.31 + 0.075 * gesture);
      rig.hand.position.z = 0.16 + 0.18 * wave + 0.07 * stride;
      rig.hand.rotation.z = -0.42 + wave * (1.12 + 0.6 * gesture);
      rig.wand.position.y = 0.41 + 0.042 * breath + reach * 0.19;
      rig.wand.position.z = 0.15 + 0.29 * reach;
      rig.wand.rotation.z =
        -0.31 - 0.09 * breath - 0.12 * stride + reach * 0.18;
      rig.wand.rotation.x = 0.07 + reach * 0.96;
      for (const side of [-1, 1]) {
        const arm = side < 0 ? rig.armL : rig.armR;
        const paw = side < 0 ? rig.hand : rig.wand;
        const dx = paw.position.x - arm.position.x;
        const dy = paw.position.y - arm.position.y;
        const dz = paw.position.z - arm.position.z;
        arm.rotation.set(
          -Math.atan2(dy, Math.hypot(dx, dz)),
          Math.atan2(dx, dz),
          0,
          "YXZ",
        );
        arm.scale.z = Math.hypot(dx, dy, dz);
      }
      rig.star.rotation.x = -0.57 - reach * 0.85;
      rig.star.rotation.z = 0.18 * Math.sin(t * 3) + cast * Math.PI * 0.8;
      rig.star.scale.setScalar(1 + reach * 0.41 + 0.085 * breath);
      break;
    }
    case 0: {
      const bounce = Math.sin(9 * t);
      body.scale.set(1 - 0.05 * bounce, 1 + 0.11 * bounce, 1 - 0.05 * bounce);
      rig.sprout.rotation.z = 0.36 * Math.sin(9 * t - 0.6);
      rig.sprout.rotation.x = 0.24 * Math.cos(9 * t) + hit * 0.52;
      break;
    }
    case 1: {
      const flap = Math.sin(21 * t);
      rig.wingL.rotation.z = 0.16 - 0.58 * flap;
      rig.wingL.scale.x = rig.wingR.scale.x = 1.36;
      rig.wingR.rotation.z = -rig.wingL.rotation.z;
      rig.wingL.rotation.y = 0.27 * Math.cos(21 * t);
      rig.wingR.rotation.y = -rig.wingL.rotation.y;
      body.position.y = -0.065 * flap;
      break;
    }
    case 2: {
      const step = Math.sin(t * 15);
      rig.legsL.position.z = step * 0.09;
      rig.legsR.position.z = -step * 0.09;
      rig.legsL.position.y = 0.1 * Math.max(0, Math.cos(t * 15));
      rig.legsR.position.y = 0.1 * Math.max(0, -Math.cos(t * 15));
      body.rotation.y = 0.085 * step;
      break;
    }
    case 3: {
      const march = Math.sin(6 * t);
      rig.crown.rotation.z = 0.11 * march + hit * 0.3;
      rig.crown.position.y = 0.9 + 0.08 * Math.abs(march) + hit * 0.19;
      rig.fistL.position.z = 0.28 + march * 0.18;
      rig.fistR.position.z = 0.28 - march * 0.18;
      rig.fistL.position.y = 0.49 + 0.13 * Math.cos(6 * t);
      rig.fistR.position.y = 0.49 - 0.13 * Math.cos(6 * t);
      body.rotation.y = -0.09 * march;
      break;
    }
    case 4:
      rig.skirt.rotation.y = t * 1.85;
      rig.skirt.position.x = 0.12 * Math.sin(t * 5);
      body.rotation.z = 0.2 * Math.sin(t * 5 - 1.1);
  }
}

function sculpt(T, type, bossTint, outfit) {
  const pivots = new Map();
  const root = new T.Group();
  const material = new T.MeshStandardMaterial({
    vertexColors: true,
    roughness: 0.72,
  });
  let parts;
  function select(name, x = 0, y = 0, z = 0, parent = "body") {
    if (!pivots.has(name))
      pivots.set(name, { x, y, z, parent, geometries: [] });
    parts = pivots.get(name).geometries;
  }
  select("body");
  const ink = 0x291733,
    white = 0xfff9f1,
    rose = 0xff487c,
    gold = 0xffb52e,
    butter = 0xffe98a;
  const orient = new T.Matrix4();
  function paint(g, color, x, y, z, rz, rx) {
    g.rotateZ(rz).rotateX(rx).translate(x, y, z).applyMatrix4(orient);
    const rgb = new T.Color(color);
    const colors = new Float32Array(3 * g.attributes.position.count);
    for (let i = 0; i < colors.length; i += 3) rgb.toArray(colors, i);
    g.setAttribute("color", new T.BufferAttribute(colors, 3));
    parts.push(g);
  }
  function egg(color, x, y, z, w, h, d, rz = 0, rx = 0) {
    const n = Math.max(w, h, d) > 0.3 ? 16 : 8;
    paint(
      new T.SphereGeometry(1, n, n / 2 + 1).scale(w, h, d),
      color,
      x,
      y,
      z,
      rz,
      rx,
    );
  }
  function cone(color, x, y, z, top, bottom, h, rz = 0, rx = 0) {
    paint(new T.CylinderGeometry(top, bottom, h, 12), color, x, y, z, rz, rx);
  }
  function pair(fn) {
    fn(-1);
    fn(1);
  }
  function heart(x, y, z, r) {
    pair((s) =>
      egg(
        rose,
        x + s * r * 0.35,
        y,
        z,
        r * 0.57,
        r * 0.92,
        r * 0.38,
        -s * 0.66,
      ),
    );
    egg(
      0xffc7cf,
      x - r * 0.4,
      y + r * 0.35,
      z + r * 0.35,
      r * 0.18,
      r * 0.16,
      r * 0.08,
    );
  }
  const boss = type === 3,
    hero = type === 5,
    bat = type === 1,
    ghost = type === 4,
    bug = type === 2;
  const [style, hue, cloth] = outfit;
  const main = Number(hue),
    accent = Number(cloth);
  const mint = 0x40f3cb;
  function jewel(c, x, y, z, r, stretch = 1.38, angle = 0) {
    // Indexed bipyramid so it can batch with the costume.
    pair((s) =>
      cone(
        c,
        x - s * r * stretch * 0.5 * Math.sin(angle),
        y + s * r * stretch * 0.5 * Math.cos(angle),
        z,
        s < 0 ? r : 0,
        s < 0 ? 0 : r,
        r * stretch,
        angle,
      ),
    );
  }
  function flower(x, y, z, r, c) {
    for (let i = 0; i < 5; i++) {
      const a = i * Math.PI * 0.4;
      egg(
        c,
        x - r * 0.53 * Math.sin(a),
        y + r * 0.53 * Math.cos(a),
        z,
        0.34 * r,
        0.52 * r,
        0.24 * r,
        a,
      );
    }
    egg(gold, x, y, z + 0.23 * r, 0.4 * r, 0.4 * r, 0.27 * r);
  }
  function moon(x, y, z, r) {
    // Sweep a tapered crescent, open on its right side.
    const path = new T.CatmullRomCurve3(
      Array.from({ length: 15 }, (_, i) => {
        const a = 0.97 + (i / 14) * (Math.PI * 2 - 1.94);
        return new T.Vector3(r * Math.cos(a), r * Math.sin(a), 0);
      }),
    );
    const g = new T.TubeGeometry(path, 24, r * 0.34, 8);
    const v = g.attributes.position;
    for (let i = 0; i < v.count; i++) {
      const u = Math.floor(i / 9) / 24;
      const center = path.getPointAt(u);
      const point = new T.Vector3().fromBufferAttribute(v, i);
      point.lerp(center, 1 - Math.sin(u * Math.PI));
      v.setXYZ(i, point.x, point.y, point.z);
    }
    g.computeVertexNormals();
    paint(g, gold, x, y, z, 0.42, 0);
    jewel(butter, x + 0.34 * r, y + 0.13 * r, z, 0.38 * r);
  }
  const skin = [0x9f4ae6, 0xfa5058, 0x353351, bossTint, 0x80e8ec, white][type];
  if (hero) {
    select("cape", 0, 0.54, -0.22);
    cone(Number(outfit[2]), 0, 0.39, -0.23, 0.22, 0.46, 0.54, 0, 0.28);
    // Gold hem and embroidered stars following the cape's tilted lower rim.
    cone(gold, 0, 0.158, -0.297, 0.433, 0.458, 0.046, 0, 0.28);
    for (let i = -3; i <= 3; i++) {
      const a = i * 0.416;
      jewel(
        i % 2 ? butter : gold,
        0.418 * Math.sin(a),
        0.223 + 0.115 * Math.cos(a),
        -0.28 - 0.409 * Math.cos(a),
        0.039,
        1.58,
        a * 0.27,
      );
    }
    egg(0x743c41, 0, 0.462, -0.584, 0.209, 0.191, 0.105);
    egg(0xb86737, 0, 0.518, -0.648, 0.203, 0.104, 0.067);
    egg(gold, 0, 0.48, -0.716, 0.052, 0.054, 0.022);
    egg(mint, -0.22, 0.456, -0.517, 0.09, 0.104, 0.093);
    cone(gold, -0.22, 0.55, -0.517, 0.055, 0.052, 0.05);
    cone(0x905539, -0.22, 0.597, -0.517, 0.043, 0.039, 0.047);
    egg(white, -0.254, 0.488, -0.594, 0.022, 0.03, 0.015);
    select("body");
    cone(0x7d3940, 0, 0.274, 0, 0.327, 0.313, 0.068);
    egg(gold, 0, 0.27, 0.325, 0.075, 0.05, 0.024);
    egg(Number(outfit[1]), 0, 0.33, 0, 0.32, 0.32, 0.31);
    pair((s) => {
      select(s < 0 ? "armL" : "armR", s * 0.22, 0.38, 0.07);
      egg(Number(outfit[1]), s * 0.22, 0.38, 0.57, 0.099, 0.099, 0.56);
      select(s < 0 ? "footL" : "footR", s * 0.19, 0.112, 0.12);
      egg(0x63374c, s * 0.19, 0.055, 0.134, 0.15, 0.053, 0.194);
      egg(accent, s * 0.19, 0.116, 0.14, 0.146, 0.1, 0.186);
      cone(gold, s * 0.19, 0.19, 0.085, 0.142, 0.135, 0.033);
      egg(white, s * 0.19, 0.212, 0.085, 0.138, 0.047, 0.142);
      jewel(butter, s * 0.19, 0.145, 0.304, 0.032);
      select(s < 0 ? "hand" : "wand", s * 0.33, 0.38, 0.16);
      egg(white, s * 0.33, 0.38, 0.16, 0.12, 0.15, 0.13);
      if (s < 0) egg(0xff9aa9, -0.33, 0.39, 0.283, 0.061, 0.072, 0.022);
    });
    cone(0x975044, 0.42, 0.653, 0.23, 0.041, 0.045, 1.04);
    egg(gold, 0.42, 0.125, 0.23, 0.071, 0.071, 0.071);
    cone(gold, 0.42, 1.042, 0.23, 0.083, 0.05, 0.101);
    select("star", 0.42, 1.218, 0.23, "wand");
    egg(gold, 0.42, 1.218, 0.23, 0.172, 0.172, 0.104);
    const tips =
      style === "Sunrise"
        ? 9
        : style === "Midnight"
          ? 4
          : style === "Starlight"
            ? 6
            : 5;
    for (let i = 0; i < tips; i++) {
      const a = (i * Math.PI * 2) / tips;
      cone(
        gold,
        0.42 - 0.172 * Math.sin(a),
        1.218 + 0.172 * Math.cos(a),
        0.23,
        0.009,
        0.114,
        0.214,
        a,
      );
    }
    egg(butter, 0.42, 1.218, 0.315, 0.119, 0.119, 0.045);
    if (style === "Peach") flower(0.42, 1.218, 0.366, 0.132, rose);
    else if (style === "Mint") heart(0.42, 1.218, 0.367, 0.085);
    else jewel(accent, 0.42, 1.218, 0.37, 0.075);
    select("body");
    heart(0, 0.37, 0.325, 0.125);
  } else if (ghost) {
    select("skirt");
    for (let i = 0; i < 7; i++) {
      const a = (i * Math.PI * 2) / 7;
      egg(
        0x56c2e5,
        0.3 * Math.sin(a),
        0.44,
        0.27 * Math.cos(a),
        0.165,
        0.18,
        0.16,
      );
    }
  } else if (bat) {
    pair((s) => {
      select(s < 0 ? "wingL" : "wingR", s * 0.29, 0.69, -0.07);
      egg(0x95235c, s * 0.53, 0.72, -0.09, 0.4, 0.18, 0.085, s * 0.52);
      egg(0xe63a67, s * 0.525, 0.82, -0.036, 0.37, 0.088, 0.068, s * 0.45);
      for (let j = 0; j < 3; j++)
        cone(
          0xb72257,
          s * (0.42 + 0.15 * j),
          0.54 + 0.084 * j,
          -0.06,
          0.12,
          0,
          0.28,
          s * 0.19,
        );
      select("body");
      egg(ink, s * 0.14, 0.25, 0.02, 0.1, 0.09, 0.09);
    });
  } else if (bug) {
    pair((s) => {
      for (let j = -1; j <= 1; j++) {
        select((j === 0 ? s : -s) < 0 ? "legsL" : "legsR");
        egg(
          ink,
          s * (0.45 - 0.15 * Math.abs(j)),
          0.145,
          j * 0.258,
          0.14,
          0.145,
          0.145,
        );
      }
    });
  } else {
    pair((s) => {
      egg(skin, s * 0.34, 0.182, 0.064, 0.23, 0.18, 0.32);
      egg(skin, s * 0.19, 0.159, 0.29, 0.225, 0.157, 0.21);
    });
    egg(skin, 0, 0.23, 0, 0.47, 0.23, 0.44);
  }

  if (boss)
    pair((s) => {
      select(s < 0 ? "fistL" : "fistR", s * 0.526, 0.49, 0.28);
      egg(skin, s * 0.526, 0.49, 0.28, 0.155, 0.171, 0.156);
      egg(gold, s * 0.526, 0.445, 0.182, 0.169, 0.165, 0.075, 0, -0.29);
      egg(0xff8fbd, s * 0.556, 0.556, 0.393, 0.056, 0.04, 0.031);
    });
  select(hero ? "head" : "body", 0, 0.803, 0);
  // Tilt the portrait towards the overhead camera, including brows and headwear.
  orient
    .makeRotationX(hero ? -0.41 : -0.53)
    .setPosition(0, hero ? 0.803 : bat || ghost ? 0.712 : 0.517, 0);
  egg(skin, 0, 0, 0, 0.495, 0.448, 0.453);
  pair((s) => {
    if (hero) select("eyes", 0, 0.803, 0, "head");
    egg(bug ? butter : ink, s * 0.184, 0, 0.414, 0.075, 0.113, 0.048, 0, 0);
    egg(0xffffff, s * 0.184 - 0.015, 0.039, 0.458, 0.024, 0.029, 0.012);
    if (hero) {
      egg(0x734572, s * 0.184, -0.055, 0.45, 0.045, 0.032, 0.011);
      egg(white, s * 0.184 + 0.027, -0.03, 0.462, 0.011, 0.013, 0.008);
      select("head");
      for (let j = 0; j < 2; j++)
        egg(
          0x834666,
          s * 0.423,
          -0.073 - j * 0.056,
          0.236,
          0.13,
          0.009,
          0.012,
          s * (0.13 - j * 0.35),
        );
      egg(0xffc7cf, s * 0.284, -0.088, 0.38, 0.023, 0.012, 0.007);
    }
    if (!bug)
      egg(
        hero ? 0xff89a6 : 0xff718c,
        s * 0.284,
        -0.11,
        0.352,
        0.079,
        0.04,
        0.034,
      );
    if (!hero && !ghost)
      egg(ink, s * 0.168, 0.11, 0.419, 0.107, 0.032, 0.031, s * 0.43);
  });
  if (hero) {
    pair((s) =>
      egg(ink, s * 0.033, -0.124, 0.435, 0.047, 0.016, 0.018, s * 0.34),
    );
    egg(rose, 0, -0.091, 0.452, 0.036, 0.023, 0.022);
    pair((s) => {
      select(s < 0 ? "earL" : "earR", s * 0.239, 1.06, -0.21, "head");
      egg(white, s * 0.32, 0.56, -0.1, 0.123, 0.387, 0.119, -s * 0.35);
      egg(0xff98ae, s * 0.334, 0.61, 0.006, 0.064, 0.248, 0.037, -s * 0.35);
    });
    select("head");
    let charmY = 0.883;
    if (style === "Peach") {
      // Orchard beret, stem, leaves and oversized blossom.
      egg(main, 0, 0.424, -0.072, 0.489, 0.233, 0.397, -0.13);
      cone(accent, 0, 0.315, 0, 0.417, 0.391, 0.078);
      cone(0x603333, 0.033, 0.692, -0.058, 0.031, 0.042, 0.173, -0.26);
      egg(0x5bc354, -0.08, 0.693, -0.036, 0.16, 0.067, 0.077, -0.37);
      egg(0x91dd65, 0.128, 0.709, -0.035, 0.13, 0.063, 0.071, 0.42);
      flower(-0.286, 0.433, 0.276, 0.185, 0xff6694);
      flower(-0.129, 0.341, 0.338, 0.082, white);
      heart(0.106, 0.425, 0.324, 0.091);
    } else if (style === "Sunrise") {
      // A fiery solar crown with feathered side wings.
      cone(accent, 0, 0.366, 0, 0.382, 0.415, 0.132);
      for (let i = 0; i < 10; i++) {
        const a = i * Math.PI * 0.2;
        cone(
          main,
          0.307 * Math.sin(a),
          0.527,
          0.307 * Math.cos(a),
          0.004,
          0.137,
          i % 2 ? 0.305 : 0.493,
        );
        egg(
          butter,
          0.307 * Math.sin(a),
          i % 2 ? 0.68 : 0.777,
          0.307 * Math.cos(a),
          0.046,
          0.046,
          0.046,
        );
      }
      pair((s) => {
        for (let i = 0; i < 3; i++)
          egg(
            i === 1 ? butter : white,
            s * (0.418 + i * 0.058),
            0.321 + i * 0.061,
            0.122,
            0.057,
            0.161,
            0.044,
            -s * 0.75,
          );
      });
      flower(0, 0.413, 0.421, 0.164, 0xff743e);
      charmY = 0.891;
    } else if (style === "Starlight") {
      // A crystal tiara set against an orbiting halo.
      paint(
        new T.TorusGeometry(0.543, 0.024, 6, 36),
        gold,
        0,
        0.391,
        -0.117,
        0,
        -0.8,
      );
      cone(main, 0, 0.368, 0, 0.363, 0.409, 0.126);
      for (let i = -2; i <= 2; i++) {
        const h = 0.334 - 0.068 * Math.abs(i);
        jewel(
          i % 2 ? 0x86dfff : main,
          i * 0.157,
          0.47,
          0.267 - 0.051 * Math.abs(i),
          0.106,
          h / 0.106,
          -i * 0.285,
        );
      }
      pair((s) => jewel(butter, s * 0.503, 0.51, -0.14, 0.051));
      jewel(white, 0, 0.504, 0.369, 0.084, 1.81);
      charmY = 0.925;
    } else if (style === "Midnight") {
      egg(main, 0, 0.332, -0.036, 0.566, 0.083, 0.392);
      cone(main, 0, 0.482, -0.084, 0.178, 0.372, 0.315);
      moon(0, 0.677, 0.092, 0.244);
      pair((s) => {
        for (let j = 0; j < 3; j++)
          jewel(
            accent,
            s * (0.415 + j * 0.083),
            0.356 + j * 0.052,
            0.097,
            0.061,
            2.1,
            -s * 0.87,
          );
      });
      jewel(accent, 0, 0.361, 0.407, 0.082);
      charmY = 1.015;
    } else {
      egg(gold, 0, 0.303, -0.01, 0.57, 0.041, 0.424);
      egg(main, 0, 0.333, -0.01, 0.563, 0.052, 0.421);
      cone(main, 0, 0.541, -0.071, 0.102, 0.352, 0.422, -0.21);
      cone(main, 0.155, 0.726, -0.071, 0.014, 0.111, 0.251, -1.13);
      cone(gold, 0, 0.396, -0.066, 0.305, 0.341, 0.074);
      moon(0.021, 0.575, 0.198, 0.142);
      flower(-0.292, 0.406, 0.23, 0.124, rose);
      flower(-0.41, 0.365, 0.202, 0.075, white);
      heart(0.015, 0.404, 0.284, 0.094);
    }
    const mount = new T.Vector3(0, charmY, 0.023).applyMatrix4(orient);
    select("charm", mount.x, mount.y, mount.z, "head");
    jewel(style === "Midnight" ? mint : butter, 0, charmY, 0.023, 0.077, 1.52);
    jewel(white, 0.123, charmY + 0.052, 0.023, 0.025);
    jewel(white, -0.127, charmY - 0.046, 0.023, 0.028);
  } else if (bug) {
    egg(0x2975a3, 0, 0.168, -0.048, 0.56, 0.388, 0.511);
    egg(0x71d2e8, 0, 0.165, -0.03, 0.582, 0.08, 0.54);
    cone(gold, 0, 0.406, 0.293, 0.01, 0.126, 0.514, 0, 0.294);
    pair((s) => egg(gold, s * 0.366, 0.176, 0.389, 0.038, 0.038, 0.038));
  } else if (bat) {
    pair((s) => {
      cone(0xc4285c, s * 0.268, 0.353, 0, 0, 0.176, 0.465, -s * 0.36);
      cone(0xffa279, s * 0.288, 0.389, 0.093, 0, 0.094, 0.239, -s * 0.36);
      cone(white, s * 0.085, -0.196, 0.412, 0.048, 0, 0.119);
    });
    egg(ink, 0, -0.15, 0.423, 0.127, 0.044, 0.028);
  } else if (ghost) {
    egg(ink, 0, -0.137, 0.433, 0.064, 0.083, 0.024);
    pair((s) =>
      egg(0xb3ffff, s * 0.419, -0.134, 0.222, 0.102, 0.164, 0.112, s * 0.62),
    );
  } else if (boss) {
    egg(ink, 0, -0.156, 0.423, 0.142, 0.08, 0.04);
    egg(0xff889c, 0, -0.19, 0.453, 0.078, 0.034, 0.018);
    select("crown", 0, 0.9, -0.2);
    cone(gold, 0, 0.458, 0, 0.342, 0.276, 0.19);
    cone(butter, 0, 0.385, 0, 0.316, 0.309, 0.06);
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI) / 3;
      const x = 0.264 * Math.sin(a),
        z = 0.264 * Math.cos(a);
      cone(gold, x, 0.621, z, 0.008, 0.153, 0.277);
      egg(butter, x, 0.769, z, 0.053, 0.053, 0.053);
    }
    egg(0x02bdca, 0, 0.503, 0.346, 0.075, 0.105, 0.047);
  } else {
    pair((s) => {
      egg(ink, s * 0.047, -0.144, 0.432, 0.062, 0.019, 0.019, -s * 0.45);
      select("sprout", 0, 0.87, -0.19);
      egg(
        s === 1 ? 0x93d933 : 0x50ac43,
        s * 0.141,
        0.523,
        0,
        0.196,
        0.091,
        0.102,
        s * 0.54,
      );
    });
    select("body");
    egg(0xe3adff, -0.21, 0.244, 0.308, 0.093, 0.047, 0.032, 0.42);
  }

  for (const [name, joint] of pivots) {
    const { x, y, z, parent, geometries } = joint;
    const base = name === "body" ? null : pivots.get(parent);
    const geometry = mergeGeometries(geometries).translate(-x, -y, -z);
    const mesh = (joint.mesh = new T.Mesh(
      geometry,
      name === "charm"
        ? new T.MeshBasicMaterial({ vertexColors: true })
        : material,
    ));
    mesh.position.set(
      x - (base?.x ?? 0),
      y - (base?.y ?? 0),
      z - (base?.z ?? 0),
    );
    if (name === "charm") mesh.userData.rest = mesh.position.y;
    mesh.name = name;
    mesh.castShadow = true;
    (base?.mesh ?? root).add(mesh);
  }
  return root;
}
