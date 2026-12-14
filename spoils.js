// Vertex-painted medal, including the edge, raised rim and embossed star.
// Local +Z is the face. Both sides are minted so a flip never shows a blank.
function medal(T) {
  const pos = [],
    rgb = [],
    sides = 12,
    c = new T.Color();
  const point = (i, r, z) => [
    Math.cos((i * Math.PI * 2) / sides) * r,
    Math.sin((i * Math.PI * 2) / sides) * r,
    z,
  ];
  function triangle(a, b, d, color) {
    c.set(color);
    pos.push(...a, ...b, ...d);
    for (let i = 0; i < 3; i++) rgb.push(c.r, c.g, c.b);
  }
  for (let i = 0; i < sides; i++) {
    const a = point(i, 1, 0.16),
      b = point(i + 1, 1, 0.16),
      d = point(i, 1, -0.16),
      e = point(i + 1, 1, -0.16);
    const edge = i % 3 === 0 ? 0xc76104 : 0x9d460a;
    triangle(a, b, d, edge);
    triangle(b, d, e, edge);
    for (const dir of [-1, 1]) {
      const f = point(i, 1, 0.16 * dir),
        g = point(i + 1, 1, 0.16 * dir);
      const h = point(i, 0.76, 0.225 * dir),
        j = point(i + 1, 0.76, 0.225 * dir);
      const rim = [
        0xffd51d, 0xffffae, 0xfffc74, 0xffec53, 0xffb01a, 0xffcf14, 0xea8512,
        0xdf7207, 0xfba407, 0xffbd18, 0xfff390, 0xffc415,
      ][i];
      triangle(f, g, h, rim);
      triangle(g, j, h, rim);
      triangle(h, j, [0, 0, 0.225 * dir], 0xffb105);
      const inside = point(i, 0.65, 0.235 * dir),
        outside = point(i + 1, 0.65, 0.235 * dir);
      triangle(inside, outside, [0, 0, 0.235 * dir], 0xffdf31);
    }
  }
  for (const dir of [-1, 1]) {
    const z = 0.245 * dir;
    triangle([0, 0.56, z], [-0.38, 0, z], [0, -0.56, z], 0xfffaac);
    triangle([0, 0.56, z], [0.38, 0, z], [0, -0.56, z], 0xef8509);
  }
  const geo = new T.BufferGeometry();
  geo.setAttribute("position", new T.Float32BufferAttribute(pos, 3));
  geo.setAttribute("color", new T.Float32BufferAttribute(rgb, 3));
  return geo;
}
export function spoils(T, scene) {
  function batch(name, geometry, material, capacity) {
    const mesh = new T.InstancedMesh(
      geometry,
      new T.MeshBasicMaterial(material),
      capacity,
    );
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
    mesh.name = name;
    mesh.frustumCulled = false;
    mesh.count = 0;
    scene.add(mesh);
    return mesh;
  }
  const sparkle = new T.Shape();
  sparkle.moveTo(0, 1.3);
  for (const [x, y] of [
    [0.18, 0.2],
    [1, 0],
    [0.18, -0.2],
    [0, -1.3],
    [-0.18, -0.2],
    [-1, 0],
    [-0.18, 0.2],
  ])
    sparkle.lineTo(x, y);
  const money = batch(
    "Honey gold",
    medal(T),
    { vertexColors: true, side: T.DoubleSide },
    1024,
  );
  const shine = batch(
    "Coin glints",
    new T.ShapeGeometry(sparkle),
    {
      color: 0xffffcb,
      side: T.DoubleSide,
      depthWrite: false,
      transparent: true,
    },
    1024,
  );
  const shadow = batch(
    "Gold shadows",
    new T.CircleGeometry(1, 12),
    { color: 0x522817, transparent: true, opacity: 0.32, depthWrite: false },
    256,
  );
  const all = [money, shine, shadow],
    pose = new T.Object3D();
  function place(mesh, x, y, z, size, tilt, twist, spin = 0) {
    if (mesh.count >= mesh.instanceMatrix.count || size < 0.005) return;
    pose.position.set(x, y, z);
    pose.rotation.set(tilt, twist, spin);
    pose.scale.setScalar(size);
    pose.updateMatrix();
    mesh.setMatrixAt(mesh.count++, pose.matrix);
  }
  const clamp = (n) => Math.min(1, Math.max(0, n));
  const tau = Math.PI * 2;
  function bounce(age) {
    if (age < 0.36) {
      const f = age / 0.36;
      return (1 - f) * (0.63 + 3.1 * f);
    }
    const f = clamp((age - 0.36) / 0.2);
    return 0.88 * f * (1 - f);
  }
  return function tick(coins, time, season, height) {
    for (const mesh of all) mesh.count = 0;
    for (const coin of coins) {
      const { x, y: z, born, value, collect } = coin;
      const phase = x * 3.1 + z * 2.7 + born;
      const size = Math.min(0.46, 0.305 + Math.log2(value) * 0.035);
      const count = Math.min(6, Math.max(1, value));
      const ground = height(x, z, season);
      const age = Math.max(0, time - born);
      const picking = collect != null;
      const pickup = picking ? clamp((time - collect) / 0.35) : 0;
      place(
        shadow,
        x,
        ground + 0.036,
        z,
        size * 1.27 * (1 - pickup),
        -Math.PI / 2,
        0,
      );
      for (let i = 0; i < count; i++) {
        const a = age - i * 0.047;
        if (a < 0 && !picking) break;
        const elapsed = Math.max(0, a);
        const delay = (count - i - 1) * 0.056;
        const f = clamp((pickup - delay) / (1 - delay));
        const glide = f * f,
          lift = Math.sin(f * Math.PI);
        const air = bounce(elapsed);
        const r =
          size *
          clamp((elapsed + 0.015) * 13 + f) *
          (1 + 0.25 * lift) *
          (1 - glide);
        const twist = phase + i * 2.4;
        const scatter = 0.075 * Math.min(i, 1) + air * 0.24;
        const px =
          x +
          (picking ? (coin.tx - x) * glide : 0) +
          (scatter * (1 - f) + lift * 0.47) * Math.cos(twist);
        const pz =
          z +
          (picking ? (coin.ty - z) * glide : 0) +
          (scatter * (1 - f) + lift * 0.47) * Math.sin(twist);
        const hover = 0.036 * Math.sin(time * 3 + phase);
        const py =
          (ground + size * (0.72 + i * 0.49) + air + hover) * (1 - glide) +
          (picking ? height(coin.tx, coin.ty, season) + 0.75 : 0) * glide +
          lift * 1.3;
        const top = i === count - 1;
        const tilt = top ? -0.97 + 0.12 * Math.sin(time * 3 + phase) : -1.49;
        const flip = tau * (1 - clamp(elapsed / 0.4)) ** 2 + f * tau;
        place(
          money,
          px,
          py,
          pz,
          r,
          tilt,
          flip + Math.sin(time * 2.65 + phase) * 0.24,
          0.15 * Math.sin(twist + time),
        );
        if (top || picking) {
          const flash = Math.max(0, Math.sin(time * 4.3 + twist)) ** 8;
          place(
            shine,
            px + r * 0.51,
            py + r * 0.71,
            pz + r * 0.03,
            r * (flash + 0.55 * lift + 0.37 * air),
            -0.91,
            0,
            time * 1.4,
          );
          place(
            shine,
            px - r * 0.78,
            py + r * 0.34,
            pz + r * 0.55,
            r * (0.5 * flash + 0.74 * lift + 0.24 * air),
            -0.91,
            0,
            -time,
          );
        }
      }
    }
    for (const mesh of all) {
      mesh.visible = mesh.count > 0;
      if (mesh.visible) {
        mesh.instanceMatrix.clearUpdateRanges();
        mesh.instanceMatrix.addUpdateRange(0, mesh.count * 16);
        mesh.instanceMatrix.needsUpdate = true;
      }
    }
  };
}
