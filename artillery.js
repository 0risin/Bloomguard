import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import balance from "./balance.json" with { type: "json" };

const pi = Math.PI,
  turn = pi * 2,
  gold = 0xffac20,
  lemon = 0xffed81,
  cream = 0xfffee1;
const dark = [0x224184, 0x5639af, 0x8a2547, 0x962761];
const bright = [0x06dbe9, 0x748aff, 0xff5020, 0xff368c];

function turret(T, kind) {
  const tint = balance.towerColors[kind];
  const root = new T.Group();
  const pieces = [];
  function part(g, color, x, y, z, rz = 0, rx = 0, ry = 0) {
    g.rotateZ(rz).rotateX(rx).rotateY(ry).translate(x, y, z);
    const rgb = new T.Color(color);
    const data = new Float32Array(g.attributes.position.count * 3);
    for (let i = 0; i < data.length; i += 3) rgb.toArray(data, i);
    g.setAttribute("color", new T.BufferAttribute(data, 3));
    pieces.push(g);
  }
  const ball = (c, x, y, z, w, h = w, d = w, ...rot) =>
    part(new T.SphereGeometry(1, 10, 7).scale(w, h, d), c, x, y, z, ...rot);
  const shard = (c, x, y, z, w, h, d, ...rot) =>
    part(new T.OctahedronGeometry().scale(w, h, d), c, x, y, z, ...rot);
  const drum = (c, x, y, z, r, h, top = r, ...rot) =>
    part(new T.CylinderGeometry(top, r, h, 10), c, x, y, z, ...rot);
  const hoop = (c, x, y, z, r, t, rx) =>
    part(new T.TorusGeometry(r, t, 6, 26), c, x, y, z, 0, rx);
  function finish(glow = false) {
    const geom = mergeGeometries(
      pieces.map((g) => (g.index ? g.toNonIndexed() : g)),
    );
    pieces.length = 0;
    const m = new T.Mesh(
      geom,
      glow
        ? new T.MeshBasicMaterial({ vertexColors: true })
        : new T.MeshStandardMaterial({
            vertexColors: true,
            roughness: 0.48,
            flatShading: true,
          }),
    );
    m.castShadow = !glow;
    root.add(m);
    return m;
  }
  drum(dark[kind], 0, -0.335, 0, 0.544, 0.26, 0.46);
  drum(gold, 0, -0.206, 0, 0.5, 0.083);
  drum(bright[kind], 0, -0.14, 0, 0.43, 0.13, 0.33);
  if (kind === 0) {
    // Paired storm conductors.
    for (const s of [-1, 1]) {
      drum(dark[0], s * 0.415, 0.12, 0, 0.163, 0.86, 0.12, -s * 0.55);
      for (let i = 0; i < 4; i++)
        drum(
          i % 2 ? tint : gold,
          s * (0.31 + i * 0.068),
          -0.078 + i * 0.118,
          0,
          0.18,
          0.079,
          0.18,
          -s * 0.55,
        );
      ball(gold, s * 0.652, 0.511, 0, 0.214);
      ball(bright[0], s * 0.652, 0.544, 0, 0.185);
      drum(gold, s * 0.615, 0.709, 0, 0.096, 0.304, 0, s * 0.43);
    }
    ball(0x1349a1, 0, 0.112, 0, 0.392);
    hoop(gold, 0, 0.13, 0, 0.39, 0.042, 0.92);
  } else if (kind === 1) {
    // A violet glacier with a crown of outward-pointing ice prisms.
    for (let i = 0; i < 7; i++) {
      const a = (i / 7) * turn;
      shard(
        i % 2 ? 0x576fff : 0x9fe5ff,
        0.492 * Math.sin(a),
        0.21,
        0.492 * Math.cos(a),
        0.256,
        0.66,
        0.226,
        0,
        0.68,
        a,
      );
    }
    shard(0x4280ff, 0, 0.414, 0, 0.437, 0.873, 0.437);
    shard(0xb9fdff, 0, 0.642, 0, 0.344, 0.716, 0.344);
  } else if (kind === 2) {
    // Dragon familiar with gold horns, ember nostrils, wing fins and fangs.
    ball(0xe92c26, 0, 0.212, -0.09, 0.565, 0.54, 0.56);
    ball(0xff7834, 0, 0.175, 0.391, 0.45, 0.297, 0.436);
    ball(0x681b32, 0, -0.018, 0.529, 0.36, 0.15, 0.306);
    ball(gold, 0, -0.097, 0.503, 0.392, 0.108, 0.326);
    for (const s of [-1, 1]) {
      for (let i = 0; i < 3; i++) {
        shard(
          i === 1 ? gold : 0xff4b1f,
          s * (0.549 + i * 0.078),
          0.183 + i * 0.122,
          -0.203 - i * 0.153,
          0.136,
          0.48,
          0.145,
          -s * 0.92,
          -0.64,
        );
      }
      drum(gold, s * 0.35, 0.7, -0.38, 0.162, 0.642, 0, -s * 0.41, -0.526);
      ball(0x521335, s * 0.24, 0.365, 0.382, 0.134, 0.15, 0.097);
      ball(lemon, s * 0.24, 0.364, 0.416, 0.08, 0.113, 0.083);
      ball(0xbf232a, s * 0.26, 0.48, 0.345, 0.224, 0.073, 0.105, s * 0.43);
      ball(dark[2], s * 0.149, 0.306, 0.744, 0.065, 0.067, 0.059);
      drum(cream, s * 0.265, 0.018, 0.732, 0, 0.199, 0.084);
    }
    for (let i = 0; i < 3; i++)
      shard(
        gold,
        0,
        0.766 - i * 0.12,
        -0.104 - i * 0.237,
        0.138,
        0.222,
        0.153,
        0,
        -0.37,
      );
  } else {
    // Celestial astrolabe with a suspended five-point sun.
    hoop(gold, 0, 0.288, 0, 0.759, 0.078, -0.64);
    hoop(0xd52e89, 0, 0.288, 0, 0.642, 0.028, -0.64);
    for (let i = 0; i < 5; i++) {
      const a = (i * turn) / 5;
      drum(
        gold,
        -0.347 * Math.sin(a),
        0.288 + 0.274 * Math.cos(a),
        -0.212 * Math.cos(a),
        0.213,
        0.475,
        0.006,
        a,
        -0.64,
      );
    }
    ball(gold, 0, 0.289, 0, 0.37);
    ball(bright[3], 0, 0.399, 0.146, 0.271);
  }
  const body = finish();
  if (kind === 0) {
    // Broken lightning silhouette.
    ball(tint, 0, 0.127, 0, 0.333);
    for (const s of [-1, 1]) {
      shard(
        cream,
        s * 0.085,
        0.455 + s * 0.201,
        0.366,
        0.103,
        0.38,
        0.081,
        -0.465,
        -0.5,
      );
      shard(tint, s * 0.334, 0.41, 0.035, 0.424, 0.075, 0.092, s * 0.37);
    }
  } else if (kind === 1) {
    shard(cream, 0, 0.645, 0.193, 0.144, 0.51, 0.139);
    for (let i = 0; i < 6; i++)
      shard(tint, 0, 0.37, 0, 0.052, 0.728, 0.068, (i * pi) / 3, -0.48);
  } else if (kind === 2) {
    ball(lemon, 0, 0.006, 0.815, 0.18, 0.091, 0.143);
    for (const s of [-1, 1]) ball(0xffd654, s * 0.149, 0.325, 0.777, 0.038);
  } else {
    shard(cream, 0, 0.55, 0.321, 0.091, 0.253, 0.083, 0, -0.64);
    shard(cream, 0, 0.55, 0.321, 0.091, 0.194, 0.083, pi / 2, -0.64);
  }
  const core = finish(true);
  hoop(tint, 0, 0, 0, 0.938, 0.023, pi / 2);
  for (let i = 0; i < 6; i++) {
    const a = (i * turn) / 6;
    shard(
      i % 2 ? tint : lemon,
      Math.cos(a) * 0.938,
      0,
      Math.sin(a) * 0.938,
      0.073,
      0.123,
      0.073,
    );
  }
  const orbit = finish(true);
  return { root, body, core, orbit };
}

