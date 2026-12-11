import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import {
  PAD_Z,
  k,
  G,
  A,
  createMonumentBuilder,
  auditDistrictStandalone
} from "./city_kit.mjs";

function worldPlan(m, plan) {
  return {
    x: m.plot.x + plan.x,
    y: m.plot.y + plan.y,
    w: plan.w,
    d: plan.d,
    r: plan.r ?? 1.2
  };
}

function topOutline(m, plan, lz, steps = 5) {
  return k.planOutline(worldPlan(m, plan), PAD_Z + lz, m.P, steps);
}

function topLine(m, a, b, lz) {
  return k.lineOnTop(
    [m.plot.x + a[0], m.plot.y + a[1]],
    [m.plot.x + b[0], m.plot.y + b[1]],
    PAD_Z + lz,
    m.P
  );
}

function topRing(m, lx, ly, r, lz, steps = 20) {
  return k.ring(m.plot.x + lx, m.plot.y + ly, r, PAD_Z + lz, m.P, steps);
}

function frontLoop(m, x0, z0, x1, z1, ly, r = 0.6, steps = 4) {
  const pts = k.roundedPlan({ x: x0, y: z0, w: x1 - x0, d: z1 - z0, r }, steps);
  return k.pathOf(pts.map(([u, v]) => m.at([u, ly, v])), true);
}

function sideLoop(m, y0, z0, y1, z1, lx, r = 0.6, steps = 4) {
  const pts = k.roundedPlan({ x: y0, y: z0, w: y1 - y0, d: z1 - z0, r }, steps);
  return k.pathOf(pts.map(([u, v]) => m.at([lx, u, v])), true);
}

