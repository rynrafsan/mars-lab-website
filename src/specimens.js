/* Draws every illustration on the site as SVG code.
   No image files are needed, so nothing here has a copyright problem.
   Each function returns a string of SVG that build.js puts inside the page. */

// A small repeatable random generator. Same seed, same drawing every time.
function rng(seed) {
  let s = seed;
  return () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
}
const n = (v) => Math.round(v * 10) / 10;
let uid = 0;

/* Draw one leaf.
   profile(t) gives the half width at t, where 0 is the tip and 1 is the stem end. */
function leaf(o) {
  const { len, width, profile, dark, light, vein, veins = 7, spots = [], notch = 0, stem = 26, stemColor = dark } = o;
  const id = "lf" + ++uid;
  const N = 48;
  const right = [], left = [];
  for (let i = 0; i <= N; i++) {
    const t = i / N, y = t * len, w = (width / 2) * profile(t);
    const dip = notch && t > 0.86 ? notch * Math.pow((t - 0.86) / 0.14, 2) : 0;
    right.push([w, y - dip]);
    left.push([-w, y - dip]);
  }
  const line = (a) => a.map((p) => n(p[0]) + " " + n(p[1])).join("L");
  const full = "M" + line(right) + "L" + line(left.slice().reverse()) + "Z";
  const half = "M" + line(right) + "L0 " + n(len - notch) + "L0 0Z";
  let v = "";
  for (let i = 1; i <= veins; i++) {
    const t = 0.1 + (i / (veins + 1)) * 0.86, y = t * len, w = width * 0.56, up = len * 0.13;
    v += `M0 ${n(y)}Q${n(w * 0.55)} ${n(y - up * 0.35)} ${n(w)} ${n(y - up * 1.5)}M0 ${n(y)}Q${n(-w * 0.55)} ${n(y - up * 0.35)} ${n(-w)} ${n(y - up * 1.5)}`;
  }
  const marks = spots.map((s) => s.hole
    ? `<ellipse cx="${s.x}" cy="${s.y}" rx="${s.r}" ry="${n(s.r * 0.8)}" fill="#fff" stroke="#8a5a2b" stroke-width="1.6"/>`
    : `<circle cx="${s.x}" cy="${s.y}" r="${n(s.r * 1.55)}" fill="${s.halo || "#d9b44a"}" opacity=".85"/><circle cx="${s.x}" cy="${s.y}" r="${s.r}" fill="${s.core || "#7a4a22"}"/>`).join("");
  return `<clipPath id="${id}"><path d="${full}"/></clipPath>
<path d="M0 ${n(len - notch - 4)}q2 ${n(stem / 2)} -3 ${stem}" fill="none" stroke="${stemColor}" stroke-width="4" stroke-linecap="round"/>
<path d="${full}" fill="${light}"/><path d="${half}" fill="${dark}"/>
<g clip-path="url(#${id})"><path d="${v}" fill="none" stroke="${vein}" stroke-width="1.5"/>${marks}</g>
<path d="M0 3L0 ${n(len - notch)}" stroke="${vein}" stroke-width="2.6" stroke-linecap="round"/>`;
}
const at = (x, y, rot, s, body) => `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})">${body}</g>`;
const sin = Math.sin, PI = Math.PI;
const oval = (t) => Math.pow(sin(PI * t), 0.72);
const egg = (t) => Math.pow(sin(PI * Math.pow(t, 1.35)), 0.62);

