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
  const key =
    type === 5
      ? outfit[0] + (outfit[5] || "")
      : type === 3
        ? bossTint
        : type + ":" + bossTint;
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
      if (o.userData.human) rig.head.scale.setScalar(0.91);
      rig.head.rotation.z =
        0.08 * breath + 0.12 * wave + (rig.tail && home ? 0.1 : 0);
      rig.head.rotation.y = home ? 0.23 * Math.sin(t * 1.9) : stride * 0.07;
      rig.head.position.y =
        (o.userData.ruby
          ? 1.39
          : o.userData.human
            ? 1.24
            : rig.tail
              ? 1.04
              : 0.803) +
        0.016 * breath -
        0.023 * spring;
      rig.head.rotation.x = home ? (o.userData.ruby ? 0.025 : -0.14) : -0.04;
      if (rig.tail) {
        rig.tail.rotation.x = 0.18 * breath;
        rig.tail.rotation.y = 0.35 * Math.sin(t * 3);
        rig.body.scale.y *= home ? 0.97 : 1;
      }
      rig.charm.position.y =
        rig.charm.userData.rest + 0.037 * breath + 0.055 * reach;
      rig.charm.rotation.y =
        rig.tail || o.userData.human ? 0.3 * Math.sin(t * 2) : t * 2;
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
      if (rig.plumeL) {
        for (const sign of [-1, 1]) {
          const wing = sign < 0 ? rig.plumeL : rig.plumeR;
          wing.rotation.y =
            sign * (0.41 + 0.34 * Math.sin(t * (walk ? 12 : 5)));
          wing.rotation.z = sign * (0.15 * breath + reach * 0.4);
        }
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
  const cat = hero && ["Loaf", "Noël"].includes(style),
    ruby = hero && style === "Ruby",
    cocoa = hero && style === "Cocoa",
    human = ruby || cocoa;
  root.userData.human = human;
  root.userData.ruby = ruby;
  const skin = ruby
    ? 0xffcfb2
    : cocoa
      ? 0xdc966c
      : !hero && type !== 3 && typeof bossTint === "string"
        ? bossTint
        : [0x9f4ae6, 0xfa5058, 0x353351, bossTint, 0x80e8ec, white][type];
  if (hero) {
    if (outfit[4])
      pair((s) => {
        select(s < 0 ? "plumeL" : "plumeR", s * 0.22, 0.47, -0.28);
        for (let j = 0; j < 4; j++) {
          const a = s * (0.76 + j * 0.21);
          egg(
            outfit[4],
            s * (0.55 + j * 0.016),
            0.79 - j * 0.14,
            -0.38,
            0.122,
            0.52 - j * 0.047,
            0.068,
            -a,
          );
          egg(
            butter,
            s * (0.42 + j * 0.02),
            0.68 - j * 0.105,
            -0.3,
            0.069,
            0.29 - j * 0.022,
            0.046,
            -a,
          );
        }
        jewel(gold, s * 0.77, 0.67, -0.23, 0.079);
      });
    select("cape", 0, 0.54, -0.22);
    if (cat) {
      pair((s) => {
        egg(
          0xce193c,
          0.14 * s,
          0.47,
          -0.51,
          0.125,
          0.054,
          0.435,
          s * 0.22,
          -0.26,
        );
        egg(gold, 0.14 * s, 0.38, -0.846, 0.125, 0.044, 0.055);
      });
      select("tail", -0.28, 0.26, -0.6);
      for (let i = 0; i < 13; i++) {
        const t = i / 12;
        egg(
          0x302336,
          -0.28 - 0.235 * Math.sin(t * 2.7),
          0.26 + 0.2 * t,
          -0.6 + t * 0.96,
          0.077,
          0.077,
          0.08,
        );
      }
    } else {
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
    }
    select("body");
    if (human) {
      pair((s) =>
        egg(
          0x302038,
          s * (ruby ? 0.175 : 0.15),
          ruby ? 0.344 : 0.28,
          0,
          ruby ? 0.193 : 0.135,
          ruby ? 0.294 : 0.234,
          ruby ? 0.201 : 0.15,
        ),
      );
      cone(
        main,
        0,
        ruby ? 0.706 : 0.545,
        0,
        ruby ? 0.318 : 0.28,
        ruby ? 0.185 : 0.26,
        0.36,
      );
      egg(
        main,
        0,
        ruby ? 0.8 : 0.65,
        0.048,
        ruby ? 0.37 : 0.315,
        0.194,
        ruby ? 0.327 : 0.235,
      );
      cone(
        gold,
        0,
        ruby ? 0.556 : 0.422,
        0,
        ruby ? 0.22 : 0.275,
        ruby ? 0.225 : 0.277,
        0.046,
      );
      pair((s) =>
        egg(
          cocoa ? white : gold,
          s * 0.092,
          0.747,
          0.204,
          0.062,
          0.105,
          0.035,
          -s * 0.7,
        ),
      );
      if (ruby) {
        cone(main, 0, 0.49, 0, 0.212, 0.367, 0.115);
        pair((s) => {
          egg(0x226561, s * 0.13, 0.809, 0.12, 0.194, 0.155, 0.249);
          egg(gold, s * 0.104, 0.89, 0.316, 0.145, 0.013, 0.012, s * 0.42);
        });
        jewel(0xefffbc, 0, 0.845, 0.355, 0.043);
        cone(gold, 0, 0.431, 0, 0.363, 0.369, 0.021);
      }
    } else if (cat) {
      egg(white, 0, 0.36, 0, 0.312, 0.342, 0.282);
      cone(0xd41b34, 0, 0.59, 0, 0.349, 0.32, 0.147);
      cone(0x144450, 0, 0.369, 0, 0.297, 0.309, 0.293);
      cone(gold, 0, 0.249, 0, 0.316, 0.32, 0.05);
      pair((s) => {
        egg(gold, s * 0.275, 0.534, 0.03, 0.151, 0.093, 0.149);
        egg(accent, s * 0.275, 0.576, 0.043, 0.131, 0.079, 0.13);
      });
      jewel(0x23ffe3, 0, 0.535, 0.354, 0.068);
    } else {
      cone(0x7d3940, 0, 0.274, 0, 0.327, 0.313, 0.068);
      egg(gold, 0, 0.27, 0.325, 0.075, 0.05, 0.024);
      egg(Number(outfit[1]), 0, 0.33, 0, 0.32, 0.32, 0.31);
    }
    pair((s) => {
      select(
        s < 0 ? "armL" : "armR",
        s * 0.22,
        ruby ? 0.78 : human ? 0.63 : cat ? 0.51 : 0.38,
        0.07,
      );
      egg(
        Number(outfit[1]),
        s * 0.22,
        ruby ? 0.78 : human ? 0.63 : cat ? 0.51 : 0.38,
        0.57,
        0.099,
        0.099,
        0.56,
      );
      select(s < 0 ? "footL" : "footR", s * 0.19, 0.112, 0.12);
      egg(0x63374c, s * 0.19, 0.055, 0.134, 0.15, 0.053, 0.194);
      egg(accent, s * 0.19, 0.116, 0.14, 0.146, 0.1, 0.186);
      cone(gold, s * 0.19, 0.19, 0.085, 0.142, 0.135, 0.033);
      egg(white, s * 0.19, 0.212, 0.085, 0.138, 0.047, 0.142);
      jewel(butter, s * 0.19, 0.145, 0.304, 0.032);
      select(s < 0 ? "hand" : "wand", s * 0.33, 0.38, 0.16);
      egg(skin, s * 0.33, 0.38, 0.16, 0.12, 0.15, 0.13);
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
    if (human) jewel(gold, 0, ruby ? 0.56 : 0.421, 0.285, 0.056);
    else heart(0, 0.37, 0.325, 0.125);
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
  if (ruby) {
    // Horizontal sections from chin to crown. The chin sits forward of the neck.
    const profile = new T.CatmullRomCurve3(
      [
        [0, -0.498, 0.159],
        [0.106, -0.477, 0.156],
        [0.21, -0.415, 0.132],
        [0.312, -0.321, 0.083],
        [0.394, -0.193, 0.026],
        [0.435, -0.082, 0.002],
        [0.428, 0.066, 0],
        [0.419, 0.189, -0.009],
        [0.375, 0.324, -0.032],
        [0.268, 0.432, -0.054],
        [0.137, 0.489, -0.057],
        [0, 0.505, -0.057],
      ].map((p) => new T.Vector3(...p)),
    );
    const shape = new T.SphereGeometry(1, 48, 44),
      p = shape.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const section = profile.getPoint(1 - Math.floor(i / 49) / 44);
      const theta = ((i % 49) * Math.PI * 2) / 48;
      const front = Math.sin(theta);
      const jaw = Math.max(0, -section.y);
      const depth = section.x * (1.04 - 0.84 * jaw * jaw);
      const cheek = Math.exp(-(((section.y + 0.117) / 0.112) ** 2));
      p.setXYZ(
        i,
        -section.x * Math.cos(theta),
        section.y,
        section.z +
          depth * front +
          0.017 * cheek * Math.max(0, front) * (1 - front * front),
      );
    }
    shape.computeVertexNormals();
    paint(shape, skin, 0, 0, 0, 0, 0);
  } else if (cat) {
    const skull = new T.SphereGeometry(1, 40, 28),
      v = skull.attributes.position;
    for (let i = 0; i < v.count; i++) {
      const x = v.getX(i),
        y = v.getY(i),
        z = v.getZ(i);
      const jaw = Math.max(0, -y);
      v.setXYZ(
        i,
        x * 0.487 * (1 - 0.16 * jaw - 0.08 * y),
        y * 0.427,
        z * 0.417 + Math.max(0, z) * jaw * 0.108,
      );
    }
    skull.computeVertexNormals();
    paint(skull, skin, 0, 0, 0, 0, 0);
  } else
    egg(skin, 0, 0, 0, human ? 0.461 : 0.495, human ? 0.484 : 0.448, 0.453);
  if (cocoa)
    pair((s) => {
      egg(white, s * 0.18, 0.004, 0.416, 0.106, 0.091, 0.045);
      egg(0x422129, s * 0.18, 0, 0.443, 0.078, 0.088, 0.024);
    });
  pair((s) => {
    if (hero) select("eyes", 0, 0.803, 0, "head");
    if (cat || ruby) {
      // The eyelid corners taper along a curved surface. Keep both lids on the blink pivot.
      function almond(radius, h, depth, tint) {
        const g = new T.PlaneGeometry(2, 2, 24, 8),
          p = g.attributes.position;
        for (let i = 0; i < p.count; i++) {
          const u = p.getX(i),
            v = p.getY(i),
            x = s * 0.185 + u * radius;
          const arc = Math.pow(Math.max(0, 1 - u * u), 0.56);
          p.setXYZ(
            i,
            x,
            -0.03 + s * 0.016 * u + arc * h * v,
            depth - 0.91 * x * x + 0.014 * arc * (1 - v * v),
          );
        }
        g.computeVertexNormals();
        paint(g, tint, 0, 0, 0, 0, 0);
      }
      if (ruby) {
        almond(0.124, 0.087, 0.475, 0x331627);
        almond(0.112, 0.071, 0.48, 0xffeee0);
        egg(0x592711, s * 0.181, -0.025, 0.478, 0.076, 0.078, 0.025);
        egg(0x25101a, s * 0.181, -0.014, 0.496, 0.057, 0.063, 0.019);
        egg(0xa6521d, s * 0.179, -0.071, 0.493, 0.037, 0.014, 0.006);
        egg(white, s * 0.181 - 0.02, 0.012, 0.52, 0.024, 0.024, 0.007);
        egg(white, s * 0.181 + 0.023, -0.042, 0.51, 0.012, 0.012, 0.005);
        egg(0x321720, s * 0.291, 0.014, 0.409, 0.062, 0.015, 0.013, s * 0.49);
        egg(0x321720, s * 0.261, 0.043, 0.423, 0.04, 0.01, 0.011, s * 0.82);
        select("head");
        egg(0xff9d8c, s * 0.268, -0.134, 0.352, 0.067, 0.034, 0.018);
        return;
      }
      almond(0.107, 0.1, 0.443, 0x382037);
      almond(0.094, 0.085, 0.452, 0x46997d);
      egg(0x9de294, s * 0.185, -0.068, 0.43, 0.068, 0.047, 0.021);
      egg(0x24172f, s * 0.18, -0.019, 0.447, 0.064, 0.08, 0.019);
      egg(white, s * 0.18 - 0.024, 0.015, 0.466, 0.025, 0.025, 0.01);
      egg(0xf5ffff, s * 0.18 + 0.029, -0.05, 0.469, 0.012, 0.012, 0.007);
      egg(0x402337, s * 0.276, 0.027, 0.384, 0.048, 0.012, 0.012, s * 0.64);
      egg(0x402337, s * 0.261, 0.043, 0.392, 0.034, 0.01, 0.01, s * 0.96);
      select("head");
      egg(0xffb8b8, s * 0.268, -0.135, 0.338, 0.075, 0.035, 0.022);
      for (let j = 0; j < 2; j++)
        egg(
          0xc1949b,
          s * 0.363,
          -0.16 - j * 0.047,
          0.32,
          0.113,
          0.005,
          0.006,
          s * (0.09 - j * 0.23),
        );
      return;
    }
    egg(
      bug ? butter : ink,
      s * 0.184,
      0,
      0.414,
      human ? 0.057 : 0.075,
      human ? 0.079 : 0.113,
      0.048,
      0,
      0,
    );
    egg(0xffffff, s * 0.184 - 0.015, 0.039, 0.458, 0.024, 0.029, 0.012);
    if (hero) {
      egg(
        human ? 0x834326 : 0x734572,
        s * 0.184,
        -0.055,
        0.45,
        0.045,
        0.032,
        0.011,
      );
      egg(white, s * 0.184 + 0.027, -0.03, 0.462, 0.011, 0.013, 0.008);
      select("head");
      if (!human)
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
  if (human || cat) {
    const hair = ruby ? 0x8e3017 : 0x261726;
    if (cat) {
      pair((s) => {
        egg(0x633f51, s * 0.029, -0.169, 0.445, 0.035, 0.009, 0.009, s * 0.26);
      });
      egg(0xe78492, 0, -0.125, 0.445, 0.034, 0.022, 0.018);
      if (style === "Loaf") {
        flower(-0.318, 0.239, 0.279, 0.119, 0xff6694);
        flower(-0.217, 0.271, 0.292, 0.069, 0xffbdb8);
        jewel(gold, -0.415, 0.168, 0.251, 0.037);
      }
    } else {
      egg(hair, 0, 0.13, -0.169, ruby ? 0.481 : 0.543, 0.466, 0.493);
      egg(skin, 0, -0.072, ruby ? 0.46 : 0.445, 0.038, 0.033, 0.023);
      pair((s) => {
        if (cocoa)
          egg(
            hair,
            s * 0.194,
            0.159,
            0.414,
            0.118,
            cocoa ? 0.032 : 0.019,
            0.02,
            s * 0.09,
          );
        egg(skin, s * (ruby ? 0.425 : 0.478), -0.047, 0, 0.082, 0.117, 0.077);
      });
      if (cocoa) {
        for (let j = 0; j < 20; j++) {
          const a = j * 2.4,
            r = Math.sqrt(j / 20);
          egg(
            j % 3 ? 0x211620 : 0x36212b,
            0.406 * r * Math.sin(a),
            0.426 + 0.176 * r * Math.cos(a),
            0.285 - 0.06 * Math.sin(j),
            0.105,
            0.115,
            0.118,
          );
        }
        pair((s) => {
          egg(hair, s * 0.413, 0.147, 0.117, 0.077, 0.193, 0.112);
          for (let j = 0; j <= 10; j++) {
            const a = j * 0.115;
            egg(
              0x41232a,
              s * 0.389 * Math.sin(a),
              -0.396 * Math.cos(a),
              0.205,
              0.07,
              0.058,
              0.061,
              s * a,
            );
          }
          egg(
            0x553239,
            s * 0.143,
            -0.279,
            0.339,
            0.067,
            0.102,
            0.039,
            -s * 0.6,
          );
        });
        for (let i = -4; i <= 4; i++)
          egg(
            i % 2 ? 0x301b22 : hair,
            i * 0.109,
            0.39 - i * i * 0.009,
            0.168,
            0.162,
            0.148,
            0.19,
            i * 0.26,
          );
        pair((s) => {
          paint(
            new T.TorusGeometry(0.166, 0.017, 7, 28).scale(1, 0.82, 1),
            0xf6c385,
            s * 0.194,
            0.008,
            0.487,
            0,
            0,
          );
          egg(
            0xffedbb,
            s * 0.194 - 0.08,
            0.122,
            0.495,
            0.04,
            0.012,
            0.009,
            0.5,
          );
          egg(hair, s * 0.081, -0.137, 0.442, 0.105, 0.026, 0.018, -s * 0.31);
          egg(hair, s * 0.165, -0.2, 0.385, 0.026, 0.082, 0.024, s * 0.33);
        });
        egg(gold, 0, 0.04, 0.485, 0.053, 0.013, 0.012);
        egg(0xa34b44, 0, -0.2, 0.41, 0.089, 0.027, 0.032);
        egg(hair, 0, -0.27, 0.357, 0.136, 0.08, 0.048);
      } else {
        function lock(points, radius, color, depth = 1) {
          const g = new T.TubeGeometry(
            new T.CatmullRomCurve3(points.map((p) => new T.Vector3(...p))),
            24,
            radius,
            10,
          );
          const v = g.attributes.position;
          for (let j = 0; j <= 24; j++) {
            const u = j / 24,
              mid = g.parameters.path.getPointAt(u);
            const taper = 0.09 + 0.91 * Math.pow(Math.sin(Math.PI * u), 0.47);
            for (let k = 0; k <= 10; k++) {
              const i = j * 11 + k;
              v.setXYZ(
                i,
                mid.x + (v.getX(i) - mid.x) * taper,
                mid.y + (v.getY(i) - mid.y) * taper,
                mid.z + (v.getZ(i) - mid.z) * taper * depth,
              );
            }
          }
          g.computeVertexNormals();
          paint(g, color, 0, 0, 0, 0, 0);
        }
        pair((s) => {
          lock(
            [
              [s * 0.077, 0.123, 0.448],
              [s * 0.19, 0.16, 0.399],
              [s * 0.266, 0.155, 0.368],
              [s * 0.311, 0.131, 0.32],
            ],
            0.021,
            0x75351e,
          );
          egg(hair, s * 0.411, -0.125, -0.166, 0.177, 0.655, 0.269, s * 0.09);
          lock(
            [
              [s * 0.23, 0.438, 0.014],
              [s * 0.467, 0.216, 0.072],
              [s * 0.474, -0.24, 0.017],
              [s * 0.58, -0.54, -0.055],
              [s * 0.49, -0.823, -0.033],
            ],
            0.139,
            0xb3411c,
            1.3,
          );
          lock(
            [
              [s * 0.225, 0.398, 0.156],
              [s * 0.431, 0.12, 0.204],
              [s * 0.395, -0.221, 0.199],
              [s * 0.49, -0.566, 0.089],
            ],
            0.046,
            0xe06d2e,
          );
        });
        lock(
          [
            [-0.17, 0.406, 0.19],
            [0.036, 0.466, 0.226],
            [0.287, 0.346, 0.273],
            [0.434, 0.139, 0.181],
            [0.473, -0.3, 0.118],
          ],
          0.121,
          0xbf4b21,
          1.25,
        );
        lock(
          [
            [-0.156, 0.467, 0.266],
            [0.054, 0.48, 0.322],
            [0.301, 0.341, 0.38],
            [0.435, 0.058, 0.247],
          ],
          0.025,
          0xf18139,
        );
        lock(
          [
            [-0.103, 0.482, 0.191],
            [-0.256, 0.377, 0.238],
            [-0.386, 0.177, 0.236],
            [-0.438, -0.342, 0.183],
          ],
          0.106,
          0xc35324,
        );
        lock(
          [
            [-0.113, 0.471, 0.268],
            [-0.249, 0.357, 0.351],
            [-0.327, 0.146, 0.33],
            [-0.355, -0.292, 0.25],
          ],
          0.026,
          0xf18a46,
        );
        lock(
          [
            [-0.13, -0.2, 0.413],
            [-0.052, -0.224, 0.439],
            [0, -0.233, 0.443],
            [0.062, -0.224, 0.437],
            [0.132, -0.189, 0.414],
          ],
          0.035,
          0xb43349,
        );
        egg(0xff7580, 0, -0.254, 0.445, 0.093, 0.033, 0.021);
        egg(0xff9297, 0.005, -0.236, 0.478, 0.067, 0.023, 0.012);
        egg(0xffc7ba, -0.022, -0.249, 0.491, 0.021, 0.005, 0.006);
        flower(-0.379, 0.199, 0.323, 0.082, 0xfff0cf);
      }
    }
    pair((s) => {
      select(s < 0 ? "earL" : "earR", s * 0.31, 1.05, -0.13, "head");
      if (cat) {
        cone(white, s * 0.31, 0.382, -0.03, 0.013, 0.212, 0.472, -s * 0.372);
        cone(
          0xe99e9a,
          s * 0.327,
          0.398,
          0.053,
          0.004,
          0.132,
          0.308,
          -s * 0.372,
        );
      } else if (ruby) {
        egg(hair, s * 0.473, -0.319, -0.13, 0.14, 0.407, 0.161, s * 0.22);
        jewel(gold, s * 0.477, -0.166, 0.164, 0.044);
      } else jewel(gold, s * 0.505, -0.114, 0.061, 0.035);
    });
    if (style === "Noël") {
      select("head");
      egg(white, 0, 0.38, 0, 0.411, 0.09, 0.396);
      cone(0xdd0a28, 0.062, 0.561, 0, 0.054, 0.348, 0.365, -0.36);
      egg(white, 0.167, 0.771, 0, 0.088, 0.091, 0.092);
    }
    select("charm", 0, 1.393, -0.24, "head");
    heart(0, style === "Noël" ? 0.924 : 0.742, 0.01, 0.093);
  } else if (hero) {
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
    if (["Lagoon", "Orchid", "Onyx", "Aurora", "Royal"].includes(style)) {
      const crown = style === "Royal",
        thorn = style === "Onyx";
      egg(main, 0, 0.37, -0.04, 0.47, 0.16, 0.39);
      cone(gold, 0, 0.36, 0, 0.44, 0.42, 0.065);
      for (let i = -2; i <= 2; i++) {
        const x = i * 0.18,
          z = 0.39 - Math.abs(i) * 0.08;
        if (style === "Orchid")
          flower(x, 0.49, z, i % 2 ? 0.13 : 0.18, i % 2 ? accent : main);
        else if (style === "Lagoon")
          egg(i % 2 ? white : main, x, 0.5, z, 0.1, 0.19, 0.085, -i * 0.35);
        else
          jewel(
            i % 2 ? accent : main,
            x,
            0.52,
            z,
            0.11,
            crown
              ? 2.45 - Math.abs(i) * 0.45
              : thorn
                ? 1.4 + Math.abs(i) * 0.65
                : 2,
            -i * 0.22,
          );
      }
      if (style === "Aurora") pair((s) => moon(s * 0.45, 0.54, 0.12, 0.17));
      if (crown) heart(0, 0.52, 0.52, 0.1);
    } else if (style === "Peach") {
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
    if (bossTint === "#df1847") {
      egg(white, 0, 0.383, 0, 0.4, 0.117, 0.4);
      cone(bossTint, 0, 0.582, 0, 0.02, 0.359, 0.447, 0.29);
      egg(white, -0.09, 0.8, 0, 0.11, 0.11, 0.11);
    } else {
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
    }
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