function buildCatalog(P, audit = false) {
  const m = createMonumentBuilder("catalog", P);

  const grommets = [
    [-26.5, -20.5],
    [26.5, -20.5],
    [-26.5, 20.5],
    [26.5, 20.5]
  ];
  grommets.forEach(([gx, gy], idx) => {
    m.disc({
      name: `hdd.grommet.${idx}`,
      cx: gx,
      cy: gy,
      z0: 0,
      z1: 2.0,
      r: 2.5,
      mat: "rubber",
      tone: "lo",
      bevel: 0.15
    });
  });

  m.slab({
    name: "hdd.pcb",
    plan: { x: -23.0, y: -22.0, w: 46.0, d: 44.0, r: 2.0 },
    z: 0,
    h: 2.0,
    mat: "pcb",
    tone: "lo",
    bevel: 0.25
  });

  const sasPins = [-13.0, -11.0, -9.0, -7.0, -1.5, 1.0, 3.5, 6.0]
    .map((px) => topOutline(m, { x: px, y: -26.5, w: 1.1, d: 2.4, r: 0.2 }, 6.6, 2))
    .join("");
  m.slab({
    name: "hdd.sas.housing",
    plan: { x: -16.0, y: -26.6, w: 26.0, d: 3.6, r: 0.6 },
    z: 2.0,
    h: 4.6,
    mat: "gunmetal",
    tone: "mid",
    bevel: 0.25,
    inner: k.lineSvg(sasPins, { tone: "mid" })
  });

  m.slab({
    name: "hdd.sas.jumper",
    plan: { x: 11.5, y: -26.0, w: 6.5, d: 3.0, r: 0.5 },
    z: 2.0,
    h: 4.2,
    mat: "steel",
    tone: "mid",
    bevel: 0.2,
    extra: k.dotsSvg(
      [
        m.at([13.2, -24.5, 6.2]),
        m.at([14.8, -24.5, 6.2]),
        m.at([16.4, -24.5, 6.2])
      ],
      { size: 0.42, tone: "hi" }
    )
  });

  const chamberWell = topRing(m, -7.2, -0.8, 16.8, 5.2, 48);
  const actuatorWell = topRing(m, 15.5, 6.5, 5.4, 5.2, 24);
  m.slab({
    name: "hdd.base",
    plan: { x: -29.0, y: -23.0, w: 58.0, d: 46.0, r: 3.0 },
    z: 2.0,
    h: 3.2,
    mat: "gunmetal",
    tone: "mid",
    bevel: 0.5,
    steps: 6,
    inner: k.lineSvg(chamberWell + actuatorWell, { tone: "faint" })
  });

  m.slab({
    name: "hdd.wall.rear",
    plan: { x: -22.5, y: -23.0, w: 45.0, d: 3.8, r: 0.6 },
    z: 5.2,
    h: 17.2,
    mat: "gunmetal",
    tone: "mid",
    bevel: 0.35,
    inner: k.lineSvg(
      topOutline(m, { x: -20.0, y: -22.1, w: 40.0, d: 2.0, r: 0.5 }, 22.4, 3),
      { tone: "faint" }
    )
  });

  m.slab({
    name: "hdd.wall.left",
    plan: { x: -29.0, y: -16.5, w: 3.8, d: 33.0, r: 0.6 },
    z: 5.2,
    h: 17.2,
    mat: "gunmetal",
    tone: "mid",
    bevel: 0.35,
    inner: k.lineSvg(
      topOutline(m, { x: -28.1, y: -14.5, w: 2.0, d: 29.0, r: 0.5 }, 22.4, 3),
      { tone: "faint" }
    )
  });

  m.slab({
    name: "hdd.wall.right.rear",
    plan: { x: 25.2, y: -16.5, w: 3.8, d: 18.0, r: 0.6 },
    z: 5.2,
    h: 17.2,
    mat: "gunmetal",
    tone: "mid",
    bevel: 0.35
  });

  m.slab({
    name: "hdd.wall.right.cut",
    plan: { x: 25.2, y: 1.5, w: 3.8, d: 15.0, r: 0.6 },
    z: 5.2,
    h: 5.4,
    mat: "gunmetal",
    tone: "mid",
    bevel: 0.3,
    inner: k.lineSvg(
      topOutline(m, { x: 26.1, y: 3.0, w: 2.0, d: 12.0, r: 0.4 }, 10.6, 3),
      { tone: "faint" }
    )
  });

  const frontCurbLeds = m.anim(
    k.dotsSvg(
      [m.at([-17.0, 23.0, 7.5]), m.at([-14.0, 23.0, 7.5])],
      { size: 0.55, tone: "hi" }
    ),
    { kind: "blink", speed: 3.4, phase: 0.3 }
  );
  m.slab({
    name: "hdd.wall.front.cut",
    plan: { x: -22.5, y: 19.4, w: 45.0, d: 3.6, r: 0.6 },
    z: 5.2,
    h: 4.2,
    mat: "gunmetal",
    tone: "mid",
    bevel: 0.3,
    inner: k.lineSvg(
      topOutline(m, { x: -20.5, y: 20.3, w: 41.0, d: 1.8, r: 0.4 }, 9.4, 3),
      { tone: "faint" }
    ),
    extra: frontCurbLeds
  });

  const cornerPillars = [
    { name: "nw", x: -29.0, y: -23.0, h: 17.2, sx: -25.8, sy: -19.8 },
    { name: "ne", x: 22.5, y: -23.0, h: 17.2, sx: 25.8, sy: -19.8 },
    { name: "sw", x: -29.0, y: 16.5, h: 17.2, sx: -25.8, sy: 19.8 },
    { name: "se", x: 22.5, y: 16.5, h: 8.6, sx: 25.8, sy: 19.8 }
  ];
  cornerPillars.forEach((cp) => {
    const zTop = 5.2 + cp.h;
    const torxRing = topRing(m, cp.sx, cp.sy, 1.7, zTop, 16);
    const torxDot = k.dotsSvg([m.at([cp.sx, cp.sy, zTop])], { size: 0.58, tone: "hi" });
    m.slab({
      name: `hdd.pillar.${cp.name}`,
      plan: { x: cp.x, y: cp.y, w: 6.5, d: 6.5, r: 1.8 },
      z: 5.2,
      h: cp.h,
      mat: "gunmetal",
      tone: "mid",
      bevel: 0.35,
      inner: k.lineSvg(torxRing, { tone: "lo" }),
      extra: torxDot
    });
  });

  const lidPlan = { x: -28.6, y: -22.6, w: 17.5, d: 8.0, r: 1.4 };
  const lidRules = [10.5, 7.5, 9.0]
    .map((len, i) => topLine(m, [-25.5, -20.4 + i * 1.6], [-25.5 + len, -20.4 + i * 1.6], 23.5))
    .join("");
  m.slab({
    name: "hdd.lid.remnant",
    plan: lidPlan,
    z: 22.4,
    h: 1.1,
    mat: "steel",
    tone: "hi",
    bevel: 0.2,
    inner: k.lineSvg(topOutline(m, { x: -27.2, y: -21.4, w: 14.7, d: 5.6, r: 0.8 }, 23.5, 4), {
      tone: "faint"
    }),
    extra:
      k.lineSvg(lidRules, { tone: "lo", free: true }) +
      k.dotsSvg([m.at([-12.8, -18.6, 23.5])], { size: 0.45, tone: "mid" })
  });

  m.slab({
    name: "hdd.filter.pocket",
    plan: { x: 10.8, y: -18.4, w: 7.6, d: 3.4, r: 0.7 },
    z: 5.2,
    h: 9.2,
    mat: "chrome",
    tone: "mid",
    bevel: 0.2,
    inner: k.lineSvg(
      topOutline(m, { x: 11.8, y: -17.6, w: 5.6, d: 1.8, r: 0.4 }, 14.4, 3),
      { tone: "lo" }
    )
  });

  m.slab({
    name: "hdd.park.ramp",
    plan: { x: 8.6, y: 4.8, w: 2.8, d: 4.6, r: 0.5 },
    z: 5.2,
    h: 13.4,
    mat: "steel",
    tone: "hi",
    bevel: 0.2
  });

  m.slab({
    name: "hdd.preamp.ic",
    plan: { x: 6.4, y: 12.6, w: 5.4, d: 4.4, r: 0.5 },
    z: 5.2,
    h: 2.4,
    mat: "gunmetal",
    tone: "lo",
    bevel: 0.15,
    extra: k.dotsSvg([m.at([9.1, 14.8, 7.6])], { size: 0.42, tone: "mid" })
  });

  m.slab({
    name: "hdd.flex.ribbon",
    plan: { x: 11.8, y: 11.6, w: 4.0, d: 2.4, r: 0.4 },
    z: 5.2,
    h: 1.8,
    mat: "copper",
    tone: "mid",
    bevel: 0.1
  });

  const px = -7.2;
  const py = -0.8;

  m.disc({
    name: "hdd.spindle.stator",
    cx: px,
    cy: py,
    z0: 5.2,
    z1: 8.4,
    r: 6.0,
    mat: "steel",
    tone: "mid",
    bevel: 0.2
  });

  m.disc({
    name: "hdd.platter.0",
    cx: px,
    cy: py,
    z0: 8.4,
    z1: 9.8,
    r: 15.8,
    mat: "chrome",
    tone: "hi",
    bevel: 0.18,
    steps: 64,
    inner: k.lineSvg(topRing(m, px, py, 10.6, 9.8, 44), { tone: "faint" })
  });

  m.disc({
    name: "hdd.spacer.0",
    cx: px,
    cy: py,
    z0: 9.8,
    z1: 12.6,
    r: 4.5,
    mat: "gunmetal",
    tone: "mid",
    bevel: 0.12
  });

  m.disc({
    name: "hdd.platter.1",
    cx: px,
    cy: py,
    z0: 12.6,
    z1: 14.0,
    r: 15.8,
    mat: "chrome",
    tone: "hi",
    bevel: 0.18,
    steps: 64,
    inner: k.lineSvg(topRing(m, px, py, 10.6, 14.0, 44), { tone: "faint" })
  });

  m.disc({
    name: "hdd.spacer.1",
    cx: px,
    cy: py,
    z0: 14.0,
    z1: 16.8,
    r: 4.5,
    mat: "gunmetal",
    tone: "mid",
    bevel: 0.12
  });

  const topPlatterFrame = m.localFrame([px, py, 18.2], [0, 0, 1], [1, 0, 0]);
  const topPlatterTracks =
    topRing(m, px, py, 14.4, 18.2, 56) +
    topRing(m, px, py, 11.2, 18.2, 48) +
    topRing(m, px, py, 7.8, 18.2, 40);
  const topPlatterGleams = m.anim(
    k.lineSvg(G.spokesOf(topPlatterFrame, 0, 7.8, 14.4, 3, P, { phase: 0.35 }), { tone: "lo" }),
    { kind: "spin", frame: topPlatterFrame, speed: 5.5, phase: 0 }
  );
  m.disc({
    name: "hdd.platter.2",
    cx: px,
    cy: py,
    z0: 16.8,
    z1: 18.2,
    r: 15.8,
    mat: "chrome",
    tone: "hi",
    bevel: 0.22,
    steps: 72,
    inner: k.lineSvg(topPlatterTracks, { tone: "faint" }) + topPlatterGleams
  });

  const clampBolts = Array.from({ length: 6 }, (_, i) => {
    const ang = (i * Math.PI) / 3;
    return m.at([px + 3.2 * Math.cos(ang), py + 3.2 * Math.sin(ang), 20.0]);
  });
  m.disc({
    name: "hdd.spindle.clamp",
    cx: px,
    cy: py,
    z0: 18.2,
    z1: 20.0,
    r: 4.7,
    mat: "steel",
    tone: "hi",
    bevel: 0.2,
    inner: k.lineSvg(topRing(m, px, py, 2.3, 20.0, 20), { tone: "lo" }),
    extra: m.anim(k.dotsSvg(clampBolts, { size: 0.45, tone: "mid" }), {
      kind: "spin",
      origin: [px, py, 20.0],
      axis: [0, 0, 1],
      speed: 5.5,
      phase: 0
    })
  });

  m.disc({
    name: "hdd.spindle.cap",
    cx: px,
    cy: py,
    z0: 20.0,
    z1: 21.0,
    r: 1.8,
    mat: "chrome",
    tone: "hi",
    bevel: 0.15
  });

  const ax = 15.5;
  const ay = 6.5;

  m.disc({
    name: "hdd.actuator.base",
    cx: ax,
    cy: ay,
    z0: 5.2,
    z1: 11.8,
    r: 4.3,
    mat: "steel",
    tone: "mid",
    bevel: 0.2
  });

  m.disc({
    name: "hdd.actuator.bearing",
    cx: ax,
    cy: ay,
    z0: 11.8,
    z1: 19.0,
    r: 3.4,
    mat: "chrome",
    tone: "hi",
    bevel: 0.18
  });

  const armPoints = [
    [18.2, 4.3],
    [17.6, 9.2],
    [10.2, 7.2],
    [0.4, 2.5],
    [0.8, 1.1],
    [10.8, 3.2]
  ];
  const armCutout = k.pathOf(
    [
      m.at([13.2, 5.2, 20.4]),
      m.at([12.8, 6.7, 20.4]),
      m.at([7.4, 4.9, 20.4]),
      m.at([7.7, 3.8, 20.4])
    ],
    true
  );
  const armSeekAnim = {
    kind: "osc",
    origin: [ax, ay, 20.4],
    axis: [0, 0, 1],
    amp: 0.24,
    speed: 3.8,
    phase: 0.2
  };
  m.extrude({
    name: "hdd.actuator.arm",
    points: armPoints,
    z: 19.0,
    h: 1.4,
    mat: "chrome",
    tone: "hi",
    lit: true,
    bevel: 0.25,
    inner: k.lineSvg(armCutout, { tone: "lo" }),
    anim: armSeekAnim
  });

  m.slab({
    name: "hdd.actuator.slider",
    plan: { x: -0.2, y: 1.1, w: 2.2, d: 1.5, r: 0.3 },
    z: 20.4,
    h: 0.7,
    mat: "chrome",
    tone: "hi",
    lit: true,
    bevel: 0.1,
    anim: armSeekAnim
  });

  m.disc({
    name: "hdd.actuator.locknut",
    cx: ax,
    cy: ay,
    z0: 20.4,
    z1: 21.8,
    r: 2.3,
    mat: "chrome",
    tone: "hi",
    bevel: 0.18,
    extra: k.dotsSvg([m.at([ax, ay, 21.8])], { size: 0.5, tone: "mid" })
  });

  m.slab({
    name: "hdd.vcm.lower",
    plan: { x: 15.2, y: -13.5, w: 9.2, d: 11.8, r: 1.5 },
    z: 5.2,
    h: 3.6,
    mat: "steel",
    tone: "mid",
    bevel: 0.25
  });

  m.disc({
    name: "hdd.vcm.post.0",
    cx: 22.0,
    cy: -11.0,
    z0: 8.8,
    z1: 17.6,
    r: 1.4,
    mat: "steel",
    tone: "mid",
    bevel: 0.1
  });

  m.disc({
    name: "hdd.vcm.post.1",
    cx: 22.0,
    cy: -4.2,
    z0: 8.8,
    z1: 17.6,
    r: 1.4,
    mat: "steel",
    tone: "mid",
    bevel: 0.1
  });

  m.slab({
    name: "hdd.vcm.upper",
    plan: { x: 15.5, y: -13.2, w: 8.7, d: 11.2, r: 2.0 },
    z: 17.6,
    h: 2.8,
    mat: "chrome",
    tone: "hi",
    bevel: 0.3,
    inner: k.lineSvg(
      topRing(m, 22.0, -11.0, 1.5, 20.4, 14) + topRing(m, 22.0, -4.2, 1.5, 20.4, 14),
      { tone: "lo" }
    ),
    extra: k.dotsSvg([m.at([22.0, -11.0, 20.4]), m.at([22.0, -4.2, 20.4])], {
      size: 0.48,
      tone: "mid"
    })
  });

  return m.finalize({ audit });
}

