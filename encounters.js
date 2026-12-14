import data from "./encounters.json" with { type: "json" };

// Rows read across the road. Dots reserve empty lanes, so alternating
// ".ss" and "ss." creates a weave. A beat counts from this row to the next.
export function encounter(wave) {
  const { title, tip, bossName = "", beat, rows } = data.waves[wave - 1];
  const groups = rows.map(([row, beats = 1]) => {
    const lanes = data.offsets[row.length];
    const units = [];
    for (const [lane, glyph] of [...row].entries()) {
      if (glyph === ".") continue;
      const [type, speed, hp, scale, trait = ""] = data.legend[glyph];
      units.push({ type, offset: lanes[lane], speed, hp, scale, trait });
    }
    return { delay: beats * beat, units };
  });
  return { title, tip, groups, bossName };
}
