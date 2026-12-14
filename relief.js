function ease(t) {
  if (t <= 0) return 0;
  if (t >= 1) return 1;
  return t * t * (3 - 2 * t);
}
// Road and village are connected by a wide ramp; the adjoining escarpment
// narrows to a sharp nose above the river. Heights include bridge decks.
export function rim(x, season) {
  return season === 0
    ? 7.55 + 0.53 * x + 0.34 * Math.sin(1.48 * x)
    : season === 1
      ? 5.65 - 0.064 * x + 0.32 * Math.cos(x * 1.6)
      : 5.85 + 0.22 * x + 0.4 * Math.sin(x * 1.15);
}
export function height(x, z, season = 0) {
  if (z <= -3) return 2.4;
  if (z >= 9) return 0;
  const cliff = ease((rim(x, season) - z) * 1.95 + 0.5);
  const edge =
    season === 1
      ? ease((Math.abs(x - 0.35) - 3.4) / 1.8)
      : ease((0.55 - x) / 1.25);
  const ramp = ease((7.5 - z) / 9.6);
  return 2.4 * (ramp + (cliff - ramp) * edge);
}