function buildPricing(P, audit = false) {
  const m = createMonumentBuilder("pricing", P);

  const vrmLeds = [-18.0, -10.0, 10.0, 18.0]
    .map((lx, idx) =>
      m.anim(k.dotsSvg([m.at([lx, 21.8, 2.2])], { size: 0.52, tone: "hi" }), {
        kind: "blink",
        speed: 2.8,
        phase: idx * 0.9
      })
    )
    .join("");
  m.slab({
    name: "cooler.pcb",
    plan: { x: -29.0, y: -23.0, w: 58.0, d: 46.0, r: 2.5 },
    z: 0,
    h: 2.2,
    mat: "pcb",
    tone: "lo",
    bevel: 0.3,
    inner: k.lineSvg(
      topOutline(m, { x: -16.0, y: -15.0, w: 32.0, d: 24.0, r: 1.5 }, 2.2, 4),
      { tone: "faint" }
    ),
    extra: vrmLeds
  });

  const capXs = [-22.0, -14.0, -6.0, 6.0, 14.0, 22.0];
  capXs.forEach((cx, idx) => {
    const capScore =
      topLine(m, [cx - 1.6, 18.2], [cx + 1.6, 18.2], 9.4) +
      topLine(m, [cx, 16.6], [cx, 19.8], 9.4);
    m.disc({
      name: `cooler.vrm.cap.${idx}`,
      cx,
      cy: 18.2,
      z0: 2.2,
      z1: 9.4,
      r: 2.3,
      mat: "chrome",
      tone: "hi",
      bevel: 0.2,
      inner: k.lineSvg(capScore, { tone: "lo" })
    });
  });

  const chokeYs = [-17.5, -10.5, -3.5];
  chokeYs.forEach((cy, idx) => {
    m.slab({
      name: `cooler.vrm.choke.${idx}`,
      plan: { x: -28.0, y: cy, w: 5.0, d: 5.0, r: 0.6 },
      z: 2.2,
      h: 4.8,
      mat: "gunmetal",
      tone: "mid",
      bevel: 0.25,
      inner: k.lineSvg(
        topOutline(m, { x: -27.1, y: cy + 0.9, w: 3.2, d: 3.2, r: 0.4 }, 7.0, 3),
        { tone: "faint" }
      )
    });
  });

  const vrmSinkRibs = [-19.0, -16.5, -14.0, -11.5]
    .map((ry) => topLine(m, [-20.5, ry], [20.5, ry], 11.2))
    .join("");
  m.slab({
    name: "cooler.vrm.heatsink",
    plan: { x: -20.5, y: -21.2, w: 41.0, d: 4.8, r: 0.8 },
    z: 2.2,
    h: 9.0,
    mat: "gunmetal",
    tone: "mid",
    bevel: 0.3,
    inner: k.lineSvg(vrmSinkRibs, { tone: "lo" })
  });

  const springPillars = [
    [-12.5, -12.5],
    [12.5, -12.5],
    [-12.5, 7.5],
    [12.5, 7.5]
  ];
  springPillars.forEach(([sx, sy], idx) => {
    m.disc({
      name: `cooler.spring.post.${idx}`,
      cx: sx,
      cy: sy,
      z0: 2.2,
      z1: 10.6,
      r: 1.7,
      mat: "chrome",
      tone: "mid",
      bevel: 0.16,
      extra: k.dotsSvg([m.at([sx, sy, 10.6])], { size: 0.45, tone: "hi" })
    });
  });

  m.slab({
    name: "cooler.cpu.socket",
    plan: { x: -9.5, y: -11.5, w: 19.0, d: 18.0, r: 1.2 },
    z: 2.2,
    h: 3.6,
    mat: "steel",
    tone: "mid",
    bevel: 0.25
  });

  m.slab({
    name: "cooler.coldplate",
    plan: { x: -10.5, y: -12.0, w: 21.0, d: 19.0, r: 1.4 },
    z: 5.8,
    h: 4.8,
    mat: "copper",
    tone: "hi",
    bevel: 0.35,
    seamZ: 8.2
  });

  m.slab({
    name: "cooler.manifold.left",
    plan: { x: -21.0, y: -11.0, w: 11.0, d: 17.0, r: 1.2 },
    z: 10.6,
    h: 9.4,
    mat: "copper",
    tone: "mid",
    bevel: 0.3,
    seamZ: 15.0
  });

  m.slab({
    name: "cooler.manifold.right",
    plan: { x: 10.0, y: -11.0, w: 11.0, d: 17.0, r: 1.2 },
    z: 10.6,
    h: 9.4,
    mat: "copper",
    tone: "mid",
    bevel: 0.3,
    seamZ: 15.0
  });

  m.slab({
    name: "cooler.fan.pedestal",
    plan: { x: -6.5, y: -6.0, w: 13.0, d: 16.5, r: 1.0 },
    z: 10.6,
    h: 9.4,
    mat: "gunmetal",
    tone: "lo",
    bevel: 0.25
  });

  const finCount = 7;
  const finBaseZ = 20.0;
  const finH = 1.65;
  const gapH = 3.35;
  const pipeYs = [-10.2, -4.4, 1.4, 7.2];

  const towers = [
    { side: "left", x: -24.5, pipeX: -16.5 },
    { side: "right", x: 8.5, pipeX: 16.5 }
  ];

  towers.forEach((tw) => {
    for (let f = 0; f < finCount; f++) {
      const fz = finBaseZ + f * (finH + gapH);
      const isTop = f === finCount - 1;
      const topDetail = isTop
        ? k.lineSvg(
            topOutline(m, { x: tw.x + 1.4, y: -13.1, w: 13.2, d: 21.2, r: 0.8 }, fz + finH, 4),
            { tone: "faint" }
          )
        : "";
      m.slab({
        name: `cooler.tower.${tw.side}.fin.${f}`,
        plan: { x: tw.x, y: -14.5, w: 16.0, d: 24.0, r: 1.0 },
        z: fz,
        h: finH,
        mat: isTop ? "chrome" : "steel",
        tone: "hi",
        bevel: isTop ? 0.32 : 0.16,
        steps: 4,
        inner: topDetail
      });

      if (f < finCount - 1) {
        m.slab({
          name: `cooler.tower.${tw.side}.spine.${f}`,
          plan: { x: tw.x + 3.2, y: -12.2, w: 9.6, d: 19.4, r: 0.8 },
          z: fz + finH,
          h: gapH,
          mat: "copper",
          tone: "mid",
          bevel: 0.1,
          steps: 3
        });
      }
    }

    const topFinZ = finBaseZ + (finCount - 1) * (finH + gapH) + finH;
    pipeYs.forEach((py, pIdx) => {
      const isFrontCap = pIdx === pipeYs.length - 1;
      m.disc({
        name: `cooler.tower.${tw.side}.cap.${pIdx}`,
        cx: tw.pipeX,
        cy: py,
        z0: topFinZ,
        z1: topFinZ + 3.0,
        r: 1.65,
        mat: "chrome",
        tone: "hi",
        lit: isFrontCap,
        bevel: 0.25,
        anim: isFrontCap
          ? { kind: "pulse", speed: 2.2, phase: tw.side === "left" ? 0 : 1.1 }
          : undefined
      });
    });
  });

  const fanBoxY = 1.0;
  const fanBoxD = 11.2;
  const fanFrontY = fanBoxY + fanBoxD;
  const fanCornerDots = k.dotsSvg(
    [
      m.at([-6.8, fanFrontY, 22.0]),
      m.at([6.8, fanFrontY, 22.0]),
      m.at([-6.8, fanFrontY, 50.8]),
      m.at([6.8, fanFrontY, 50.8])
    ],
    { size: 0.5, tone: "mid" }
  );
  m.slab({
    name: "cooler.fan.frame",
    plan: { x: -8.5, y: fanBoxY, w: 17.0, d: fanBoxD, r: 1.6 },
    z: 20.0,
    h: 32.8,
    mat: "gunmetal",
    tone: "mid",
    bevel: 0.35,
    seamZ: 36.4,
    extra: fanCornerDots
  });

  const fanFrame = m.localFrame([0, fanFrontY, 36.4], [0, 1, 0], [0, 0, 1]);
  const fanBore = G.circleOf(fanFrame, 1.3, 7.1, P, 48);
  const fanBlades = m.anim(
    k.lineSvg(G.spokesOf(fanFrame, 1.3, 2.7, 7.1, 9, P, { sweep: 0.42 }), { tone: "hi" }),
    { kind: "spin", frame: fanFrame, s: 1.3, speed: 5.8, phase: 0 }
  );
  m.lathe({
    name: "cooler.fan.shroud",
    frame: fanFrame,
    profile: [
      [0, 7.9],
      [1.3, 7.9]
    ],
    mat: "gunmetal",
    tone: "hi",
    bevel: 0.18,
    inner: k.lineSvg(fanBore, { tone: "lo" }) + fanBlades
  });

  m.lathe({
    name: "cooler.fan.hub",
    frame: fanFrame,
    profile: [
      [1.3, 2.7],
      [2.3, 2.7]
    ],
    mat: "chrome",
    tone: "hi",
    bevel: 0.2,
    inner: k.lineSvg(G.circleOf(fanFrame, 2.3, 1.2, P, 20), { tone: "lo" })
  });

  return m.finalize({ audit });
}

