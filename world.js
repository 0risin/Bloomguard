import A from "./atlas.json";
import { fort } from "./gate.js";
import { height } from "./relief.js";
import { spoils } from "./spoils.js";
import { arsenal } from "./artillery.js";
let mapIndex = 0;
import { ambience } from "./ambience.js";
import * as T from "three";
import { building } from "./buildings.js";
import { actor, animateActor } from "./actors.js";
import { terrain } from "./terrain.js";
import B from "./balance.json";
import { routes, lanes } from "./lanes.js";
export { routes, lanes };
const scene = new T.Scene(),
  camera = new T.OrthographicCamera(-10.5, 10.5, 17.85, -17.85, 0.1, 110);
import { winter } from "./winter.js";
const snow = winter(scene);
const renderer = new T.WebGLRenderer({
  canvas: document.querySelector("#world"),
  antialias: true,
  alpha: false,
});
renderer.setSize(800, 1360, false);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = T.PCFShadowMap;
const sun = new T.DirectionalLight(0xffefd6, 2.05);
sun.position.set(-11, 21, 8);
sun.castShadow = true;
Object.assign(sun.shadow.camera, {
  left: -22,
  right: 22,
  top: 22,
  bottom: -22,
  far: 65,
});
sun.shadow.mapSize.set(1024, 1024);
sun.shadow.normalBias = 0.04;
sun.shadow.bias = -0.0003;
const sky = new T.HemisphereLight(0xfffaff, 0xffd5ec, 1.85);
scene.add(sun, sky);
scene.background = new T.Color(0x86cfa1);
const departing = [],
  terrains = [],
  models = new Map(),
  moving = new Map();
function prefab(key, create) {
  if (!models.has(key)) models.set(key, create());
  return models.get(key).clone();
}
function place(o, x, z, rotation = 0) {
  o.position.set(x, 0, z);
  o.rotation.y = rotation;
  scene.add(o);
  return o;
}
const gateTick = fort(T, scene, height);
const coinTick = spoils(T, scene),
  gunTick = arsenal(T, scene);
const windowLight = new T.PointLight(0xffaa4a, 0, 10, 1.3);
windowLight.position.set(0, 4.7, -5.7);
scene.add(windowLight);
const torch = new T.PointLight(0xffcc66, 0, 6, 1.3);
scene.add(torch);
const moon = new T.Color(0x779ef9),
  dusk = new T.Color(0xff975e);
const tickAmbience = ambience(T, scene);
const keep = place(building(T, 0, 1), 0, -8, -0.4);
const houses = [
  [-5, -9, 2],
  [5, -10, 3],
  [6, -5, 2],
  [-5, -5.7, 2],
  [-2, -13, 2],
  [2, -13, 2],
].map(([x, z, k]) =>
  place(
    prefab("h" + k, () => building(T, k, 1)),
    x,
    z,
    x > 0 ? -0.55 : 0.52,
  ),
);
const rotor = houses[1].getObjectByName("rotor");
let hero = place(actor(T, 5, undefined, B.outfits[0]), 0, 1),
  costume = 0;
const ring = place(
  new T.Mesh(
    new T.RingGeometry(1, 1.09, 48),
    new T.MeshBasicMaterial({ color: 0xfffa99, side: T.DoubleSide }),
  ),
  0,
  0,
);
ring.rotation.x = -Math.PI / 2;
const v = new T.Vector3();
export function screen(x, y, h = 0) {
  v.set(x, h + height(x, y, mapIndex), y).project(camera);
  return { x: (1 + v.x) * 200, y: (1 - v.y) * 340 };
}
export function ground(x, y) {
  v.set(x / 200 - 1, 1 - y / 340, 0).unproject(camera);
  const dir = camera.getWorldDirection(new T.Vector3());
  v.addScaledVector(dir, -v.y / dir.y);
  const base = v.z;
  for (let i = 0; i < 5; i++)
    v.z = base + (height(v.x, v.z, mapIndex) * dir.z) / dir.y;
  return { x: v.x, y: v.z };
}
let cx = 0,
  cz = 0,
  zoom = 1;