const draw = {
  guava() {
    const a = leaf({ len: 150, width: 66, profile: oval, dark: "#2f7d46", light: "#4b9a58", vein: "#a9d6a2", veins: 11,
      spots: [{ x: 14, y: 62, r: 6 }, { x: -12, y: 92, r: 4.5 }, { x: 8, y: 112, r: 3.4 }] });
    const fruit = `<circle r="35" fill="#a9c957"/><path d="M-35 0A35 35 0 0 0 20 28.700A44 44 0 0 1 -35 0Z" fill="#8fb442"/><circle cx="10" cy="-8" r="7.500" fill="#d9b44a"/><circle cx="10" cy="-8" r="4.500" fill="#7a4a22"/><path d="M-6 33l6 -7 6 7z" fill="#5c6f2c"/>`;
    return at(82, 26, 14, 1, a) + at(136, 166, -12, 1, fruit);
  },
  eggplant() {
    const wavy = (t) => egg(t) * (1 + 0.11 * sin(t * PI * 7));
    return at(100, 24, -8, 1, leaf({ len: 160, width: 122, profile: wavy, dark: "#4c7f58", light: "#699b6c", vein: "#d5e3c4", veins: 6,
      spots: [{ x: -26, y: 66, r: 6.5 }, { x: 28, y: 92, r: 8 }, { x: -14, y: 116, r: 5 }, { x: 22, y: 50, r: 4 }] }));
  },
  dragonfruit() {
    const flap = (x, y, r, s) => at(x, y, r, s, `<path d="M-13 14C-12 -4 -4 -20 3 -34C6 -16 13 -2 13 14Z" fill="#d22f68"/><path d="M-3 -16C0 -24 2 -29 3 -34C5 -26 7 -18 9 -10Z" fill="#7fae3e"/>`);
    return `<g transform="translate(0 10)"><ellipse cx="100" cy="122" rx="52" ry="64" fill="#e2447d"/>
${flap(100, 58, 0, 1.05)}${flap(74, 66, -26, 1)}${flap(127, 66, 26, 1)}${flap(56, 104, -40, 1)}${flap(145, 104, 40, 1)}${flap(100, 112, 0, 1)}${flap(78, 146, -22, 1)}${flap(124, 146, 22, 1)}${flap(100, 172, 0, .8)}</g>`;
  },
  carambola() {
    const pts = (R, r, k) => { let d = ""; for (let i = 0; i < 10; i++) { const a = -PI / 2 + (i * PI) / 5, q = i % 2 ? r : R; d += (i ? "L" : "M") + n(q * Math.cos(a) * k) + " " + n(q * sin(a) * k); } return d + "Z"; };
    let seeds = "";
    for (let i = 0; i < 5; i++) seeds += `<ellipse cx="0" cy="-21" rx="3.600" ry="7.500" fill="#8a6a22" transform="rotate(${i * 72})"/>`;
    return `<g transform="translate(100 122)" stroke-linejoin="round"><path d="${pts(72, 34, 1)}" fill="#c9b52e" stroke="#c9b52e" stroke-width="18"/><path d="${pts(72, 34, 0.93)}" fill="#f0dc62" stroke="#f0dc62" stroke-width="13"/><path d="${pts(40, 17, 1)}" fill="#f8eda0"/>${seeds}<circle cx="38" cy="16" r="6" fill="#7a4a22"/><circle cx="47" cy="27" r="3.500" fill="#7a4a22"/></g>`;
  },
  hogplum() {
    const small = (holes) => leaf({ len: 62, width: 27, profile: oval, dark: "#39803f", light: "#5a9d52", vein: "#c3dfae", veins: 5, stem: 7, spots: holes });
    let out = `<path d="M100 40Q104 120 96 214" fill="none" stroke="#5d6b33" stroke-width="3.500" stroke-linecap="round"/>`;
    [[70, 1], [106, 0.98], [142, 0.92]].forEach(([y, s], i) => {
      out += at(97 - 58 * s, y - 22, -68, s, small(i === 1 ? [{ x: 3, y: 26, r: 6, hole: 1 }] : i === 2 ? [{ x: -4, y: 30, r: 4.500, hole: 1 }] : []));
      out += at(105 + 58 * s, y - 22, 68, s, small(i === 0 ? [{ x: -3, y: 24, r: 5.500, hole: 1 }, { x: 5, y: 40, r: 3, hole: 1 }] : []));
    });
    return out + at(100, 14, 0, 0.95, small([]));
  },
  blackgram() {
    const y = "#dccb45";
    const lf = (sp) => leaf({ len: 88, width: 60, profile: egg, dark: "#3f8a3f", light: "#62a552", vein: "#d3e6a8", veins: 5, stem: 12, spots: sp });
    const m = (x, yy, r) => ({ x, y: yy, r, halo: y, core: "#efe27a" });
    return `<path d="M100 122L98 216" stroke="#5a7a3a" stroke-width="4" stroke-linecap="round"/>` +
      at(24, 92, -64, 1, lf([m(9, 44, 6), m(-11, 58, 5)])) + at(176, 92, 64, 1, lf([m(-10, 40, 7), m(8, 62, 5)])) + at(100, 20, 0, 1.12, lf([m(-12, 48, 7), m(12, 62, 6), m(6, 34, 4)]));
  },
  spinach() {
    const heart = (t) => Math.pow(sin(PI * Math.pow(t, 1.75) * 0.93), 0.6);
    return at(100, 26, 6, 1, leaf({ len: 142, width: 124, profile: heart, notch: 12, dark: "#35803d", light: "#4f9a4c", vein: "#b7dba0", veins: 5, stem: 48, stemColor: "#8b2e55",
      spots: [{ x: 30, y: 74, r: 6 }, { x: -34, y: 88, r: 7 }, { x: -16, y: 52, r: 4 }, { x: 18, y: 108, r: 5 }] }));
  },
  fish() {
    let scales = "";
    for (let r = 0; r < 4; r++) for (let k = 0; k < 6; k++) scales += `M${66 + k * 15 + (r % 2) * 7} ${98 + r * 13}q7 6 0 13`;
    return `<g transform="translate(0 4)"><path d="M150 118L190 88Q180 118 190 148Z" fill="#c98a2b"/><path d="M78 84Q104 46 134 92Z" fill="#c98a2b"/><path d="M92 150Q104 178 124 146Z" fill="#c98a2b"/><path d="M14 122Q58 66 118 86Q146 96 160 118Q144 142 116 150Q56 166 14 122Z" fill="#b9c7cf"/><path d="M14 122Q58 66 118 86Q146 96 160 118Q120 106 74 108Q40 110 14 122Z" fill="#7f97a6"/><path d="${scales}" fill="none" stroke="#6b8493" stroke-width="1.6"/><path d="M52 92Q64 118 50 148" fill="none" stroke="#5a7282" stroke-width="2.6"/><circle cx="34" cy="114" r="6.500" fill="#fff"/><circle cx="34" cy="114" r="3.600" fill="#10243e"/><circle cx="142" cy="118" r="5.500" fill="#10243e"/></g>`;
  },
  anaemia() {
    const cells = [[70, 74, 19], [116, 66, 17], [150, 98, 16], [52, 116, 17], [98, 112, 21], [142, 140, 19], [66, 158, 18], [108, 164, 16], [100, 28, 0]];
    return `<circle cx="100" cy="118" r="84" fill="#fbe9e4"/>` + cells.filter((c) => c[2]).map(([x, y, r], i) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${i % 3 ? "#d9604f" : "#e58a78"}"/><circle cx="${x}" cy="${y}" r="${n(r * (i % 3 ? 0.42 : 0.62))}" fill="#f7cfc4"/>`).join("") + `<circle cx="100" cy="118" r="84" fill="none" stroke="#10243e" stroke-width="5"/>`;
  },
  flowers() {
    let p = "";
    for (let i = 0; i < 5; i++) p += `<g transform="rotate(${i * 72})"><path d="M0 0C-44 -18 -46 -70 -14 -80C-6 -84 4 -74 12 -80C44 -72 44 -18 0 0Z" fill="${i % 2 ? "#d8344a" : "#e24a5c"}"/><path d="M0 -8L-3 -58M0 -10L-20 -48M0 -10L18 -50" stroke="#a81f3a" stroke-width="1.600" fill="none"/></g>`;
    let dots = "";
    [[6, -30], [16, -34], [10, -42], [22, -44], [16, -52], [28, -52]].forEach(([x, y]) => (dots += `<circle cx="${x}" cy="${y}" r="3.400" fill="#ffcb05"/>`));
    return `<g transform="translate(100 122)">${p}<circle r="12" fill="#8f1a35"/><path d="M0 0Q12 -26 24 -54" stroke="#f6d7a0" stroke-width="5" fill="none" stroke-linecap="round"/>${dots}</g>`;
  },
};

// Language datasets are drawn as words, because words are the specimen.
function script(words, cls = "") {
  const big = words.length === 1;
  const size = big ? 72 : words.length === 3 ? 50 : 40;
  const gap = big ? 0 : words.length === 3 ? 60 : 47;
  const y0 = 120 - ((words.length - 1) * gap) / 2 + size * 0.3;
  return words.map((w, i) => `<text x="100" y="${n(y0 + i * gap)}" text-anchor="middle" font-size="${size}" class="bn ${cls}" opacity="${n(1 - i * 0.16)}">${w}</text>`).join("");
}

function specimen(d, wide = false) {
  // The widest tile on the home page gets its four words in two rows of two.
  if (wide) return `<svg viewBox="0 0 440 200" aria-hidden="true" focusable="false">${d.script.map((w, i) => `<text x="${i % 2 ? 322 : 118}" y="${i < 2 ? 88 : 162}" text-anchor="middle" font-size="54" class="bn" opacity="${n(1 - i * 0.16)}">${w}</text>`).join("")}</svg>`;
  const body = d.kind === "text" ? script(d.script) : draw[d.id]();
  return `<svg viewBox="0 0 200 240" aria-hidden="true" focusable="false">${body}</svg>`;
}

// One drawing for each research theme.
const themeArt = {
  crops: () => `<svg viewBox="0 0 200 240" aria-hidden="true">${draw.eggplant()}</svg>`,
  health() {
    const r = rng(11);
    let folds = "";
    for (let i = 0; i < 9; i++) { const y = 62 + i * 14, k = 12 + r() * 16; folds += `M${n(92 - r() * 6)} ${y}q${-n(k)} ${n(-8 + r() * 14)} ${-n(k * 1.9)} ${n(r() * 8)}M${n(108 + r() * 6)} ${y}q${n(k)} ${n(-8 + r() * 14)} ${n(k * 1.9)} ${n(r() * 8)}`; }
    return `<svg viewBox="0 0 200 240" aria-hidden="true"><ellipse cx="100" cy="120" rx="78" ry="96" fill="#10243e"/><ellipse cx="100" cy="120" rx="68" ry="86" fill="#8fa3b8"/><ellipse cx="100" cy="120" rx="61" ry="79" fill="#5d7690"/><path d="${folds}" fill="none" stroke="#a9bccd" stroke-width="4" stroke-linecap="round"/><path d="M100 44V196" stroke="#10243e" stroke-width="3"/><path d="M88 104q10 14 0 34M112 104q-10 14 0 34" fill="none" stroke="#10243e" stroke-width="7" stroke-linecap="round"/><path d="M128 82c14 -6 26 6 22 20s-22 16 -28 4 -4 -20 6 -24z" fill="#f2f6fa"/><path d="M116 84V72H128M150 72H162V84M162 106V118H150M128 118H116V106" fill="none" stroke="#ffcb05" stroke-width="4"/></svg>`;
  },
  language: () => `<svg viewBox="0 0 200 240" aria-hidden="true"><rect width="200" height="240" fill="#034ea2"/>${script(["চাকমা", "ফেনী", "সিলেট"], "light")}</svg>`,
  fluids() {
    // Real potential flow round a cylinder: follow lines where y(1 - a2/r2) stays constant.
    const a2 = 27 * 27; let d = "";
    for (let i = 0; i < 7; i++) {
      const psi = 5 + i * 15;
      let up = "", down = "";
      for (let x = -104; x <= 104; x += 4) {
        let lo = 0, hi = 260;
        for (let k = 0; k < 40; k++) { const m = (lo + hi) / 2; if (m * (1 - a2 / (x * x + m * m)) < psi) lo = m; else hi = m; }
        const c = x === -104 ? "M" : "L";
        up += c + n(100 + x) + " " + n(120 - lo); down += c + n(100 + x) + " " + n(120 + lo);
      }
      d += up + down;
    }
    return `<svg viewBox="0 0 200 240" aria-hidden="true"><path d="${d}" fill="none" stroke="#034ea2" stroke-width="3.200" stroke-linejoin="round"/><circle cx="100" cy="120" r="24" fill="#ffcb05"/></svg>`;
  },
  systems: () => `<svg viewBox="0 0 200 240" aria-hidden="true"><path d="M100 60L46 120L100 180L154 120ZM100 60V180M46 120H154" fill="none" stroke="#034ea2" stroke-width="3.500"/><g fill="#1f7a35"><rect x="82" y="42" width="36" height="36"/><rect x="28" y="102" width="36" height="36"/><rect x="136" y="102" width="36" height="36"/><rect x="82" y="162" width="36" height="36"/></g><circle cx="100" cy="120" r="17" fill="#ffcb05"/></svg>`,
};

module.exports = { specimen, themeArt };