function buildOrder(P, audit = false) {
  const m = createMonumentBuilder("order", P);

  m.slab({
    name: "nas.plinth",
    plan: { x: -27.5, y: -19.5, w: 37.0, d: 34.5, r: 2.0 },
    z: 0,
    h: 3.4,
    mat: "rubber",
    tone: "lo",
    bevel: 0.25
  });

  const sideVents = [0, 1, 2, 3, 4]
    .map((i) => sideLoop(m, -14.0 + i * 4.4, 14.0, -11.6 + i * 4.4, 42.0, 10.0, 0.5))
    .join("");
  m.slab({
    name: "nas.body",
    plan: { x: -28.0, y: -20.0, w: 38.0, d: 33.2, r: 2.2 },
    z: 3.4,
    h: 50.6,
    mat: "gunmetal",
    tone: "mid",
    bevel: 0.55,
    steps: 6,
    seamZ: 48.0,
    inner: k.lineSvg(sideVents, { tone: "faint" })
  });

  const sillLeds = k.dotsSvg(
    [
      m.at([-22.0, 16.4, 6.2]),
      m.at([-19.2, 16.4, 6.2]),
      m.at([-16.4, 16.4, 6.2]),
      m.at([-13.6, 16.4, 6.2]),
      m.at([4.5, 16.4, 6.2])
    ],
    { size: 0.58, tone: "hi" }
  );
  const usbSlot = frontLoop(m, 0.2, 5.2, 3.0, 7.2, 16.4, 0.35);
  m.slab({
    name: "nas.bezel.bottom",
    plan: { x: -28.0, y: 13.2, w: 38.0, d: 3.2, r: 0.9 },
    z: 3.4,
    h: 5.6,
    mat: "gunmetal",
    tone: "mid",
    bevel: 0.25,
    inner: k.lineSvg(usbSlot, { tone: "lo" }),
    extra: sillLeds
  });

  const headerRules = [14.0, 9.5]
    .map((len, idx) => topLine(m, [-24.0, 14.2 + idx * 1.1], [-24.0 + len, 14.2 + idx * 1.1], 54.0))
    .join("");
  m.slab({
    name: "nas.bezel.top",
    plan: { x: -28.0, y: 13.2, w: 38.0, d: 3.2, r: 0.9 },
    z: 48.6,
    h: 5.4,
    mat: "gunmetal",
    tone: "mid",
    bevel: 0.3,
    extra: k.lineSvg(headerRules, { tone: "lo", free: true })
  });

  m.slab({
    name: "nas.bezel.left",
    plan: { x: -28.0, y: 13.2, w: 3.4, d: 3.2, r: 0.7 },
    z: 9.0,
    h: 39.6,
    mat: "gunmetal",
    tone: "mid",
    bevel: 0.2
  });

  m.slab({
    name: "nas.bezel.right",
    plan: { x: 6.6, y: 13.2, w: 3.4, d: 3.2, r: 0.7 },
    z: 9.0,
    h: 39.6,
    mat: "gunmetal",
    tone: "mid",
    bevel: 0.2
  });

  const roofLouvers = [0, 1, 2, 3, 4]
    .map((i) => topOutline(m, { x: -23.0, y: -16.0 + i * 4.2, w: 22.0, d: 2.0, r: 0.7 }, 55.2, 3))
    .join("");
  m.slab({
    name: "nas.roof.grille",
    plan: { x: -25.0, y: -17.5, w: 26.0, d: 22.5, r: 1.5 },
    z: 54.0,
    h: 1.2,
    mat: "steel",
    tone: "mid",
    bevel: 0.2,
    inner: k.lineSvg(roofLouvers, { tone: "faint" })
  });

  m.disc({
    name: "nas.power.boss",
    cx: 3.5,
    cy: 6.5,
    z0: 54.0,
    z1: 55.6,
    r: 2.7,
    mat: "steel",
    tone: "mid",
    bevel: 0.18
  });

  [-20.5, -8.5].forEach((fx, idx) => {
    m.slab({
      name: `nas.rear.fan.${idx}`,
      plan: { x: fx, y: -22.2, w: 9.0, d: 2.2, r: 0.8 },
      z: 16.0,
      h: 24.0,
      mat: "steel",
      tone: "mid",
      bevel: 0.2
    });
  });

  m.slab({
    name: "nas.power.btn",
    plan: { x: -26.8, y: 16.4, w: 2.8, d: 0.8, r: 0.3 },
    z: 5.0,
    h: 2.4,
    mat: "chrome",
    tone: "hi",
    bevel: 0.12
  });

  const baySlideAnim = {
    kind: "slide",
    delta: [0, 3.2, 0],
    speed: 1.1,
    phase: 0.4,
    mode: "pingpong"
  };

  const bayXs = [-23.8, -16.1, -8.4, -0.7];
  bayXs.forEach((bx, idx) => {
    const pulled = idx === 0;
    const pullDist = pulled ? 6.0 : 0;

    if (pulled) {
      m.slab({
        name: "nas.bay0.sled",
        plan: { x: bx + 0.5, y: 13.2, w: 5.6, d: pullDist, r: 0.4 },
        z: 10.6,
        h: 35.8,
        mat: "steel",
        tone: "hi",
        bevel: 0.25,
        inner: k.lineSvg(
          topOutline(m, { x: bx + 1.2, y: 14.0, w: 4.2, d: pullDist - 1.4, r: 0.3 }, 46.4, 3),
          { tone: "lo" }
        ),
        anim: baySlideAnim
      });

      m.slab({
        name: "nas.bay0.rail.l",
        plan: { x: bx, y: 13.2, w: 0.5, d: pullDist, r: 0.15 },
        z: 12.0,
        h: 3.0,
        mat: "chrome",
        tone: "hi",
        bevel: 0.1
      });

      m.slab({
        name: "nas.bay0.rail.r",
        plan: { x: bx + 6.1, y: 13.2, w: 0.5, d: pullDist, r: 0.15 },
        z: 12.0,
        h: 3.0,
        mat: "chrome",
        tone: "hi",
        bevel: 0.1
      });
    }

    const caddyY = 13.2 + pullDist;
    const caddyD = pulled ? 3.2 : 3.8;
    const faceY = caddyY + caddyD;
    const ventSlots = [0, 1, 2, 3, 4, 5]
      .map((s) => frontLoop(m, bx + 1.1, 20.5 + s * 3.8, bx + 5.5, 22.3 + s * 3.8, faceY, 0.4))
      .join("");
    const caddyLed = m.anim(
      k.dotsSvg([m.at([bx + 3.3, faceY, 45.6])], {
        size: 0.55,
        tone: "hi"
      }),
      { kind: "blink", speed: 2.6 + idx * 0.45, phase: idx * 1.1 }
    );

    m.slab({
      name: `nas.caddy.${idx}`,
      plan: { x: bx, y: caddyY, w: 6.6, d: caddyD, r: 0.6 },
      z: 9.4,
      h: 38.6,
      mat: pulled ? "chrome" : "steel",
      tone: "hi",
      lit: pulled,
      bevel: 0.3,
      inner: k.lineSvg(ventSlots, { tone: "lo" }),
      extra: caddyLed,
      anim: pulled ? baySlideAnim : undefined
    });

    const latchFace = faceY + 1.1;
    const keyHole = frontLoop(m, bx + 2.6, 12.6, bx + 4.0, 14.0, latchFace, 0.5);
    m.slab({
      name: `nas.latch.${idx}`,
      plan: { x: bx + 0.9, y: faceY, w: 4.8, d: 1.1, r: 0.35 },
      z: 11.2,
      h: 6.4,
      mat: "chrome",
      tone: "hi",
      lit: pulled,
      bevel: 0.18,
      inner: k.lineSvg(keyHole, { tone: "lo" }),
      anim: pulled ? baySlideAnim : undefined
    });
  });

  const sx = 22.4;
  const sy = -7.5;

  m.slab({
    name: "ups.pedestal",
    plan: { x: 14.0, y: -15.5, w: 15.6, d: 21.0, r: 2.2 },
    z: 0,
    h: 5.2,
    mat: "gunmetal",
    tone: "lo",
    bevel: 0.35,
    extra: k.dotsSvg(
      [m.at([16.8, 5.5, 2.8]), m.at([19.8, 5.5, 2.8]), m.at([22.8, 5.5, 2.8])],
      { size: 0.5, tone: "hi" }
    )
  });

  m.disc({
    name: "ups.status.pod",
    cx: 22.4,
    cy: 2.2,
    z0: 5.2,
    z1: 8.6,
    r: 2.4,
    mat: "chrome",
    tone: "hi",
    bevel: 0.18,
    inner: k.lineSvg(topRing(m, 22.4, 2.2, 1.2, 8.6, 16), { tone: "lo" })
  });

  m.slab({
    name: "ups.bus.junction",
    plan: { x: 14.0, y: -11.5, w: 2.6, d: 9.0, r: 0.5 },
    z: 5.2,
    h: 21.5,
    mat: "steel",
    tone: "mid",
    bevel: 0.2
  });

  m.slab({
    name: "ups.busbar.0",
    plan: { x: 10.0, y: -10.2, w: 4.0, d: 2.4, r: 0.3 },
    z: 16.0,
    h: 1.8,
    mat: "copper",
    tone: "hi",
    bevel: 0.15
  });

  m.slab({
    name: "ups.busbar.1",
    plan: { x: 10.0, y: -6.2, w: 4.0, d: 2.4, r: 0.3 },
    z: 21.5,
    h: 1.8,
    mat: "copper",
    tone: "hi",
    bevel: 0.15
  });

  m.disc({
    name: "ups.insulator",
    cx: sx,
    cy: sy,
    z0: 5.2,
    z1: 8.4,
    r: 5.8,
    mat: "rubber",
    tone: "lo",
    bevel: 0.18
  });

  m.disc({
    name: "ups.drum.lower",
    cx: sx,
    cy: sy,
    z0: 8.4,
    z1: 23.8,
    r: 5.4,
    mat: "steel",
    tone: "hi",
    bevel: 0.15,
    inner: k.lineSvg(
      k.sideArc(m.plot.x + sx, m.plot.y + sy, 5.4, PAD_Z + 16.0, P, 32),
      { tone: "faint" }
    )
  });

  m.disc({
    name: "ups.clamp.band",
    cx: sx,
    cy: sy,
    z0: 23.8,
    z1: 26.6,
    r: 5.75,
    mat: "chrome",
    tone: "mid",
    bevel: 0.2
  });

  m.disc({
    name: "ups.drum.upper",
    cx: sx,
    cy: sy,
    z0: 26.6,
    z1: 42.2,
    r: 5.4,
    mat: "steel",
    tone: "hi",
    bevel: 0.2,
    inner: k.lineSvg(
      k.sideArc(m.plot.x + sx, m.plot.y + sy, 5.4, PAD_Z + 34.4, P, 32),
      { tone: "faint" }
    )
  });

  m.disc({
    name: "ups.dome.shoulder",
    cx: sx,
    cy: sy,
    z0: 42.2,
    z1: 45.2,
    r: 4.5,
    mat: "gunmetal",
    tone: "mid",
    bevel: 0.22
  });

  m.disc({
    name: "ups.dome.cap",
    cx: sx,
    cy: sy,
    z0: 45.2,
    z1: 48.2,
    r: 3.1,
    mat: "chrome",
    tone: "hi",
    bevel: 0.25
  });

  m.tube({
    name: "ups.backup.cable",
    waypoints: [
      [sx, sy, 48.2],
      [sx, sy, 66.0],
      [3.5, 6.5, 66.0],
      [3.5, 6.5, 55.6]
    ],
    r: 1.1,
    bend: 4.2,
    flanges: [true, true],
    flangeR: 1.85,
    flangeL: 1.05,
    mat: "gunmetal",
    flangeMat: "chrome",
    tone: "hi",
    rings: { pitch: 2.2, twist: 1.2, cross: true, fade: [0.1, 0.55] },
    anim: { kind: "flow", speed: 2.2, phase: 0.3 }
  });

  return m.finalize({ audit });
}