export function arsenal(T, scene) {
  const rigs = [],
    traces = new WeakMap();
  const helper = new T.Object3D(),
    color = new T.Color();
  // Visible bolts, trails, flashes and building dust share five draw calls.
  function batch(geometry, capacity, material) {
    const mesh = new T.InstancedMesh(geometry, material, capacity);
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
    mesh.frustumCulled = false;
    mesh.count = 0;
    scene.add(mesh);
    return mesh;
  }
  const light = new T.MeshBasicMaterial();
  const gems = batch(new T.OctahedronGeometry(), 512, light);
  const spheres = batch(new T.IcosahedronGeometry(1, 1), 144, light);
  const dust = batch(
    new T.IcosahedronGeometry(),
    72,
    new T.MeshStandardMaterial({ flatShading: true }),
  );
  const rings = batch(new T.TorusGeometry(1, 0.035, 6, 30), 18, light);
  const bloom = batch(
    new T.IcosahedronGeometry(1, 1),
    144,
    new T.MeshBasicMaterial({
      blending: T.AdditiveBlending,
      opacity: 0.32,
      transparent: true,
      depthWrite: false,
    }),
  );
  const batches = [gems, spheres, dust, rings, bloom];
  function put(
    mesh,
    c,
    x,
    y,
    z,
    w,
    h = w,
    d = w,
    yaw = 0,
    pitch = 0,
    roll = 0,
  ) {
    if (mesh.count >= mesh.instanceMatrix.count) return;
    helper.position.set(x, y, z);
    helper.scale.set(w, h, d);
    helper.rotation.set(pitch, yaw, roll, "YXZ");
    helper.updateMatrix();
    mesh.setMatrixAt(mesh.count, helper.matrix);
    mesh.setColorAt(mesh.count++, color.set(c));
  }
  function construct(p, h, u, tint) {
    const fade = 1 - u,
      radius = 0.78 + 1.6 * u;
    put(rings, tint, p.x, h + 0.22, p.y, radius, radius, fade, 0, pi / 2);
    put(
      rings,
      lemon,
      p.x,
      h + 0.33 + 3.16 * u,
      p.y,
      1.14 * fade,
      1.14 * fade,
      0.7,
      0,
      pi / 2,
    );
    for (let i = 0; i < 14; i++) {
      const a = (i * turn) / 14;
      const x = p.x + Math.sin(a) * radius,
        z = p.y + Math.cos(a) * radius;
      put(
        dust,
        i % 2 ? 0xffdda1 : 0xfff6d5,
        x,
        h + 0.19 + u * (0.5 + (i % 3) * 0.25),
        z,
        0.46 * fade,
        0.42 * fade,
        0.43 * fade,
        a,
        u * 4,
      );
      put(
        gems,
        i % 2 ? tint : lemon,
        x,
        h + 0.4 + (1 + (i % 4)) * Math.sin(u * pi),
        z,
        0.137 * fade,
        0.334 * fade,
        0.137 * fade,
        a,
        u * 6,
      );
    }
  }
  function shot(b, t, targetHeight) {
    const { x, y: z, h } = b;
    const kind = b.kind ?? 4;
    const tint = balance.towerColors[kind] ?? (b.big ? 0xffb52e : 0xff65ac);
    const yaw = Math.atan2(b.m.x - x, b.m.y - z);
    const size = b.big ? 0.32 : kind === 4 ? 0.184 : 0.227;
    const pitch = Math.atan2(
      h - targetHeight,
      Math.hypot(b.m.x - x, b.m.y - z),
    );
    const spin = t * 14;
    put(bloom, tint, x, h, z, size * 1.72);
    if (kind === 2 || kind === 4) put(spheres, tint, x, h, z, size);
    else
      put(
        gems,
        bright[kind],
        x,
        h,
        z,
        size * 1.17,
        size * 1.17,
        size * 2.15,
        yaw,
        pitch,
        spin,
      );
    put(spheres, cream, x, h + size * 0.47, z + size * 0.4, size * 0.76);
    if (kind === 3 || b.big) {
      for (let i = 0; i < 2; i++)
        put(
          gems,
          lemon,
          x,
          h,
          z,
          size * 0.5,
          size * 1.72,
          size * 0.48,
          0,
          -0.78,
          spin + (i * pi) / 2,
        );
    }
    // Distance sampling keeps trails equally long at different frame rates.
    let trail = traces.get(b);
    if (!trail) {
      trail = [new T.Vector3(x, h, z)];
      traces.set(b, trail);
    }
    const point = helper.position.set(x, h, z);
    let len = trail[0].distanceTo(point);
    if (len > 5) {
      trail[0].copy(point);
      trail.length = 1;
      len = 0;
    }
    while (len > 0.22) {
      const next = trail.length >= 9 ? trail.pop() : new T.Vector3();
      trail.unshift(next.lerpVectors(trail[0], point, 0.22 / len));
      len -= 0.22;
    }
    for (let i = 0; i < trail.length; i++) {
      const v = trail[i],
        r = size * (1 - i / 9) * 0.78;
      const wobble =
        kind === 0
          ? i % 2
            ? -0.106
            : 0.106
          : kind === 2
            ? 0.066 * Math.sin(i + spin)
            : 0;
      put(
        gems,
        i % 3 === 0 ? cream : tint,
        v.x + wobble,
        v.y,
        v.z,
        r,
        r,
        0.204,
        yaw,
        pitch,
        spin,
      );
    }
  }
  return function tick(pads, bolts, time, season, height) {
    for (const m of batches) m.count = 0;
    for (const rig of rigs) if (rig) rig.root.visible = false;
    for (const [index, p] of pads.entries()) {
      const slot =
        (p.watch == null ? index : p.watch + 6) * balance.towerNames.length +
        p.kind;
      if (!p.level) continue;
      const k = p.kind,
        tint = balance.towerColors[k];
      if (!rigs[slot]) {
        rigs[slot] = turret(T, k);
        scene.add(rigs[slot].root);
      }
      const { root, body, core, orbit } = rigs[slot];
      root.visible = true;
      const floor = height(p.x, p.y, season);
      const age = Math.max(0, time - (p.born ?? -1));
      const u = Math.min(1, age * 2.5),
        pop = 1 - Math.cos(u * 9) * (1 - u) ** 3;
      const kick = Math.max(0, 1 - Math.abs(time - (p.fire ?? -1)) * 5) ** 2;
      const phase = time * 3 + k;
      root.position.set(p.x, floor + pop * (2.7 + 0.25 * (p.level - 1)), p.y);
      root.scale.setScalar(Math.max(0.001, pop) * (1 + 0.11 * (p.level - 1)));
      root.rotation.y = p.angle ?? 0;
      body.position.set(0, 0.045 * Math.sin(phase), -0.21 * kick);
      body.rotation.x = -kick * 0.27;
      core.position.copy(body.position);
      core.rotation.copy(body.rotation);
      core.scale.setScalar(1 + 0.058 * Math.sin(phase * 2) + kick * 0.23);
      orbit.position.y = 0.12 + 0.21 * Math.sin(phase);
      orbit.rotation.set(
        0.19 * Math.cos(phase),
        time * 1.84,
        0.31 * Math.sin(phase),
      );
      if (age < 0.58) construct(p, floor, age / 0.58, tint);
      if (kick > 0) {
        const r = k === 2 ? 0.84 : 0.52;
        const x = p.x + r * Math.sin(root.rotation.y),
          z = p.y + r * Math.cos(root.rotation.y);
        put(bloom, tint, x, root.position.y + 0.16, z, 0.98 * kick);
        put(
          gems,
          cream,
          x,
          root.position.y + 0.16,
          z,
          0.41 * kick,
          0.41 * kick,
          1.12 * kick,
          root.rotation.y,
        );
      }
    }
    for (const b of bolts) shot(b, time, height(b.m.x, b.m.y, season) + 0.75);
    for (const m of batches) {
      m.visible = m.count > 0;
      if (!m.visible) continue;
      m.instanceMatrix.needsUpdate = true;
      m.instanceColor.needsUpdate = true;
    }
  };
}
