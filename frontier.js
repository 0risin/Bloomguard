import F from "./frontier.json" with { type: "json" };
import A from "./atlas.json" with { type: "json" };
export { F };
export const worldOf = (map) => (map - 3) % A.worlds.length;
export function road(world, variant) {
  const [flip, dx, dz] = F.paths[variant],
    points = A.worlds[world][4];
  const path = [
    [-14, 9],
    [-8, 10],
  ];
  for (let j = 0; j < points.length; j += 2) {
    const x = points[j],
      z = points[j + 1],
      step = j / 2;
    path.push([
      Math.min(
        7,
        Math.max(-7, (flip && step > 0 ? -x : x) + dx * Math.sin(step * 1.7)),
      ),
      Math.min(13, Math.max(-3, z + dz * Math.cos(step * 2))),
    ]);
  }
  return [...path, [0, -7]];
}
export function chart(layout) {
  const path = road(layout.world, layout.variant);
  return `<svg viewBox="-11 -10 22 26" class="chart" aria-label="Island route"><polyline points="${path.map((p) => p.join(",")).join(" ")}" fill="none" stroke="#ffe6aa" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.25"/><circle cx="-8" cy="10" r="1.4" fill="#ff6379"/><path d="M-2 -6v-3l2 1 2-1v3z" fill="#6ffff2"/></svg>`;
}
export function raid(round, run, wave, roll) {
  if (wave < F.startWave) return;
  const mode =
    (run.node + wave + Math.floor(roll() * F.raiders.length)) %
    F.raiders.length;
  const [special, type, hp, speed, tip] = F.raiders[mode];
  round.tip = tip;
  round.groups.forEach((g, i) => {
    if (i % F.raidEvery !== 1) return;
    g.units.push({
      special,
      type,
      hp: hp * (1 + run.node * F.raidGrowth),
      speed,
      offset: roll() > 0.5 ? 0.85 : -0.85,
      scale: 1.35,
      trait: "",
      elite: true,
    });
  });
}
export function council(save, btn, row) {
  return (
    F.plots
      .map(([name, desc, icon, base, cap], i) => {
        const n = save.plots[i],
          cost = base * (n + 1);
        return row(
          "plot" + i,
          [name + " " + n, n && i < 2 ? "+18% outpost power" : desc, icon],
          n === cap ? "MAX" : "●" + cost,
          n >= cap || save.coins < cost,
        );
      })
      .join("") + btn("town", "Village")
  );
}