function buildPayment(P, audit = false) {
  const m = createMonumentBuilder("payment", P);

  m.slab({
    name: "vault.plinth",
    plan: { x: -28.0, y: -20.0, w: 30.0, d: 31.0, r: 2.0 },
    z: 0,
    h: 4.0,
    mat: "gunmetal",
    tone: "lo",
    bevel: 0.35
  });

  m.slab({
    name: "vault.body",
    plan: { x: -27.0, y: -19.0, w: 28.0, d: 29.5, r: 2.4 },
    z: 4.0,
    h: 39.5,
    mat: "gunmetal",
    tone: "mid",
    bevel: 0.75,
    steps: 6,
    seamZ: 9.0
  });

  const roofCorners = [
    [-23.5, -15.5],
    [-2.5, -15.5],
    [-23.5, 7.0],
    [-2.5, 7.0]
  ];
  const roofRings = roofCorners.map(([rx, ry]) => topRing(m, rx, ry, 1.5, 45.7, 14)).join("");
  const roofDots = k.dotsSvg(
    roofCorners.map(([rx, ry]) => m.at([rx, ry, 45.7])),
    { size: 0.5, tone: "mid" }
  );
  m.slab({
    name: "vault.roof",
    plan: { x: -26.2, y: -18.2, w: 26.4, d: 27.9, r: 2.0 },
    z: 43.5,
    h: 2.2,
    mat: "steel",
    tone: "hi",
    bevel: 0.35,
    inner:
      k.lineSvg(topOutline(m, { x: -21.0, y: -13.0, w: 16.0, d: 17.5, r: 1.2 }, 45.7, 4), {
        tone: "faint"
      }) + k.lineSvg(roofRings, { tone: "lo" }),
    extra: roofDots
  });

  m.disc({
    name: "vault.coax.boss",
    cx: -6.5,
    cy: 2.5,
    z0: 45.7,
    z1: 47.4,
    r: 2.4,
    mat: "chrome",
    tone: "mid",
    bevel: 0.18
  });

  const vx = -13.5;
  const vy = 10.5;
  const vz = 24.5;
  const vaultFrame = m.localFrame([vx, vy, vz], [0, 1, 0], [0, 0, 1]);

  const jambBolts = G.dotsOf(vaultFrame, 1.8, 10.2, 12, P, { all: true });
  m.lathe({
    name: "vault.door.jamb",
    frame: vaultFrame,
    profile: [
      [0, 11.4],
      [1.8, 11.4]
    ],
    mat: "steel",
    tone: "mid",
    bevel: 0.25,
    extra: k.dotsSvg(jambBolts, { size: 0.45, tone: "mid" })
  });

  m.lathe({
    name: "vault.door.plug",
    frame: vaultFrame,
    profile: [
      [1.8, 9.2],
      [4.0, 9.2],
      [4.0, 6.8],
      [5.2, 6.8]
    ],
    mat: "chrome",
    tone: "hi",
    bevel: 0.25,
    inner: k.lineSvg(G.circleOf(vaultFrame, 4.0, 7.8, P, 40), { tone: "lo" })
  });

  m.slab({
    name: "vault.hinge.upper",
    plan: { x: -1.8, y: 10.5, w: 2.6, d: 3.4, r: 0.6 },
    z: 28.5,
    h: 5.5,
    mat: "chrome",
    tone: "hi",
    bevel: 0.2
  });

  m.slab({
    name: "vault.hinge.lower",
    plan: { x: -1.8, y: 10.5, w: 2.6, d: 3.4, r: 0.6 },
    z: 15.0,
    h: 5.5,
    mat: "chrome",
    tone: "hi",
    bevel: 0.2
  });

  m.lathe({
    name: "vault.wheel.shaft",
    frame: vaultFrame,
    profile: [
      [5.2, 1.7],
      [7.2, 1.7]
    ],
    mat: "steel",
    tone: "mid",
    bevel: 0.1
  });

  const wheelOwner = "vault.wheel";
  m.lathe({
    name: "vault.wheel.hub",
    frame: vaultFrame,
    profile: [
      [7.2, 2.3],
      [8.2, 2.3]
    ],
    mat: "chrome",
    tone: "hi",
    lit: true,
    bevel: 0.14,
    owner: wheelOwner
  });

  const wheelRimPaths = G.ringBand(7.2, 8.2, 5.2, 6.5, vaultFrame, P, { hole: [8.2, 5.2] });
  m.put({
    name: "vault.wheel.rim",
    at: [vx, vy + 7.7, vz],
    mat: "chrome",
    svg: k.solidSvg(wheelRimPaths, { tone: "hi", lit: true }),
    shapes: [A.ring(vaultFrame, 7.2, 8.2, 5.2, 6.5, { owner: wheelOwner })]
  });

  const wheelTurnAnim = {
    kind: "osc",
    frame: vaultFrame,
    s: 8.55,
    amp: 0.65,
    speed: 1.5,
    phase: 0.2
  };
  [Math.PI / 4, (3 * Math.PI) / 4, (5 * Math.PI) / 4, (7 * Math.PI) / 4].forEach((ang, sIdx) => {
    const ca = Math.cos(ang);
    const sa = Math.sin(ang);
    const r0 = 1.9;
    const r1 = 6.0;
    const W = 0.52;
    const poly = [
      [r0 * ca + W * sa, r0 * sa - W * ca],
      [r1 * ca + W * sa, r1 * sa - W * ca],
      [r1 * ca - W * sa, r1 * sa + W * ca],
      [r0 * ca - W * sa, r0 * sa + W * ca]
    ];
    const midR = (r0 + r1) / 2;
    const wPt = G.pointOf(vaultFrame, 8.55, midR, ang);
    m.put({
      name: `vault.wheel.spoke.${sIdx}`,
      at: [wPt[0] - m.plot.x, wPt[1] - m.plot.y, wPt[2] - PAD_Z],
      mat: "chrome",
      svg: k.solidSvg(G.prismOf(vaultFrame, poly, 8.2, 8.9, P), { tone: "hi", lit: true }),
      shapes: [A.prism(vaultFrame, poly, 8.2, 8.9, { owner: wheelOwner })],
      anim: wheelTurnAnim
    });
  });

  m.lathe({
    name: "vault.wheel.nut",
    frame: vaultFrame,
    profile: [
      [8.9, 2.0],
      [9.7, 2.0]
    ],
    mat: "chrome",
    tone: "hi",
    lit: true,
    bevel: 0.16,
    owner: wheelOwner
  });

  m.slab({
    name: "pos.base",
    plan: { x: 7.0, y: -16.5, w: 21.0, d: 35.0, r: 2.8 },
    z: 0,
    h: 2.4,
    mat: "rubber",
    tone: "lo",
    bevel: 0.25
  });

  m.slab({
    name: "pos.chassis.lower",
    plan: { x: 6.5, y: -17.0, w: 22.0, d: 36.0, r: 3.0 },
    z: 2.4,
    h: 6.2,
    mat: "gunmetal",
    tone: "mid",
    bevel: 0.4
  });

  m.slab({
    name: "pos.card.slot.lip",
    plan: { x: 10.0, y: 19.0, w: 15.0, d: 1.6, r: 0.5 },
    z: 4.8,
    h: 3.0,
    mat: "steel",
    tone: "mid",
    bevel: 0.18
  });

  const emvChip =
    topOutline(m, { x: 15.5, y: 21.6, w: 4.0, d: 3.0, r: 0.5 }, 7.0, 3) +
    topOutline(m, { x: 12.6, y: 25.0, w: 9.8, d: 0.9, r: 0.2 }, 7.0, 2);
  m.slab({
    name: "pos.smartcard",
    plan: { x: 11.6, y: 20.6, w: 11.8, d: 5.8, r: 0.8 },
    z: 5.9,
    h: 1.1,
    mat: "chrome",
    tone: "hi",
    bevel: 0.14,
    inner: k.lineSvg(emvChip, { tone: "lo" })
  });

  m.slab({
    name: "pos.keypad.deck",
    plan: { x: 7.0, y: 1.5, w: 21.0, d: 17.0, r: 1.8 },
    z: 8.6,
    h: 3.2,
    mat: "gunmetal",
    tone: "mid",
    bevel: 0.3,
    inner: k.lineSvg(
      topOutline(m, { x: 9.6, y: 2.8, w: 15.8, d: 14.4, r: 1.0 }, 11.8, 3),
      { tone: "lo" }
    )
  });

  m.slab({
    name: "pos.shield.left",
    plan: { x: 7.0, y: 2.0, w: 2.2, d: 15.8, r: 0.6 },
    z: 11.8,
    h: 3.2,
    mat: "gunmetal",
    tone: "mid",
    bevel: 0.2
  });

  m.slab({
    name: "pos.shield.right",
    plan: { x: 25.8, y: 2.0, w: 2.2, d: 15.8, r: 0.6 },
    z: 11.8,
    h: 3.2,
    mat: "gunmetal",
    tone: "mid",
    bevel: 0.2
  });

  const keyCols = [10.4, 15.6, 20.8];
  const keyRows = [
    { y: 3.6, h: 2.3 },
    { y: 8.2, h: 1.9 },
    { y: 12.8, h: 1.5 }
  ];
  keyRows.forEach((row, rIdx) => {
    keyCols.forEach((kx, cIdx) => {
      const isEnter = rIdx === 2 && cIdx === 2;
      m.slab({
        name: `pos.key.${rIdx}.${cIdx}`,
        plan: { x: kx, y: row.y, w: 3.8, d: 3.4, r: 0.6 },
        z: 11.8,
        h: row.h,
        mat: isEnter ? "chrome" : "steel",
        tone: "hi",
        bevel: 0.18,
        inner: k.lineSvg(
          topOutline(m, { x: kx + 0.7, y: row.y + 0.6, w: 2.4, d: 2.2, r: 0.3 }, 11.8 + row.h, 3),
          { tone: "faint" }
        )
      });
    });
  });

  const screenBackY = 1.5 - 2.0;
  const screenBars = m.anim(
    k.lineSvg(
      frontLoop(m, 10.6, 18.8, 24.4, 20.6, screenBackY, 0.4) +
        frontLoop(m, 10.6, 15.6, 19.5, 17.4, screenBackY, 0.4),
      { tone: "mid" }
    ),
    { kind: "pulse", speed: 2.0, phase: 1.2 }
  );
  const posScreen = m.recess({
    clipId: "kx-city-pos-screen",
    x0: 9.2,
    x1: 25.8,
    z0: 14.2,
    z1: 21.8,
    r: 1.2,
    depth: 2.0,
    faceY: 1.5,
    face: "front",
    insideSvg: screenBars
  });
  m.slab({
    name: "pos.display.tower",
    plan: { x: 7.0, y: -10.5, w: 21.0, d: 12.0, r: 1.8 },
    z: 8.6,
    h: 14.8,
    mat: "gunmetal",
    tone: "mid",
    bevel: 0.4,
    extra: posScreen
  });

  const nfcRings = m.anim(
    k.lineSvg(
      topRing(m, 17.5, -4.5, 3.6, 24.8, 24) + topRing(m, 17.5, -4.5, 2.0, 24.8, 18),
      { tone: "lo" }
    ),
    { kind: "pulse", speed: 2.6, phase: 0.5 }
  );
  const nfcLeds = m.anim(
    k.dotsSvg(
      [
        m.at([13.0, -0.4, 24.8]),
        m.at([16.0, -0.4, 24.8]),
        m.at([19.0, -0.4, 24.8]),
        m.at([22.0, -0.4, 24.8])
      ],
      { size: 0.48, tone: "hi" }
    ),
    { kind: "pulse", speed: 2.6, phase: 0.5 }
  );
  m.slab({
    name: "pos.nfc.pad",
    plan: { x: 9.2, y: -9.5, w: 16.6, d: 10.0, r: 1.6 },
    z: 23.4,
    h: 1.4,
    mat: "steel",
    tone: "hi",
    bevel: 0.25,
    inner: nfcRings,
    extra: nfcLeds
  });

  m.slab({
    name: "pos.printer.hood",
    plan: { x: 7.5, y: -16.8, w: 20.0, d: 6.3, r: 1.6 },
    z: 8.6,
    h: 12.4,
    mat: "steel",
    tone: "mid",
    bevel: 0.35
  });

  const receiptRules = [8.5, 6.0, 7.5]
    .map((len, i) => topLine(m, [16.5, -15.4 + i * 0.9], [16.5 + len, -15.4 + i * 0.9], 24.6))
    .join("");
  m.slab({
    name: "pos.receipt.paper",
    plan: { x: 15.5, y: -16.0, w: 10.5, d: 3.2, r: 0.4 },
    z: 21.0,
    h: 3.6,
    mat: "chrome",
    tone: "hi",
    bevel: 0.15,
    extra: k.lineSvg(receiptRules, { tone: "lo", free: true })
  });

  m.disc({
    name: "pos.coax.boss",
    cx: 11.5,
    cy: -13.8,
    z0: 21.0,
    z1: 22.8,
    r: 2.3,
    mat: "chrome",
    tone: "mid",
    bevel: 0.16
  });

  m.tube({
    name: "payment.escrow.coax",
    waypoints: [
      [11.5, -13.8, 22.8],
      [11.5, -13.8, 58.0],
      [-6.5, 2.5, 58.0],
      [-6.5, 2.5, 47.4]
    ],
    r: 1.05,
    bend: 4.2,
    flanges: [true, true],
    flangeR: 1.75,
    flangeL: 1.0,
    mat: "gunmetal",
    flangeMat: "chrome",
    tone: "hi",
    rings: { pitch: 2.4, twist: 1.0, cross: true, fade: [0.1, 0.55] },
    anim: { kind: "flow", speed: 2.4, phase: 0.6 }
  });

  return m.finalize({ audit });
}

