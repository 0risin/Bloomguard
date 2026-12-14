import * as T from "three";
import B from "./balance.json";
export const routes = B.routes.map(
  (points) =>
    new T.CatmullRomCurve3(points.map(([x, z]) => new T.Vector3(x, 0, z))),
);
// Each spur owns its approach. At the junction all travelers share a gate and a goal.
export const lanes = B.spurs.map((paths, region) =>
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
      meters: (u) => (u < join ? branch.getLength() / join : trunk.getLength()),
    };
  }),
);
