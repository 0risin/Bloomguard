import * as T from "three";
import B from "./balance.json";
export const routes = B.routes.map(
  (points) =>
    new T.CatmullRomCurve3(points.map(([x, z]) => new T.Vector3(x, 0, z))),
);
// Each spur owns its approach. At the junction all travelers share a gate and a goal.
import A from "./atlas.json";
import { road, F } from "./frontier.js";
for (let variant = 0; variant < F.paths.length; variant++)
  for (let world = 0; world < A.worlds.length; world++) {
    routes.push(
      new T.CatmullRomCurve3(
        road(world, variant).map(([x, z]) => new T.Vector3(x, 0, z)),
      ),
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