function buildSearch(P, audit = false) {
  const m = createMonumentBuilder("search", P);

  m.slab({
    name: "ddr.substrate",
    plan: { x: -29.5, y: -24.5, w: 59.0, d: 49.0, r: 2.4 },
    z: 0,
    h: 2.0,
    mat: "pcb",
    tone: "lo",
    bevel: 0.3,
    inner: k.lineSvg(
      topOutline(m, { x: -28.0, y: -23.0, w: 56.0, d: 38.0, r: 1.6 }, 2.0, 4),
      { tone: "faint" }
    )
  });

  m.slab({
    name: "ddr.spd.controller",
    plan: { x: -21.5, y: 16.5, w: 7.5, d: 5.5, r: 0.7 },
    z: 2.0,
    h: 2.8,
    mat: "gunmetal",
    tone: "mid",
    bevel: 0.2,
    inner: k.lineSvg(
      topOutline(m, { x: -20.3, y: 17.5, w: 5.1, d: 3.5, r: 0.4 }, 4.8, 3),
      { tone: "lo" }
    )
  });

  for (let i = 0; i < 8; i++) {
    const cx = -26.0 + i * 7.0;

    m.slab({
      name: `ddr.slot.${i}`,
      plan: { x: cx - 1.9, y: -19.5, w: 3.8, d: 30.0, r: 0.5 },
      z: 2.0,
      h: 4.2,
      mat: "gunmetal",
      tone: "lo",
      bevel: 0.16,
      steps: 3
    });

    m.slab({
      name: `ddr.latch.rear.${i}`,
      plan: { x: cx - 1.45, y: -22.3, w: 2.9, d: 2.8, r: 0.5 },
      z: 2.0,
      h: 9.8,
      mat: "chrome",
      tone: "mid",
      bevel: 0.18,
      steps: 3
    });

    m.slab({
      name: `ddr.latch.front.${i}`,
      plan: { x: cx - 1.45, y: 10.5, w: 2.9, d: 2.9, r: 0.5 },
      z: 2.0,
      h: 10.2,
      mat: "chrome",
      tone: "hi",
      bevel: 0.2,
      steps: 3
    });

    const frontRibs = frontLoop(m, cx - 0.65, 14.0, cx + 0.65, 32.0, 9.8, 0.3);
    const sideDetail =
      i === 7
        ? sideLoop(m, -15.5, 16.0, -4.5, 31.0, cx + 1.25, 0.6) +
          sideLoop(m, -1.5, 16.0, 7.5, 31.0, cx + 1.25, 0.6)
        : "";
    m.slab({
      name: `ddr.dimm.${i}`,
      plan: { x: cx - 1.25, y: -18.6, w: 2.5, d: 28.4, r: 0.4 },
      z: 6.2,
      h: 29.0,
      mat: i % 2 === 0 ? "gunmetal" : "steel",
      tone: "hi",
      bevel: 0.22,
      steps: 3,
      seamZ: 11.4,
      inner: k.lineSvg(frontRibs + sideDetail, { tone: "lo" })
    });

    const diffuserNotches = [-12.0, -6.0, 0.0, 5.0]
      .map((ny) => topLine(m, [cx - 0.95, ny], [cx + 0.95, ny], 39.4))
      .join("");
    m.slab({
      name: `ddr.diffuser.${i}`,
      plan: { x: cx - 0.95, y: -17.2, w: 1.9, d: 25.6, r: 0.4 },
      z: 35.2,
      h: 4.2,
      mat: "chrome",
      tone: "hi",
      bevel: 0.2,
      steps: 3,
      inner: k.lineSvg(diffuserNotches, { tone: "lo" }),
      anim: { kind: "pulse", speed: 2.4, phase: i * 0.55 }
    });
  }

  const gy = 19.2;

  m.slab({
    name: "gantry.pedestal.left",
    plan: { x: -29.2, y: 16.4, w: 5.4, d: 5.6, r: 1.0 },
    z: 2.0,
    h: 6.2,
    mat: "gunmetal",
    tone: "mid",
    bevel: 0.25
  });

  m.slab({
    name: "gantry.pedestal.right",
    plan: { x: 22.8, y: 16.4, w: 5.4, d: 5.6, r: 1.0 },
    z: 2.0,
    h: 6.2,
    mat: "gunmetal",
    tone: "mid",
    bevel: 0.25
  });

  m.disc({
    name: "gantry.column.left",
    cx: -26.5,
    cy: gy,
    z0: 8.2,
    z1: 44.5,
    r: 2.0,
    mat: "chrome",
    tone: "mid",
    bevel: 0.15
  });

  m.disc({
    name: "gantry.column.right",
    cx: 25.5,
    cy: gy,
    z0: 8.2,
    z1: 44.5,
    r: 2.0,
    mat: "chrome",
    tone: "mid",
    bevel: 0.15
  });

  m.slab({
    name: "gantry.cap.left",
    plan: { x: -29.0, y: 16.6, w: 5.0, d: 5.2, r: 0.9 },
    z: 44.5,
    h: 5.2,
    mat: "gunmetal",
    tone: "mid",
    bevel: 0.25,
    extra: k.dotsSvg([m.at([-26.5, gy, 49.7])], { size: 0.5, tone: "hi" })
  });

  m.slab({
    name: "gantry.cap.right",
    plan: { x: 23.0, y: 16.6, w: 5.0, d: 5.2, r: 0.9 },
    z: 44.5,
    h: 5.2,
    mat: "gunmetal",
    tone: "mid",
    bevel: 0.25,
    extra: k.dotsSvg([m.at([25.5, gy, 49.7])], { size: 0.5, tone: "hi" })
  });

  const motorFrame = m.localFrame([28.0, gy, 47.1], [1, 0, 0], [0, 0, 1]);
  m.lathe({
    name: "gantry.stepper.motor",
    frame: motorFrame,
    profile: [
      [0, 2.1],
      [2.4, 2.1]
    ],
    mat: "steel",
    tone: "mid",
    bevel: 0.16
  });

  const fullTicks = k.topTicks(
    m.plot.x - 22.5,
    m.plot.x + 21.5,
    3.5,
    2,
    m.plot.y + 18.0,
    PAD_Z + 48.5,
    [1.1, 2.0],
    m.P
  );
  m.slab({
    name: "gantry.rail.full",
    plan: { x: -24.0, y: 17.8, w: 47.0, d: 2.8, r: 0.5 },
    z: 45.7,
    h: 2.8,
    mat: "steel",
    tone: "mid",
    bevel: 0.2,
    inner:
      k.lineSvg(fullTicks.minor, { tone: "lo" }) + k.lineSvg(fullTicks.major, { tone: "mid" })
  });

  const carriageSlideAnim = {
    kind: "slide",
    delta: [16.0, 0, 0],
    speed: 1.35,
    phase: 0.2,
    mode: "pingpong"
  };

  m.slab({
    name: "gantry.head.carriage",
    plan: { x: -13.0, y: 14.8, w: 9.0, d: 7.4, r: 1.0 },
    z: 48.5,
    h: 5.4,
    mat: "chrome",
    tone: "hi",
    lit: true,
    bevel: 0.3,
    inner: k.lineSvg(
      topOutline(m, { x: -11.6, y: 16.2, w: 6.2, d: 4.6, r: 0.6 }, 53.9, 3),
      { tone: "lo" }
    ),
    extra: k.dotsSvg([m.at([-10.5, 22.2, 51.2]), m.at([-6.5, 22.2, 51.2])], {
      size: 0.52,
      tone: "hi"
    }),
    anim: carriageSlideAnim
  });

  const lensFrame = m.localFrame([-8.5, 14.8, 51.0], [0, -1, 0], [0, 0, 1]);
  m.lathe({
    name: "gantry.optical.barrel",
    frame: lensFrame,
    profile: [
      [0, 2.2],
      [2.0, 2.2],
      [2.0, 1.7],
      [4.4, 1.7]
    ],
    mat: "chrome",
    tone: "hi",
    lit: true,
    bevel: 0.16,
    anim: carriageSlideAnim
  });

  m.disc({
    name: "gantry.laser.nozzle",
    cx: -8.5,
    cy: 16.0,
    z0: 46.2,
    z1: 48.5,
    r: 1.4,
    mat: "chrome",
    tone: "hi",
    lit: true,
    bevel: 0.14,
    anim: carriageSlideAnim
  });

  return m.finalize({ audit });
}

