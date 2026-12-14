import * as T from "three";
import B from "./balance.json";
export const routes = B.routes.map(
  (points) =>
    new T.CatmullRomCurve3(points.map(([x, z]) => new T.Vector3(x, 0, z))),
);
// Each spur owns its approach. At the junction all travelers share a gate and a goal.
import A from "./atlas.json";
for (const [i, [, , , s, points]] of A.worlds.entries()) {
  const route = [
    [-14, 9],
    [-8, 10],
  ];
  for (let j = 0; j < points.length; j += 2) route.push(points.slice(j, j + 2));
  route.push([0, -7]);
  routes.push(
    new T.CatmullRomCurve3(route.map(([x, z]) => new T.Vector3(x, 0, z))),
  );
}

export const lanes = routes
  .map((trunk, region) =>
    (region < 3 ? B.spurs[region] : B.spurs[1 + (region % 2)]).map((p) =>
      region < 3 ? p : { ...p, from: 1 },
    ),
  )
  .map((paths, region) =>
    paths.map(({ points, join, from }) => {
      const trunk = routes[region];
      const end = trunk.getPointAt(join);
      const branch = new T.CatmullRomCurve3([
        ...points.map(([x, z]) => new T.Vector3(x, 0, z)),
        end,
      ]);
      return {
        from,
        join,
        branch,
        getPointAt: (u) =>
          u < join ? branch.getPointAt(u / join) : trunk.getPointAt(u),
        getTangentAt: (u) =>
          u < join ? branch.getTangentAt(u / join) : trunk.getTangentAt(u),
        meters: (u) =>
          u < join ? branch.getLength() / join : trunk.getLength(),
      };
    }),
  );
