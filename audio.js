// Bloomguard • original score and Foley, rendered on the Web Audio clock.
import trails from "./trails.json" with { type: "json" };
window.sound = (() => {
  // Eight eighth notes per measure. A zero leaves space for the trailing note.
  const chords = {
    F: [41, 57, 60, 64, 65],
    C: [36, 55, 60, 64, 67],
    E: [40, 55, 60, 64, 67],
    Dm: [38, 53, 57, 60, 64],
    Bb: [34, 53, 58, 62, 65],
    Gm: [43, 55, 58, 62, 65],
    Am: [45, 57, 60, 64, 67],
    A7: [33, 52, 57, 61, 67],
  };
  const songs = [
    {
      // Clover Vale • lilting flute
      tempo: 118,
      swing: 0.14,
      voice: "flute",
      arp: [1, 2, 3, 2, 4, 2, 3, 2],
      bars: [
        ["F", 72, 0, 69, 72, 76, 0, 77, 0],
        ["E", 79, 0, 76, 0, 72, 0, 67, 0],
        ["Dm", 69, 0, 72, 0, 76, 77, 76, 72],
        ["Bb", 74, 0, 0, 0, 70, 0, 69, 0],
        ["Gm", 67, 0, 70, 74, 77, 0, 74, 0],
        ["Am", 76, 0, 72, 0, 69, 0, 72, 0],
        ["Bb", 74, 0, 77, 0, 81, 0, 79, 77],
        ["C", 76, 0, 0, 72, 67, 0, 69, 70],
      ],
    },
    {
      // Amber Wilds • syncopated wood mallets
      tempo: 128,
      swing: 0.03,
      voice: "wood",
      arp: [1, 3, 4, 2, 3, 1, 2, 4],
      bars: [
        ["Dm", 69, 69, 0, 74, 0, 77, 76, 74],
        ["Bb", 70, 0, 70, 0, 0, 74, 77, 0],
        ["F", 72, 72, 0, 77, 0, 81, 79, 77],
        ["C", 76, 0, 0, 72, 0, 67, 0, 72],
        ["Gm", 70, 70, 0, 74, 0, 79, 77, 74],
        ["Dm", 77, 0, 76, 74, 0, 69, 74, 0],
        ["Bb", 70, 0, 77, 0, 74, 0, 70, 0],
        ["A7", 69, 0, 0, 64, 69, 73, 76, 73],
      ],
    },
    {
      // Moonrise Wood • suspended glass chimes
      tempo: 112,
      swing: 0.08,
      voice: "glass",
      arp: [1, 4, 3, 2, 1, 3, 4, 2],
      bars: [
        ["Bb", 77, 0, 0, 76, 77, 0, 81, 0],
        ["Am", 79, 0, 0, 0, 76, 0, 72, 0],
        ["Gm", 74, 0, 0, 70, 0, 74, 77, 0],
        ["F", 76, 0, 72, 0, 0, 0, 0, 69],
        ["Bb", 70, 0, 0, 72, 74, 0, 77, 0],
        ["C", 79, 0, 0, 76, 0, 79, 84, 0],
        ["Dm", 81, 0, 77, 0, 76, 0, 74, 0],
        ["C", 72, 0, 0, 0, 0, 70, 69, 67],
      ],
    },
  ];
  const bossSong = {
    tempo: 140,
    swing: 0.015,
    voice: "horn",
    arp: [1, 2, 1, 3, 1, 4, 3, 2],
    bars: [
      ["Dm", 74, 74, 0, 69, 77, 0, 76, 74],
      ["Bb", 70, 0, 74, 77, 82, 0, 81, 77],
      ["Gm", 79, 0, 74, 79, 82, 81, 79, 77],
      ["A7", 76, 0, 73, 69, 81, 0, 79, 76],
      ["Dm", 74, 0, 0, 69, 0, 74, 76, 77],
      ["F", 81, 0, 0, 77, 0, 72, 76, 77],
      ["Bb", 82, 0, 81, 0, 77, 74, 70, 0],
      ["A7", 69, 0, 73, 0, 76, 0, 73, 69],
    ],
  };
  const limits = {
    shot: 0.095,
    hit: 0.082,
    pop: 0.079,
    coin: 0.16,
    hurt: 0.2,
    tap: 0.06,
    warning: 0.62,
    land: 0.17,
    dash: 0.15,
    rush: 0.55,
    build: 0.21,
    chest: 0.45,
    arc: 0.15,
    crystal: 0.17,
    ember: 0.2,
    pulse: 0.22,
    drop: 0.12,
    scoop: 0.084,
    portal: 0.58,
    repair: 0.38,
    alarm: 0.72,
  };
  const cues = {
    coin: [0.063, 0.075, 81, 86],
    choose: [0.068, 0.11, 69, 74, 77],
    upgrade: [0.088, 0.118, 65, 69, 72, 77, 81],
    wave: [0.116, 0.122, 65, 72, 77],
    chest: [0.078, 0.113, 0, 0, 60, 65, 69, 72, 77, 0, 81, 84],
    win: [0.114, 0.132, 65, 69, 72, 77, 0, 76, 77, 81, 84],
    lose: [0.218, 0.122, 74, 72, 69, 65, 64, 62],
    rush: [0.047, 0.096, 57, 60, 65, 69, 72, 77, 81],
    nova: [0.046, 0.118, 53, 60, 65, 69, 72, 77, 81, 84],
    freeze: [0.061, 0.076, 89, 84, 81, 77, 72, 69, 65],
    build: [0.086, 0.096, 0, 0, 0, 65, 72, 77],
  };
  const pentatonic = [53, 57, 60, 62, 65, 69, 72, 74, 77, 81, 77, 74];
  let ctx,
    master,
    music,
    melody,
    effects,
    noise,
    voices,
    muted = false,
    state = "menu",
    region = 0,
    step = 0,
    next = 0,
    intensityUntil = 0,
    variation = 0;
  const last = Object.create(null);
  const hz = (key) => 440 * 2 ** ((key - 69) / 12);
  function gain(dest, value) {
    const node = ctx.createGain();
    node.gain.value = value;
    node.connect(dest);
    return node;
  }
  function fade(node, value) {
    node.gain.setTargetAtTime(value, ctx.currentTime, 0.015);
  }
  function tone(dest, t, f, d, v, wave = "sine", end = f, attack = 0.005) {
    const env = gain(dest, 0);
    const air = wave === "noise";
    const src = air ? ctx.createBufferSource() : ctx.createOscillator();
    let pitch;
    if (air) {
      src.buffer = noise;
      const filter = ctx.createBiquadFilter();
      filter.type = "bandpass";
      filter.Q.value = 1.25;
      pitch = filter.frequency;
      src.connect(filter).connect(env);
    } else {
      if (voices[wave]) src.setPeriodicWave(voices[wave]);
      else src.type = wave;
      pitch = src.frequency;
      src.connect(env);
    }
    pitch.setValueAtTime(f, t);
    if (f !== end)
      pitch.exponentialRampToValueAtTime(end, t + Math.min(d * 0.55, 0.18));
    env.gain.setValueAtTime(0, t);
    env.gain.linearRampToValueAtTime(v, t + attack);
    env.gain.exponentialRampToValueAtTime(0.0001, t + d);
    src.start(t, air ? Math.random() * 0.5 : 0);
    src.stop(t + d + 0.006);
  }
  function bell(dest, t, n, v, d) {
    const f = hz(n);
    tone(dest, t, f, d, v);
    tone(dest, t, f * 2.008, d * 0.39, v * 0.215, "triangle");
  }
  function lead(t, n, v, voice) {
    const f = hz(n);
    if (voice === "glass") return bell(melody, t, n, v, 1.35);
    if (voice === "wood") {
      tone(melody, t, f, 0.59, v * 1.28, "wood");
      tone(melody, t, f * 2.67, 0.094, v * 0.24);
      return;
    }
    tone(melody, t, f * 0.985, 0.86, v, voice, f, 0.03);
    tone(melody, t + 0.01, f * 1.004, 0.69, v * 0.22, "sine", f * 1.008, 0.075);
  }
  function drums(t, i, fill, hot, boss, dt) {
    if (i === 0 || i === 4 || ((boss || hot) && i === 3) || (boss && i === 7)) {
      tone(music, t, 161, 0.245, 0.21, "wood", 46);
      tone(music, t, 1060, 0.042, 0.083, "noise", 255);
    }
    if (i === 2 || i === 6) {
      tone(music, t, 1980, 0.19, 0.115, "noise", 1080);
      tone(music, t + 0.012, 238, 0.116, 0.084, "triangle", 150);
    }
    if (i % 2 || hot)
      tone(
        music,
        t,
        6100,
        i === 7 ? 0.13 : 0.074,
        i % 2 ? 0.048 : 0.022,
        "noise",
        4220,
      );
    if (fill && i >= 6) {
      for (const half of [0, 0.5])
        tone(
          music,
          t + dt * half,
          230 - (i - 6 + half) * 60,
          0.21,
          0.128,
          "wood",
          79,
        );
    } else if (region === 1 && (i === 1 || i === 5)) {
      tone(music, t, 510, 0.118, 0.074, "wood", 437);
    }
  }
  let theme = null;
  function biome(index) {
    const row = trails.worlds[index];
    if (row === theme) return;
    theme = row;
    step = 0;
  }
  function beat(t, dt, song) {
    const boss = state === "boss",
      quiet = state === "menu";
    const bar = Math.floor(step / 8),
      i = step % 8;
    const row = song.bars[bar % song.bars.length],
      chord = chords[row[0]];
    const hot = t < intensityUntil,
      alternate = (Math.floor(bar / 8) + variation) % 2;
    if (!i || i === 4 || (boss && i % 2 === 0) || (hot && i === 7))
      tone(
        music,
        t,
        hz(chord[0] + (i === 4 ? 7 : 0)),
        quiet ? 1.52 : 0.72,
        0.149,
        "wood",
      );
    if (!quiet || i % 2) {
      const arp = boss && bar >= 4 ? songs[region].arp : song.arp;
      tone(melody, t, hz(chord[arp[i]]), 0.66, 0.059, "triangle");
    }
    // Alternate lead and answering phrases on successive waves.
    if (!i && (quiet || region === 2 || alternate)) {
      for (const n of chord.slice(1, 4))
        tone(melody, t, hz(n), 2.65, 0.029, "flute", hz(n) * 1.004, 0.24);
    }
    if (theme && bar % 2 === 0) {
      const note = theme[10][i];
      if (note) lead(t, note - (boss ? 12 : 0), quiet ? 0.068 : 0.09, theme[9]);
    } else if (row[i + 1] && (!quiet || i % 2 === 0 || bar % 2)) {
      const answer = alternate && bar % 2;
      lead(
        t,
        row[i + 1] - (answer ? 12 : 0),
        quiet ? 0.068 : 0.089,
        answer ? "wood" : song.voice,
      );
    }
    if (!quiet) drums(t, i, bar % 4 === 3, hot, boss, dt);
    step++;
  }
  function tick() {
    if (
      muted ||
      document.hidden ||
      state === "pause" ||
      ctx.state !== "running"
    )
      return;
    const song = state === "boss" ? bossSong : songs[region];
    const dt =
      30 /
      (theme
        ? theme[8] * (state === "menu" ? 0.8 : state === "boss" ? 1.15 : 1)
        : state === "menu"
          ? 88
          : song.tempo);
    const now = ctx.currentTime;
    next = Math.max(next, now + 0.004);
    while (next < now + 0.145) {
      const wait = dt * (step % 2 ? 1 - song.swing : 1 + song.swing);
      beat(next, dt, song);
      next += wait;
    }
  }
  function active() {
    return !!ctx && ctx.state === "running" && !muted;
  }
  function wake() {
    if (!ctx || muted || document.hidden) return;
    if (ctx.state !== "running") ctx.resume().catch(() => {});
  }
  function init() {
    const Audio = window.AudioContext || window.webkitAudioContext;
    if (!Audio) return;
    if (!ctx) {
      try {
        if (navigator.audioSession) navigator.audioSession.type = "playback";
      } catch {}
      try {
        ctx = new Audio();
      } catch {
        return;
      }
      // Leave headroom for several cues firing on a single frame.
      const safety = ctx.createWaveShaper();
      safety.curve = Float32Array.from(
        { length: 2049 },
        (_, i) => 0.94 * Math.tanh(i / 1024 - 1),
      );
      safety.connect(ctx.destination);
      const limiter = ctx.createDynamicsCompressor();
      limiter.threshold.value = -14;
      limiter.knee.value = 9;
      limiter.ratio.value = 5;
      limiter.attack.value = 0.003;
      limiter.release.value = 0.15;
      limiter.connect(safety);
      master = gain(limiter, muted ? 0 : 0.86);
      music = gain(master, state === "pause" ? 0 : 0.72);
      melody = gain(music, 1);
      effects = gain(master, 1);
      // Stereo reflections stay off the kick and bass for clean phone playback.
      for (const side of [-1, 1]) {
        const echo = ctx.createDelay(),
          pan = ctx.createStereoPanner();
        echo.delayTime.value = side < 0 ? 0.209 : 0.316;
        pan.pan.value = side * 0.71;
        melody.connect(echo);
        echo.connect(pan).connect(gain(music, 0.134));
        echo.connect(gain(echo, 0.19));
      }
      voices = {};
      for (const [name, partials] of Object.entries({
        wood: [0, 1, 0.28, 0.11, 0.08, 0.04],
        flute: [0, 1, 0.165, 0.073, 0.018],
        horn: [0, 1, 0.51, 0.28, 0.13, 0.06, 0.034],
      }))
        voices[name] = ctx.createPeriodicWave(
          new Float32Array(partials.length),
          Float32Array.from(partials),
        );
      noise = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
      const data = noise.getChannelData(0);
      for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
      document.addEventListener("visibilitychange", () => {
        fade(master, muted || document.hidden ? 0 : 0.86);
        wake();
      });
      window.addEventListener("pageshow", wake);
      window.addEventListener("focus", wake);
      ctx.onstatechange = () => window.dispatchEvent(new Event("audiochange"));
      setInterval(tick, 42);
    }
    wake();
  }
  function mute(value) {
    muted = !!value;
    if (ctx) fade(master, muted || document.hidden ? 0 : 0.86);
  }
  function season(index) {
    region = songs[index] ? index : 0;
    variation = (variation + 1) % 2;
    step = 0;
    intensityUntil = 0;
  }
  function mode(name) {
    if (name === state) return;
    if (name !== "pause" && state !== "pause") step = 0;
    state = name;
    if (ctx) fade(music, name === "pause" ? 0 : 0.72);
  }
  function play(name, combo = 0) {
    if (!ctx || muted || document.hidden) return;
    const t = ctx.currentTime;
    if (t - last[name] < (limits[name] || 0.05)) return;
    last[name] = t;
    const fx = (f, d, v, w, end) => tone(effects, t, f, d, v, w, end);
    const weight = 0.92 + Math.random() * 0.16;
    function impact(when, pitch, amount) {
      tone(
        effects,
        when,
        pitch * weight,
        0.155,
        amount,
        "wood",
        pitch * 0.34,
        0.002,
      );
      tone(
        effects,
        when,
        pitch * 5,
        0.078,
        amount * 0.79,
        "noise",
        pitch * 1.5,
        0.001,
      );
      tone(
        effects,
        when + 0.014,
        pitch * 0.45,
        0.195,
        amount * 0.57,
        "sine",
        67,
      );
    }
    const cue = cues[name];
    if (cue) {
      const [dt, v, ...notes] = cue;
      notes.forEach((key, i) => {
        if (key)
          bell(
            effects,
            t + i * dt,
            key,
            v,
            i === notes.length - 1 ? 0.94 : 0.43,
          );
      });
    }
    switch (name) {
      case "tap":
        fx(480, 0.085, 0.092, "wood", 830);
        break;
      case "shot":
        fx(610 * weight, 0.11, 0.049, "sine", 980 * weight);
        fx(2500, 0.094, 0.064, "noise", 620);
        break;
      case "hit":
        impact(t, 332, 0.112);
        break;
      case "pop": {
        const chain = Math.max(0, (combo | 0) - 1);
        const n = pentatonic[chain < 12 ? chain : 4 + ((chain - 4) % 8)];
        if (chain >= 4) intensityUntil = t + 1.5;
        fx(hz(n) * 0.61, 0.12, 0.143, "sine", hz(n) * 1.8);
        bell(effects, t + 0.022, n, 0.115, 0.39);
        if (combo > 0 && combo % 5 === 0)
          bell(effects, t + 0.089, n + 12, 0.072, 0.46);
        break;
      }
      case "hurt":
        impact(t, 187, 0.211);
        fx(178, 0.48, 0.176, "horn", 43);
        fx(565, 0.31, 0.215, "noise", 160);
        break;
      case "nova":
        fx(223, 0.69, 0.32, "sine", 35);
        fx(1780, 0.74, 0.29, "noise", 137);
        impact(t + 0.067, 150, 0.22);
        break;
      case "freeze":
        fx(4900, 0.88, 0.17, "noise", 2390);
        tone(effects, t + 0.22, 2680, 0.62, 0.088, "noise", 6800, 0.12);
        break;
      case "sweep":
        tone(effects, t, 4800, 0.23, 0.16, "noise", 370);
        tone(effects, t + 0.07, 228, 0.19, 0.11, "triangle", 84);
        break;
      case "clash":
        bell(effects, t, 87, 0.09, 0.19);
        break;
      case "dash":
        tone(effects, t, 325, 0.26, 0.245, "noise", 3380, 0.068);
        tone(effects, t + 0.047, 325, 0.19, 0.069, "sine", 670);
        break;
      case "build":
        impact(t, 238, 0.177);
        impact(t + 0.105, 313, 0.156);
        impact(t + 0.204, 401, 0.119);
        break;
      case "warning":
        for (const offset of [0, 0.241]) {
          tone(effects, t + offset, 294, 0.325, 0.144, "horn", 276, 0.023);
          tone(effects, t + offset, 146, 0.37, 0.11, "wood", 110);
        }
        break;
      case "rush":
        intensityUntil = t + 4;
        tone(effects, t, 480, 0.59, 0.19, "noise", 4560, 0.135);
        break;
      case "arc":
        fx(920 * weight, 0.104, 0.066, "triangle", 154);
        tone(effects, t + 0.022, 2400, 0.077, 0.068, "noise", 580);
        break;
      case "crystal":
        bell(effects, t, 77, 0.069, 0.29);
        tone(effects, t + 0.033, 1175, 0.26, 0.041, "sine", 1320);
        break;
      case "ember":
        tone(effects, t, 510, 0.25, 0.19, "noise", 1960, 0.036);
        fx(221 * weight, 0.175, 0.094, "wood", 69);
        break;
      case "pulse":
        fx(154, 0.28, 0.112, "flute", 78);
        tone(effects, t + 0.022, 195, 0.147, 0.059, "triangle", 392);
        break;
      case "drop":
        // Inharmonic metal overtones, lightly randomized to break up cascades.
        fx(1330 * weight, 0.161, 0.044, "sine");
        tone(effects, t + 0.032, 1980 * weight, 0.119, 0.024);
        fx(2810, 0.049, 0.062, "noise");
        break;
      case "scoop": {
        const note = pentatonic[3 + (Math.max(0, combo | 0) % 7)];
        fx(352, 0.137, 0.072, "sine", hz(note + 12));
        bell(effects, t + 0.039, note + 12, 0.076, 0.316);
        if (combo >= 4) bell(effects, t + 0.093, note, 0.058, 0.321);
        break;
      }
      case "portal":
        tone(effects, t, 190, 0.54, 0.144, "horn", 64, 0.113);
        tone(effects, t, 320, 0.47, 0.21, "noise", 1670, 0.16);
        tone(effects, t + 0.149, 155, 0.34, 0.087, "sine", 317);
        break;
      case "repair":
        impact(t, 311, 0.112);
        for (const [i, n] of [60, 65, 69, 72].entries())
          bell(effects, t + 0.086 * i, n, 0.107, 0.63);
        break;
      case "alarm":
        for (const delay of [0, 0.187, 0.374]) {
          tone(effects, t + delay, 392, 0.193, 0.105, "horn", 349, 0.017);
          tone(effects, t + delay, 196, 0.19, 0.085, "wood", 175);
        }
        break;
      case "land":
        impact(t, 151, 0.21);
        fx(720, 0.28, 0.169, "noise", 201);
        break;
      case "bells":
        [76, 76, 76, 81, 84].forEach((n, i) =>
          bell(effects, t + i * 0.127, n, 0.1, 0.56),
        );
        break;
      case "chest":
        impact(t, 218, 0.162);
        tone(effects, t + 0.061, 620, 0.19, 0.09, "wood", 1110);
        tone(effects, t + 0.113, 860, 0.52, 0.139, "noise", 5120, 0.084);
        break;
      case "win":
      case "lose": {
        const win = name === "win";
        fx(hz(win ? 41 : 38), 1.75, 0.178, "triangle");
        for (const n of win ? [53, 57, 60] : [50, 53, 57])
          tone(
            effects,
            t + (win ? 0.9 : 1.1),
            hz(n),
            1.87,
            0.078,
            "flute",
            hz(n),
            0.046,
          );
        break;
      }
    }
  }
  return { active, biome, init, mute, season, mode, play };
})();