function buildReview(P, audit = false) {
  const m = createMonumentBuilder("review", P);

  m.slab({
    name: "blade.chassis.floor",
    plan: { x: -28.0, y: -24.0, w: 56.0, d: 27.0, r: 2.0 },
    z: 0,
    h: 5.0,
    mat: "gunmetal",
    tone: "lo",
    bevel: 0.35
  });

  m.slab({
    name: "blade.chassis.rear",
    plan: { x: -28.0, y: -24.0, w: 56.0, d: 4.0, r: 1.0 },
    z: 5.0,
    h: 39.0,
    mat: "gunmetal",
    tone: "mid",
    bevel: 0.35
  });

  [-16.0, 16.0].forEach((px, idx) => {
    const psuFrame = m.localFrame([px, -22.0, 46.4], [0, 0, 1], [1, 0, 0]);
    const psuBlades = m.anim(
      k.lineSvg(G.spokesOf(psuFrame, 0, 0.9, 2.6, 6, P, { sweep: 0.35 }), { tone: "hi" }),
      { kind: "spin", frame: psuFrame, speed: idx === 0 ? 5.0 : -4.7, phase: idx * 0.7 }
    );
    m.disc({
      name: `blade.psu.turret.${idx}`,
      cx: px,
      cy: -22.0,
      z0: 44.0,
      z1: 46.4,
      r: 3.1,
      mat: "steel",
      tone: "mid",
      bevel: 0.18,
      inner:
        k.lineSvg(topRing(m, px, -22.0, 2.6, 46.4, 24) + topRing(m, px, -22.0, 0.9, 46.4, 14), {
          tone: "lo"
        }) + psuBlades
    });
  });

  m.slab({
    name: "blade.chassis.left",
    plan: { x: -28.0, y: -20.0, w: 4.0, d: 23.0, r: 0.8 },
    z: 5.0,
    h: 39.0,
    mat: "gunmetal",
    tone: "mid",
    bevel: 0.3,
    extra: k.dotsSvg([m.at([-26.0, 3.0, 12.0]), m.at([-26.0, 3.0, 38.0])], {
      size: 0.5,
      tone: "mid"
    })
  });

  const rightChassSlots = [0, 1, 2, 3]
    .map((s) => sideLoop(m, -17.0 + s * 4.5, 12.0, -14.5 + s * 4.5, 36.0, 28.0, 0.5))
    .join("");
  m.slab({
    name: "blade.chassis.right",
    plan: { x: 24.0, y: -20.0, w: 4.0, d: 23.0, r: 0.8 },
    z: 5.0,
    h: 39.0,
    mat: "gunmetal",
    tone: "mid",
    bevel: 0.3,
    inner: k.lineSvg(rightChassSlots, { tone: "faint" }),
    extra: k.dotsSvg([m.at([26.0, 3.0, 12.0]), m.at([26.0, 3.0, 38.0])], {
      size: 0.5,
      tone: "mid"
    })
  });

  m.slab({
    name: "blade.chassis.sill",
    plan: { x: -24.0, y: -0.8, w: 48.0, d: 3.8, r: 0.7 },
    z: 5.0,
    h: 12.6,
    mat: "steel",
    tone: "mid",
    bevel: 0.25
  });

  [-14.5, 16.5].forEach((bx, idx) => {
    m.disc({
      name: `blade.sill.port.${idx}`,
      cx: bx,
      cy: 1.1,
      z0: 17.6,
      z1: 19.2,
      r: 2.1,
      mat: "chrome",
      tone: "mid",
      bevel: 0.15
    });
  });

  const bladeSpecs = [
    { x: -21.8, raised: true, mat: "chrome" },
    { x: -10.4, raised: false, mat: "steel" },
    { x: 1.0, raised: false, mat: "gunmetal" },
    { x: 12.4, raised: false, mat: "steel" }
  ];

  const bladeSlideAnim = {
    kind: "slide",
    delta: [0, 0, 3.2],
    speed: 1.0,
    phase: 0.5,
    mode: "pingpong"
  };

  bladeSpecs.forEach((bl, idx) => {
    const zLift = bl.raised ? 8.0 : 0;
    const z0 = 5.0 + zLift;
    const h = 36.0;
    const zTop = z0 + h;

    if (bl.raised) {
      m.slab({
        name: "blade.rail.left",
        plan: { x: -23.1, y: -13.5, w: 1.3, d: 5.0, r: 0.3 },
        z: 5.0,
        h: 42.0,
        mat: "chrome",
        tone: "mid",
        bevel: 0.12
      });

      m.slab({
        name: "blade.rail.right",
        plan: { x: -12.4, y: -13.5, w: 1.2, d: 5.0, r: 0.3 },
        z: 5.0,
        h: 42.0,
        mat: "chrome",
        tone: "mid",
        bevel: 0.12
      });
    }

    const frontFaceY = -1.2;
    const bladeVents = [0, 1, 2, 3]
      .map((v) => frontLoop(m, bl.x + 1.5, z0 + 14.0 + v * 4.5, bl.x + 7.9, z0 + 16.2 + v * 4.5, frontFaceY, 0.4))
      .join("");
    const bladeLeds = k.dotsSvg(
      [m.at([bl.x + 2.5, frontFaceY, zTop - 3.0]), m.at([bl.x + 4.8, frontFaceY, zTop - 3.0])],
      { size: 0.52, tone: "hi" }
    );

    m.slab({
      name: `blade.sled.${idx}`,
      plan: { x: bl.x, y: -19.2, w: 9.4, d: 18.0, r: 0.9 },
      z: z0,
      h,
      mat: bl.mat,
      tone: "hi",
      lit: bl.raised,
      bevel: 0.3,
      inner: k.lineSvg(bladeVents, { tone: "lo" }),
      extra: bladeLeds,
      anim: bl.raised ? bladeSlideAnim : undefined
    });

    const sinkTop = zTop + 2.8;
    const sinkRibs = [-16.6, -14.4, -12.2, -10.0]
      .map((ry) => topLine(m, [bl.x + 1.2, ry], [bl.x + 8.2, ry], sinkTop))
      .join("");
    m.slab({
      name: `blade.heatsink.${idx}`,
      plan: { x: bl.x + 1.2, y: -18.0, w: 7.0, d: 9.6, r: 0.6 },
      z: zTop,
      h: 2.8,
      mat: "steel",
      tone: "hi",
      lit: bl.raised,
      bevel: 0.2,
      inner: k.lineSvg(sinkRibs, { tone: "lo" }),
      anim: bl.raised ? bladeSlideAnim : undefined
    });

    const leverH = bl.raised ? 4.4 : 2.4;
    m.slab({
      name: `blade.ejector.${idx}`,
      plan: { x: bl.x + 1.0, y: -6.2, w: 7.4, d: 4.0, r: 0.6 },
      z: zTop,
      h: leverH,
      mat: "chrome",
      tone: "hi",
      lit: bl.raised,
      bevel: 0.2,
      extra: k.dotsSvg([m.at([bl.x + 6.8, -4.2, zTop + leverH])], { size: 0.48, tone: "hi" }),
      anim: bl.raised ? bladeSlideAnim : undefined
    });
  });

  m.slab({
    name: "rr.mezzanine.pcb",
    plan: { x: -27.5, y: 7.8, w: 55.0, d: 17.2, r: 2.0 },
    z: 0,
    h: 2.4,
    mat: "pcb",
    tone: "lo",
    bevel: 0.25
  });

  m.slab({
    name: "rr.switch.body",
    plan: { x: -25.5, y: 9.0, w: 51.0, d: 12.8, r: 1.5 },
    z: 2.4,
    h: 11.0,
    mat: "gunmetal",
    tone: "mid",
    bevel: 0.35
  });

  const asicRibs = [11.6, 13.8, 16.0, 18.2]
    .map((ry) => topLine(m, [-8.5, ry], [8.5, ry], 16.2))
    .join("");
  m.slab({
    name: "rr.asic.heatsink",
    plan: { x: -8.5, y: 10.4, w: 17.0, d: 9.2, r: 0.8 },
    z: 13.4,
    h: 2.8,
    mat: "steel",
    tone: "hi",
    bevel: 0.22,
    inner: k.lineSvg(asicRibs, { tone: "lo" })
  });

  [-20.5, 14.5].forEach((cx, idx) => {
    m.slab({
      name: `rr.mtls.chip.${idx}`,
      plan: { x: cx, y: 10.6, w: 6.0, d: 5.0, r: 0.5 },
      z: 13.4,
      h: 1.6,
      mat: "chrome",
      tone: "mid",
      bevel: 0.15
    });
  });

  m.slab({
    name: "rr.faceplate",
    plan: { x: -26.0, y: 21.8, w: 52.0, d: 2.2, r: 0.7 },
    z: 2.4,
    h: 11.6,
    mat: "steel",
    tone: "hi",
    bevel: 0.25,
    extra: k.dotsSvg(
      [m.at([-23.8, 24.0, 11.8]), m.at([23.8, 24.0, 11.8])],
      { size: 0.5, tone: "hi" }
    )
  });

  const sfpXs = [-20.5, -11.5, 5.5, 14.5];
  sfpXs.forEach((sx, idx) => {
    const bore = frontLoop(m, sx + 0.9, 5.8, sx + 5.1, 9.6, 26.4, 0.35);
    const led = m.anim(
      k.dotsSvg([m.at([sx + 1.4, 25.2, 10.6]), m.at([sx + 4.6, 25.2, 10.6])], {
        size: 0.42,
        tone: "hi"
      }),
      { kind: "blink", speed: 2.9 + idx * 0.35, phase: idx * 0.85 }
    );
    m.slab({
      name: `rr.sfp.cage.${idx}`,
      plan: { x: sx, y: 24.0, w: 6.0, d: 2.4, r: 0.4 },
      z: 4.8,
      h: 5.8,
      mat: "chrome",
      tone: "hi",
      bevel: 0.18,
      inner: k.lineSvg(bore, { tone: "lo" }),
      extra: led
    });
  });

  [
    { startX: -19.5, endX: -14.5 },
    { startX: 11.5, endX: 16.5 }
  ].forEach((pair, idx) => {
    m.disc({
      name: `rr.uplink.boss.${idx}`,
      cx: pair.startX,
      cy: 19.2,
      z0: 13.4,
      z1: 15.0,
      r: 2.1,
      mat: "chrome",
      tone: "mid",
      bevel: 0.15
    });

    m.tube({
      name: `rr.twinax.${idx}`,
      waypoints: [
        [pair.startX, 19.2, 15.0],
        [pair.startX, 19.2, 29.5],
        [pair.endX, 1.1, 29.5],
        [pair.endX, 1.1, 19.2]
      ],
      r: 0.95,
      bend: 4.0,
      flanges: [true, true],
      flangeR: 1.65,
      flangeL: 0.95,
      mat: "gunmetal",
      flangeMat: "chrome",
      tone: "hi",
      rings: { pitch: 2.2, twist: 0.9, cross: false, fade: [0.1, 0.55] },
      anim: { kind: "flow", speed: 2.5, phase: idx * 0.8 }
    });
  });

  return m.finalize({ audit });
}

function buildCommerceDistrict(P, { audit = false } = {}) {
  return [
    buildCatalog(P, audit),
    buildPricing(P, audit),
    buildOrder(P, audit),
    buildPayment(P, audit),
    buildSearch(P, audit),
    buildReview(P, audit)
  ];
}

const isMain =
  process.argv[1] !== undefined && resolve(process.argv[1]) === fileURLToPath(import.meta.url);

if (isMain) {
  const shouldAudit = process.argv.includes("--audit");
  const outIdx = process.argv.indexOf("--out");
  const outDir = outIdx >= 0 ? resolve(process.argv[outIdx + 1]) : undefined;
  if (shouldAudit || outDir) {
    auditDistrictStandalone(
      [buildCatalog, buildPricing, buildOrder, buildPayment, buildSearch, buildReview],
      outDir
    );
  }
}

export {
  buildCommerceDistrict,
  buildCatalog,
  buildPricing,
  buildOrder,
  buildPayment,
  buildSearch,
  buildReview
};
