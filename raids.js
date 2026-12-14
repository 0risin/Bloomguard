import B from "./balance.json";
const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
function step(m, target, amount) {
  const dx = target.x - m.x,
    dz = target.y - m.y,
    d = Math.hypot(dx, dz);
  if (d < 0.001) return;
  m.angle = Math.atan2(dx, dz);
  m.x += dx * Math.min(1, amount / d);
  m.y += dz * Math.min(1, amount / d);
}
export function march(m, dt, env) {
  const { age, path, length, hero, pads, move, damage, flight, bloom, stats } =
    env;
  const takeOff = m.type === 1 || m.type === 4;
  if (!m.role && takeOff && m.progress > B.breakAway && m.progress < 0.5) {
    const towers = pads
      .filter((p) => p.level && !(p.jam > age))
      .sort((a, b) => distance(m, a) - distance(m, b));
    m.prey = m.type === 4 && towers.length ? towers[0] : hero;
    m.role = m.prey === hero ? "hunt" : "raid";
    m.until = age + B.huntTime;
    stats.flanks++;
  }
  if (m.role === "hunt" || m.role === "raid") {
    const goal = m.prey,
      raid = m.role === "raid";
    if (m.windup) {
      if (age >= m.windup) {
        if (raid) {
          goal.jam = age + (env.jamTime ?? B.jamTime);
          bloom(goal, "Jammed!", "#ff8b95");
          sound.play("alarm");
          stats.jams++;
        } else if (!flight && distance(goal, m) < B.bite) {
          damage(1);
          bloom(goal, "Ouch!", "#ffa5b7");
        } else {
          stats.dodges++;
          bloom(m, "Miss!", "#bdfaff");
        }
        m.windup = null;
        m.role = "return";
      }
    } else if (distance(goal, m) < B.bite * 0.78) {
      m.windup = age + B.snap;
      sound.play("warning");
    } else if (age > m.until) m.role = "return";
    else step(m, goal, move * B.huntSpeed);
    return;
  }
  if (m.role === "return") {
    const v = path.getPointAt(Math.min(0.96, m.progress + B.skip));
    const goal = { x: v.x, y: v.z };
    step(m, goal, move * B.huntSpeed);
    if (distance(m, goal) < 0.36) {
      m.role = "march";
      m.progress = Math.min(0.96, m.progress + B.skip);
    }
    return;
  }
  if (m.role === "breach") {
    const nearest = pads
      .filter((a) => a.level && !(a.jam > age))
      .sort((a, b) => distance(m, a) - distance(m, b))[0];
    const goal = nearest || { x: 0, y: -7 };
    if (nearest && distance(m, goal) < B.bite) {
      m.prey = goal;
      m.role = "raid";
      m.until = age + B.huntTime;
    } else if (!nearest && distance(m, goal) < 1) m.progress = 1;
    else {
      step(m, goal, move);
      m.progress = Math.min(0.94, m.progress + move / length);
    }
    return;
  }
  m.progress += move / length;
  const u = Math.min(1, m.progress),
    v = path.getPointAt(u),
    t = path.getTangentAt(u);
  const drift = m.offset + Math.sin(age * 2.7 + m.phase) * 0.34;
  const goal = { x: v.x + t.z * drift, y: v.z - t.x * drift };
  if (m.x === undefined || distance(m, goal) > 4) {
    m.x = goal.x;
    m.y = goal.y;
  } else step(m, goal, move * 1.6);
  m.angle = Math.atan2(t.x, t.z);
}
// Short-range avoidance keeps the packed attackers from occupying identical points.
export function separate(crowd, dt) {
  for (let i = 0; i < crowd.length; i++) {
    const a = crowd[i];
    if (a.hp <= 0 || a.windup) continue;
    for (let j = 0; j < i; j++) {
      const b = crowd[j],
        dx = a.x - b.x,
        dy = a.y - b.y,
        limit = (a.r + b.r) * 0.83;
      if (Math.abs(dx) >= limit || Math.abs(dy) >= limit) continue;
      const d = Math.hypot(dx, dy) || 0.01;
      if (d >= limit) continue;
      const f = ((limit - d) * Math.min(0.5, dt * 8)) / d;
      a.x += dx * f;
      a.y += dy * f;
      if (!b.windup) {
        b.x -= dx * f;
        b.y -= dy * f;
      }
    }
  }
}
