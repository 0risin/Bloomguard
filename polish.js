import B from "./balance.json";
export function icon(name) {
  const art = {
    frost:
      '<g stroke="#e5ffff" stroke-width="3.3" stroke-linecap="round" fill="none">' +
      [0, 60, 120]
        .map(
          (a) =>
            '<path transform="rotate(' +
            a +
            ' 24 24)" d="M24 3V45 M18 7L24 13 30 7 M18 41L24 35 30 41"/>',
        )
        .join("") +
      '</g><path fill="#55c9ff" stroke="white" stroke-width="2" d="M24 16L31 24 24 32 17 24Z"/>',
    dash: '<path fill="#ffef82" stroke="#fffeda" stroke-width="2" d="M31 3L10 26H21L15 45 39 18H27Z"/><path stroke="white" stroke-width="3" stroke-linecap="round" d="M6 17H14M3 23H7M5 31H13"/>',
    nova: '<path fill="#ffcf54" stroke="#fff1b1" stroke-width="2" d="M24 2L29 16 42 8 34 21 47 26 33 30 39 42 27 35 20 47 17 33 3 39 12 26 1 19 17 18Z"/><path fill="white" d="M24 12L27 22 36 25 26 28 22 37 20 27 12 23 22 21Z"/>',
  };
  return '<svg viewBox="0 0 48 48">' + art[name] + "</svg>";
}
function star(c, x, y, r, color, rot) {
  c.fillStyle = color;
  c.beginPath();
  for (let n = 0; n < 8; n++) {
    const a = rot + (n * Math.PI) / 4,
      d = n % 2 ? r * 0.29 : r;
    c.lineTo(x + d * Math.cos(a), y + d * Math.sin(a));
  }
  c.closePath();
  c.fill();
}
export function paint(
  c,
  screen,
  {
    time,
    ice,
    age,
    deck,
    heroPos: p,
    damageFlash,
    curse,
    enemies,
    round,
    flight,
    chain,
    combo,
    rush,
  },
  label,
) {
  c.save();
  const vignette = c.createRadialGradient(200, 340, 175, 200, 340, 380);
  vignette.addColorStop(0, "#00000000");
  vignette.addColorStop(
    1,
    damageFlash ? "#ff3657ac" : ice ? "#69ebffb0" : "#11204a55",
  );
  c.fillStyle = vignette;
  c.fillRect(0, 0, 400, 680);
  for (let i = 0; i < deck[6]; i++) {
    const phase = time * 3 + i * Math.PI;
    const { x, y } = screen(
      p.x + Math.cos(phase) * 1.4,
      p.y + Math.sin(phase) * 1.4,
      1.5,
    );
    c.shadowBlur = 16;
    c.shadowColor = "#ffe25b";
    star(c, x, y, 10, "#ffc035", time);
    star(c, x, y, 6, "white", time);
    c.shadowBlur = 0;
  }
  const h = screen(p.x, p.y, 1);
  if (rush || flight)
    for (let i = 0; i < 6; i++)
      star(
        c,
        h.x + 21 * Math.sin(time * 6 + i),
        h.y + 16 * Math.cos(time * 6 + i),
        6,
        "#fff479",
        time,
      );
  if (curse) {
    const u = 1 - curse.life / B.curseWindup,
      { x, y } = screen(curse.x, curse.y);
    c.lineWidth = 4;
    c.strokeStyle = "#ffdf98";
    c.beginPath();
    c.ellipse(x, y, 42 * u, 34 * u, 0, 0, Math.PI * 2);
    c.stroke();
  }
  for (const m of enemies) {
    const { x, y } = screen(m.x, m.y, 0.65);
    if (m.special)
      label(
        x,
        y - 22,
        {
          medic: "+",
          shell: "◆",
          hex: "☽",
          wing: "➤",
          ram: "♜",
          sniper: "◎",
          shade: "◉",
          banner: "⚑",
        }[m.special],
        {
          medic: "#86ff82",
          shell: "#ffeeaa",
          hex: "#ed97ff",
          wing: "#b8ffff",
          ram: "#ffb347",
          sniper: "#ff8091",
          shade: "#d299ff",
          banner: "#f6e376",
        }[m.special],
      );
    if (m.trait === "ward") {
      c.beginPath();
      c.arc(x, y, 17 * m.r + 5, 0, 7);
      c.fillStyle = "#73ffff55";
      c.fill();
      c.strokeStyle = "#dbffff";
      c.lineWidth = 1.6;
      c.stroke();
    }
    if (m.trait === "split") label(x, y - 16, "÷", "#c8ff6d");
    if (m.trait === "haste" && m.progress > 0.5)
      star(c, x, y + 9, 8, "#ffc656", time * 4);
    if (ice || age < m.chilled) star(c, x - 7, y, 7, "#affaff", time);
    if (m.type === 3 && m.x > B.entryX) {
      c.fillStyle = "#321e43";
      c.beginPath();
      c.roundRect(86, 78, 228, 27, 12);
      c.fill();
      c.fillStyle = "#ba3866";
      c.beginPath();
      c.roundRect(89, 81, Math.max(1, (222 * m.hp) / m.max), 21, 9);
      c.fill();
      label(200, 97, "♛ " + round.bossName, "#fff3bc");
    }
  }
  if (combo > 1 && chain > 0) {
    c.fillStyle = "#ffdf68";
    c.fillRect(159, 588, (82 * chain) / B.comboTime, 3);
  }
  c.restore();
}