export function render(
  {
    heroPos: p,
    enemies,
    pads,
    season,
    map,
    duel,
    holiday,
    state,
    time,
    ice,
    shake,
    wave,
    levels,
    outfit,
    coins,
    night,
    bolts,
    simTime,
    age,
    gate,
  },
  dt,
) {
  if (!terrains[map] && terrains.filter(Boolean).length >= 4) {
    const id = terrains.findIndex((g, i) => g && i >= 3 && !g.visible);
    if (id >= 0) {
      const old = terrains[id];
      scene.remove(old);
      old.traverse((o) => {
        o.geometry?.dispose();
        o.material?.dispose?.();
      });
      delete terrains[id];
    }
  }
  if (!terrains[map])
    terrains[map] = terrain(T, scene, season, routes[map], map);
  mapIndex = season;
  terrains.forEach((g, i) => (g.visible = i === map));
  if (rotor) rotor.rotation.z = time * 0.8;
  const home = ["home", "town", "book", "closet", "atlas", "forge"].includes(
      state,
    ),
    k = 1 - Math.exp(-dt * 5);
  if (costume !== outfit) {
    scene.remove(hero);
    costume = outfit;
    hero = place(actor(T, 5, undefined, B.outfits[outfit]), 0, 1);
  }
  snow(time, holiday || home, season);
  tickAmbience(time, season, home, wave);
  if (home) night = 0;
  terrains[map].userData.tick?.(time, night);
  terrains[map].userData.portals?.forEach(({ group, from }, i) => {
    group.visible = !home && wave >= from;
    group.children[0].rotation.z = time * (i % 2 ? 1 : -1);
    group.scale.setScalar(1 + Math.sin(time * 5) * 0.05);
  });
  gateTick(home ? null : gate, time, season);
  coinTick(coins, simTime, season, height);
  gunTick(pads, bolts, time, season, height);
  keep.position.y = height(0, -8, season);
  sky.color.set(ice ? 0x80eaff : season === 2 ? 0xc1bdff : 0xfffaff);
  sun.color.set(season === 1 ? 0xffc887 : season === 2 ? 0xa9d0ff : 0xffefd6);
  sky.color.lerp(moon, night * 0.78);
  sun.color.lerp(dusk, Math.sin(night * Math.PI) * 0.78).lerp(moon, night);
  sun.intensity = 2.1 - night * 0.95;
  sky.intensity = 1.8 - night * 0.64;
  sun.position.x = -11 + night * 21;
  windowLight.intensity = night * 28;
  torch.intensity = night * 9;
  torch.position.set(p.x, height(p.x, p.y, season) + 2, p.y);
  houses.forEach((o, i) => {
    const visible =
      i < (home ? 6 : B.homes[wave - 1] + levels.filter(Boolean).length);
    if (visible && !o.visible) o.userData.grow = time;
    o.visible = visible;
    o.position.y = height(o.position.x, o.position.z, season);
    const t = Math.min(1, (time - (o.userData.grow ?? -3)) * 0.97);
    o.scale.setScalar(1 - Math.cos(t * 10) * (1 - t) ** 3);
  });
  cx += ((home ? 0 : p.x * 0.21) - cx) * k;
  cz += ((home ? -4 : p.y * 0.25 - 0.4) - cz) * k;
  zoom += ((home ? 1.54 : duel ? 1.27 : wave <= 2 ? 1.045 : 0.985) - zoom) * k;
  camera.zoom = zoom;
  camera.updateProjectionMatrix();
  camera.position.set(cx + shake * (Math.random() - 0.5) * 0.045, 40, cz + 31);
  camera.lookAt(cx, 0, cz);
  camera.updateMatrixWorld();
  hero.position.set(
    home ? 0 : p.x,
    (p.jump || 0) +
      0.1 +
      Math.abs(Math.sin(time * (p.walk ? 13 : 3))) * (p.walk ? 0.32 : 0.08),
    state === "closet" ? -4.7 : home ? -0.55 : p.y,
  );
  hero.position.y += height(hero.position.x, hero.position.z, season);

  const angle =
    state === "closet"
      ? Math.sin(time * 0.95) * 0.23
      : home
        ? Math.sin(time) * 0.24
        : p.angle;
  hero.rotation.y +=
    Math.atan2(
      Math.sin(angle - hero.rotation.y),
      Math.cos(angle - hero.rotation.y),
    ) *
    (1 - Math.exp(-dt * 17));
  hero.rotation.x = state === "closet" ? -0.47 : 0;
  animateActor(hero, 5, time, !home && p.walk, home ? 0 : p.cast || 0, 0, home);
  hero.scale.setScalar(state === "closet" ? 3.53 : home ? 2.9 : 1.55);
  ring.position.set(p.x, height(p.x, p.y, season) + 0.07, p.y);
  ring.visible = !home;
  const live = new Set();
  for (const m of enemies) {
    live.add(m);
    if (!moving.has(m))
      moving.set(
        m,
        place(
          prefab(
            "a" +
              m.type +
              (m.native ? "native" + map : "") +
              (m.type === 3 ? (holiday ? "gift" : map) : ""),
            () =>
              actor(
                T,
                m.type,
                !m.native && m.type !== 3
                  ? undefined
                  : holiday
                    ? "#df1847"
                    : map >= 3
                      ? A.worlds[(map - 3) % A.worlds.length][2]
                      : B.bossColors[season],
              ),
          ),
          m.x,
          m.y,
        ),
      );
    const o = moving.get(m),
      bob = Math.abs(Math.sin(time * (ice ? 2 : 9) + m.phase));
    o.position.set(
      m.x,
      height(m.x, m.y, season) + (m.type === 1 ? 0.55 : 0) + bob * 0.19,
      m.y,
    );
    o.rotation.y = m.angle;
    o.rotation.z = (bob - 0.5) * 0.22;
    animateActor(o, m.type, time * (ice ? 0.3 : 1), true, 0, m.flash, false);
    const s = m.r * 1.8 * Math.min(1, (simTime - m.born) * 4 + 0.08);
    o.scale.set(
      s * (1 + 0.2 * m.flash),
      s * (0.95 + 0.12 * bob - 0.3 * m.flash),
      s,
    );
  }
  for (const a of pads)
    if (a.level) {
      live.add(a);
      if (!moving.has(a) || moving.get(a).userData.rank !== a.level) {
        if (moving.has(a)) {
          scene.remove(moving.get(a));
        }
        const o = place(
          prefab("t" + a.level, () => building(T, 1, a.level)),
          a.x,
          a.y,
        );
        o.getObjectByName("orb").visible = false;
        o.userData.rank = a.level;
        moving.set(a, o);
      }
      const tower = moving.get(a),
        t = Math.min(1, (time - a.born) * 2.5),
        scale = 1 - Math.cos(t * 9) * (1 - t) ** 3;
      tower.scale.set(1 + 0.15 * (1 - scale), scale, 1 + 0.15 * (1 - scale));
      tower.position.y = height(a.x, a.y, season);
    }
  for (const [key, o] of moving)
    if (!live.has(key)) {
      if (key.hp <= 0 && !home)
        departing.push({
          o,
          y: o.position.y,
          s: o.scale.x,
          start: time,
          tilt: key.offset >= 0 ? 1 : -1,
        });
      else scene.remove(o);
      moving.delete(key);
    }
  for (let i = departing.length - 1; i >= 0; i--) {
    const { o, y, s, start, tilt } = departing[i],
      u = (time - start) / 0.34;
    if (home || u >= 1) {
      scene.remove(o);
      departing.splice(i, 1);
      continue;
    }
    o.position.y = y + Math.sin(u * Math.PI) * 1.3;
    o.rotation.z = tilt * u * 4;
    o.scale.setScalar(s * (1 - u * u));
  }
  renderer.render(scene, camera);
}
