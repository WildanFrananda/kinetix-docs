import { fileURLToPath } from "node:url";
import {
  k,
  G,
  A,
  PAD_Z,
  createMonumentBuilder,
  auditDistrictStandalone
} from "./city_kit.mjs";

function frontLine(m, y, pts, style = {}) {
  return k.lineSvg(k.pathOf(pts.map(([x, z]) => m.at([x, y, z])), Boolean(style.closed)), style);
}

function sideLine(m, x, pts, style = {}) {
  return k.lineSvg(k.pathOf(pts.map(([y, z]) => m.at([x, y, z])), Boolean(style.closed)), style);
}

function frontRounded(m, y, x0, z0, x1, z1, r, steps = 5) {
  const ring = k.roundedPlan({ x: x0, y: z0, w: x1 - x0, d: z1 - z0, r }, steps);
  return k.pathOf(ring.map(([u, z]) => m.at([u, y, z])), true);
}

function sideRounded(m, x, y0, z0, y1, z1, r, steps = 4) {
  const ring = k.roundedPlan({ x: y0, y: z0, w: y1 - y0, d: z1 - z0, r }, steps);
  return k.pathOf(ring.map(([u, z]) => m.at([x, u, z])), true);
}

function buildBackoffice(P, audit = false) {
  const m = createMonumentBuilder("backoffice", P);
  const wx = m.plot.x;
  const wy = m.plot.y;
  const wz = PAD_Z;

  const footPlan = { x: -15, y: -24, w: 24, d: 13.0, r: 2.4 };
  const footWorld = { x: wx + footPlan.x, y: wy + footPlan.y, w: footPlan.w, d: footPlan.d, r: footPlan.r };
  const footScrews = k.corners(footWorld, 2.8);
  const footExtra =
    k.lineSvg(k.planOutline(k.insetPlan(footWorld, 1.8), wz + 2.0, P, 5), { tone: "lo" }) +
    k.lineSvg(footScrews.map(([sx, sy]) => k.ring(sx, sy, 0.9, wz + 2.0, P, 12)).join(""), { tone: "lo" }) +
    k.dotsSvg(footScrews.map(([sx, sy]) => k.iso([sx, sy, wz + 2.0], P)), { size: 0.4, tone: "mid" });

  m.slab({
    name: "stand.foot",
    plan: footPlan,
    z: 0,
    h: 2.0,
    mat: "gunmetal",
    tone: "mid",
    bevel: 0.4,
    extra: footExtra
  });

  m.slab({
    name: "stand.hub",
    plan: { x: -7, y: -22.2, w: 16.0, d: 11.2, r: 1.6 },
    z: 2.0,
    h: 3.8,
    mat: "steel",
    tone: "mid",
    bevel: 0.35
  });

  m.disc({
    name: "stand.swivel",
    cx: -1,
    cy: -18.2,
    z0: 5.8,
    z1: 7.2,
    r: 4.2,
    mat: "chrome",
    tone: "mid",
    bevel: 0.2
  });

  m.slab({
    name: "stand.mast.lo",
    plan: { x: -4.6, y: -21.2, w: 7.2, d: 5.8, r: 1.2 },
    z: 7.2,
    h: 4.8,
    mat: "steel",
    tone: "mid",
    bevel: 0.3
  });

  m.slab({
    name: "stand.mast.clip",
    plan: { x: -5.3, y: -21.8, w: 8.6, d: 7.0, r: 1.3 },
    z: 12.0,
    h: 2.4,
    mat: "gunmetal",
    tone: "mid",
    bevel: 0.3
  });

  const mastTicks = Array.from({ length: 6 }, (_, idx) => {
    const tz = 17.5 + idx * 3.6;
    return sideLine(m, 2.6, [[-21.2, tz], [-15.4, tz]], { tone: "faint" });
  }).join("");

  m.slab({
    name: "stand.mast.hi",
    plan: { x: -4.6, y: -21.2, w: 7.2, d: 5.8, r: 1.2 },
    z: 14.4,
    h: 25.0,
    mat: "steel",
    tone: "mid",
    bevel: 0.3,
    extra: mastTicks
  });

  m.slab({
    name: "stand.mast.cap",
    plan: { x: -4.2, y: -20.8, w: 6.4, d: 5.0, r: 1.0 },
    z: 39.4,
    h: 1.4,
    mat: "chrome",
    tone: "hi",
    bevel: 0.25
  });

  m.slab({
    name: "stand.vesa.arm",
    plan: { x: -6.5, y: -15.4, w: 11.0, d: 1.9, r: 0.7 },
    z: 30.5,
    h: 7.5,
    mat: "gunmetal",
    tone: "mid",
    bevel: 0.25
  });

  m.slab({
    name: "display.back",
    plan: { x: -14, y: -13.5, w: 26, d: 1.5, r: 1.1 },
    z: 24.0,
    h: 23.0,
    mat: "steel",
    tone: "mid",
    bevel: 0.3
  });

  const scrY = -9.6;
  const routeNodes = [
    [-19.8, 29.0],
    [-14.2, 35.6],
    [-7.8, 34.0],
    [-2.2, 44.2]
  ];
  const radarRing = Array.from({ length: 24 }, (_, idx) => {
    const a = (idx / 24) * Math.PI * 2;
    return [-11.2 + Math.cos(a) * 6.8, 37.4 + Math.sin(a) * 6.8];
  });
  const radarInner = Array.from({ length: 20 }, (_, idx) => {
    const a = (idx / 20) * Math.PI * 2;
    return [-11.2 + Math.cos(a) * 3.4, 37.4 + Math.sin(a) * 3.4];
  });
  const queueBars = [44.2, 39.2, 34.2, 29.2].map((bz, idx) => {
    const outer = frontRounded(m, scrY, 3.6, bz, 19.8, bz + 2.8, 0.5, 3);
    const fillW = [13.2, 10.4, 14.5, 8.2][idx];
    const inner = frontRounded(m, scrY, 4.1, bz + 0.5, 4.1 + fillW, bz + 2.3, 0.35, 3);
    const innerLine = k.lineSvg(inner, { tone: idx === 0 ? "lit" : "mid" });
    return k.lineSvg(outer, { tone: "lo" }) + (idx === 0 ? m.anim(innerLine, { kind: "pulse", speed: 2.0, phase: 0.4 }) : innerLine);
  }).join("");

  const radarActiveSvg = m.anim(
    frontLine(m, scrY, routeNodes, { tone: "lit" }) +
      k.dotsSvg(routeNodes.map(([rx, rz]) => m.at([rx, scrY, rz])), { size: 0.72, tone: "hi" }),
    { kind: "pulse", speed: 2.1, phase: 0 }
  );

  const screenInside = [
    frontLine(m, scrY, [[-23.8, 49.8], [21.8, 49.8]], { tone: "lo" }),
    frontLine(m, scrY, [[1.5, 20.2], [1.5, 49.8]], { tone: "lo" }),
    frontLine(m, scrY, [[-23.8, 25.2], [1.5, 25.2]], { tone: "lo" }),
    frontLine(m, scrY, [[-23.8, 37.4], [1.5, 37.4]], { tone: "faint" }),
    frontLine(m, scrY, [[-11.2, 25.2], [-11.2, 49.8]], { tone: "faint" }),
    frontLine(m, scrY, radarRing, { tone: "lo", closed: true }),
    frontLine(m, scrY, radarInner, { tone: "faint", closed: true }),
    radarActiveSvg,
    queueBars,
    frontLine(m, scrY, [[-21.2, 51.6], [-13.0, 51.6]], { tone: "mid", free: true }),
    frontLine(m, scrY, [[4.0, 51.6], [15.5, 51.6]], { tone: "lo", free: true }),
    frontLine(m, scrY, [[-21.2, 22.8], [-8.5, 22.8]], { tone: "lo", free: true }),
    frontLine(m, scrY, [[4.0, 25.4], [17.8, 25.4]], { tone: "lo", free: true }),
    frontLine(m, scrY, [[4.0, 22.8], [13.2, 22.8]], { tone: "mid", free: true }),
    frontLine(m, scrY, [[-21.8, 45.2], [-21.2, 47.6], [-18.8, 48.2]], { tone: "lo", free: true })
  ].join("");

  const osdDots =
    k.dotsSvg([m.at([19.6, -8.0, 18.2])], { size: 0.68, tone: "hi" }) +
    k.dotsSvg(
      [12.4, 14.4, 16.4].map((ox) => m.at([ox, -8.0, 18.2])),
      { size: 0.44, tone: "mid" }
    );

  const monitorRecess = m.recess({
    clipId: "bo-screen",
    x0: -23.8,
    x1: 21.8,
    z0: 20.2,
    z1: 53.6,
    r: 1.3,
    depth: 1.6,
    faceY: -8.0,
    face: "front",
    backClass: "kx-city-screen",
    insideSvg: screenInside
  });

  m.slab({
    name: "display.bezel",
    plan: { x: -26, y: -12.0, w: 50, d: 4.0, r: 1.6 },
    z: 16.5,
    h: 39.5,
    mat: "gunmetal",
    tone: "hi",
    bevel: 0.45,
    seamZ: 19.2,
    extra: monitorRecess + osdDots
  });

  const camLens =
    k.lineSvg(k.sideRing([wx - 1.0, wy - 8.2, wz + 57.0], 0.65, "y", P, 14), { tone: "lo" }) +
    k.dotsSvg([m.at([1.6, -8.2, 57.0])], { size: 0.42, tone: "hi" });

  m.slab({
    name: "display.cam",
    plan: { x: -7.5, y: -11.4, w: 13.0, d: 3.2, r: 0.9 },
    z: 56.0,
    h: 2.0,
    mat: "steel",
    tone: "hi",
    bevel: 0.25,
    extra: camLens
  });

  const kbFeet = [
    [-22.0, 4.8],
    [12.0, 4.8],
    [-22.0, 19.2],
    [12.0, 19.2]
  ];
  kbFeet.forEach(([fx, fy], idx) => {
    m.disc({
      name: `kb.foot.${idx}`,
      cx: fx,
      cy: fy,
      z0: 0,
      z1: 0.8,
      r: 2.0,
      mat: "rubber",
      tone: "lo",
      bevel: 0.12
    });
  });

  const kbCaseScrews = [
    [-23.4, 3.2],
    [13.4, 3.2],
    [-23.4, 20.8],
    [13.4, 20.8]
  ];
  const kbCaseExtra = k.dotsSvg(
    kbCaseScrews.map(([sx, sy]) => m.at([sx, sy, 4.2])),
    { size: 0.4, tone: "mid" }
  );

  m.slab({
    name: "kb.case",
    plan: { x: -25.0, y: 2.0, w: 40.0, d: 20.0, r: 2.0 },
    z: 0.8,
    h: 3.4,
    mat: "steel",
    tone: "hi",
    bevel: 0.5,
    seamZ: 2.3,
    extra: kbCaseExtra
  });

  m.slab({
    name: "kb.plate",
    plan: { x: -22.8, y: 3.9, w: 35.6, d: 16.0, r: 1.2 },
    z: 4.2,
    h: 0.5,
    mat: "gunmetal",
    tone: "mid",
    bevel: 0.2
  });

  const keyRows = [
    {
      y: 4.6,
      h: 2.5,
      widths: [4.2, 4.2, 4.2, 4.2, 4.2, 4.2, 4.9],
      mats: ["gunmetal", "steel", "steel", "steel", "steel", "steel", "gunmetal"],
      litIdx: -1
    },
    {
      y: 9.5,
      h: 2.1,
      widths: [4.7, 4.1, 4.1, 4.1, 4.1, 4.1, 4.9],
      mats: ["gunmetal", "steel", "steel", "steel", "steel", "steel", "steel"],
      litIdx: 6
    },
    {
      y: 14.4,
      h: 1.8,
      widths: [3.6, 3.6, 3.6, 8.9, 3.6, 3.6, 3.2],
      mats: ["gunmetal", "gunmetal", "gunmetal", "steel", "gunmetal", "gunmetal", "gunmetal"],
      litIdx: -1
    }
  ];

  const tapSpecs = {
    "0:2": { kind: "slide", delta: [0, 0, -0.85], speed: 3.1, phase: 0.2, mode: "tap" },
    "1:1": { kind: "slide", delta: [0, 0, -0.85], speed: 2.7, phase: 1.5, mode: "tap" },
    "1:4": { kind: "slide", delta: [0, 0, -0.85], speed: 3.4, phase: 2.8, mode: "tap" },
    "1:6": { kind: "slide", delta: [0, 0, -0.85], speed: 2.3, phase: 4.1, mode: "tap" },
    "2:3": { kind: "slide", delta: [0, 0, -0.85], speed: 2.9, phase: 5.3, mode: "tap" }
  };

  keyRows.forEach((row, rIdx) => {
    let curX = -22.0;
    row.widths.forEach((kw, cIdx) => {
      const kPlan = { x: curX, y: row.y, w: kw, d: 4.2, r: 0.7 };
      const wKeyPlan = { x: wx + kPlan.x, y: wy + kPlan.y, w: kPlan.w, d: kPlan.d, r: kPlan.r };
      const topZ = wz + 4.7 + row.h;
      const dish = k.lineSvg(k.planOutline(k.insetPlan(wKeyPlan, 0.75), topZ, P, 3), { tone: "faint" });
      const isLit = row.litIdx === cIdx;
      const enterGlyph = isLit
        ? k.lineSvg(
            k.onTop(
              [
                [wx + kPlan.x + kw - 1.3, wy + kPlan.y + 1.4],
                [wx + kPlan.x + kw - 1.3, wy + kPlan.y + 2.7],
                [wx + kPlan.x + 1.4, wy + kPlan.y + 2.7]
              ],
              topZ,
              P
            ),
            { tone: "hi", free: true }
          )
        : "";
      const keyAnim = tapSpecs[`${rIdx}:${cIdx}`];
      m.slab({
        name: `kb.key.r${rIdx}.c${cIdx}`,
        plan: kPlan,
        z: 4.7,
        h: row.h,
        mat: row.mats[cIdx],
        tone: "hi",
        lit: isLit,
        bevel: 0.25,
        steps: 3,
        extra: dish + enterGlyph,
        anim: keyAnim
      });
      curX += kw + 0.65;
    });
  });

  m.slab({
    name: "kb.usb",
    plan: { x: 2.7, y: 0.2, w: 3.6, d: 1.8, r: 0.6 },
    z: 1.3,
    h: 2.2,
    mat: "chrome",
    tone: "hi",
    bevel: 0.2
  });

  const fCord = m.localFrame([4.5, -11.0, 2.3], [0, 1, 0], [0, 0, 1]);

  m.slab({
    name: "cord.saddle.rear",
    plan: { x: 3.1, y: -10.1, w: 2.8, d: 1.5, r: 0.5 },
    z: 0,
    h: 1.2,
    mat: "rubber",
    tone: "lo",
    bevel: 0.15
  });

  m.lathe({
    name: "cord.lead.rear",
    frame: fCord,
    profile: [[0, 0.72], [0.8, 0.72]],
    mat: "rubber",
    tone: "mid"
  });

  m.lathe({
    name: "cord.aviator",
    frame: fCord,
    profile: [
      [0.8, 1.15],
      [1.3, 1.15],
      [1.3, 1.42],
      [2.1, 1.42],
      [2.1, 1.15],
      [2.6, 1.15]
    ],
    mat: "chrome",
    tone: "hi"
  });

  m.lathe({
    name: "cord.boot.rear",
    frame: fCord,
    profile: [[2.6, 1.68], [3.4, 1.68]],
    mat: "gunmetal",
    tone: "mid"
  });

  const coilSpring = k.coil(wy - 7.6, wy - 2.4, [wx + 4.5, wz + 2.3], 1.55, 8, "y", P, 18);
  const corePaths = G.solidOf([[3.4, 0.78], [8.6, 0.78]], fCord, P);
  const coilJoinRear = k.segment([wx + 4.5 + 1.55, wy - 7.6, wz + 2.3], [wx + 4.5 + 1.68, wy - 7.6, wz + 2.3], P);
  const coilJoinFront = k.segment([wx + 4.5 + 1.55, wy - 2.4, wz + 2.3], [wx + 4.5 + 1.68, wy - 2.4, wz + 2.3], P);
  const coilSvg =
    k.lineSvg(coilSpring.back, { tone: "lo" }) +
    k.solidSvg(corePaths, { tone: "mid" }) +
    k.lineSvg(coilSpring.front + coilJoinRear + coilJoinFront, { tone: "hi" });

  m.put({
    name: "cord.coil",
    at: [4.5, -5.0, 2.3],
    mat: "rubber",
    svg: coilSvg,
    shapes: [A.disc(fCord, 3.4, 8.6, 1.55)]
  });

  m.slab({
    name: "cord.saddle.front",
    plan: { x: 3.1, y: -2.5, w: 2.8, d: 1.5, r: 0.5 },
    z: 0,
    h: 1.0,
    mat: "rubber",
    tone: "lo",
    bevel: 0.15
  });

  m.lathe({
    name: "cord.boot.front",
    frame: fCord,
    profile: [[8.6, 1.68], [9.6, 1.68]],
    mat: "gunmetal",
    tone: "mid"
  });

  m.lathe({
    name: "cord.lead.front",
    frame: fCord,
    profile: [[9.6, 0.72], [11.2, 0.72]],
    mat: "rubber",
    tone: "mid"
  });

  m.slab({
    name: "auth.pad",
    plan: { x: 19.5, y: 4.5, w: 10.0, d: 13.0, r: 1.8 },
    z: 0,
    h: 0.9,
    mat: "rubber",
    tone: "lo",
    bevel: 0.2
  });

  const authDockWorld = { x: wx + 19.8, y: wy + 4.8, w: 9.4, d: 12.4, r: 1.6 };
  const authDockExtra =
    k.lineSvg(k.planOutline(k.insetPlan(authDockWorld, 1.4), wz + 5.8, P, 4), { tone: "lo" }) +
    k.dotsSvg(
      [22.0, 24.5, 27.0].map((lx) => m.at([lx, 15.0, 5.8])),
      { size: 0.48, tone: "hi" }
    ) +
    k.lineSvg(
      k.lineOnTop([wx + 21.6, wy + 13.2], [wx + 27.4, wy + 13.2], wz + 5.8, P) +
        k.lineOnTop([wx + 21.6, wy + 6.8], [wx + 26.2, wy + 6.8], wz + 5.8, P),
      { tone: "lo", free: true }
    );

  m.slab({
    name: "auth.dock",
    plan: { x: 19.8, y: 4.8, w: 9.4, d: 12.4, r: 1.6 },
    z: 0.9,
    h: 4.9,
    mat: "gunmetal",
    tone: "mid",
    bevel: 0.4,
    seamZ: 3.2,
    extra: authDockExtra
  });

  m.slab({
    name: "auth.collar",
    plan: { x: 22.1, y: 8.4, w: 4.8, d: 3.2, r: 0.7 },
    z: 5.8,
    h: 1.2,
    mat: "chrome",
    tone: "hi",
    bevel: 0.2
  });

  m.slab({
    name: "auth.key",
    plan: { x: 22.5, y: 8.8, w: 4.0, d: 2.4, r: 0.5 },
    z: 7.0,
    h: 8.0,
    mat: "steel",
    tone: "hi",
    bevel: 0.28
  });

  const fSensor = m.localFrame([24.5, 11.2, 11.1], [0, 1, 0], [0, 0, 1]);
  m.lathe({
    name: "auth.sensor",
    frame: fSensor,
    profile: [[0, 1.15], [0.42, 1.15]],
    mat: "gold",
    tone: "hi",
    bevel: 0.08,
    anim: { kind: "pulse", speed: 2.4, phase: 0.9 }
  });

  const keyEyelet = k.lineSvg(k.sideRing([wx + 24.5, wy + 10.9, wz + 15.95], 0.55, "y", P, 14), { tone: "lo" });
  m.slab({
    name: "auth.keyring",
    plan: { x: 23.1, y: 9.1, w: 2.8, d: 1.8, r: 0.7 },
    z: 15.0,
    h: 1.9,
    mat: "chrome",
    tone: "hi",
    bevel: 0.2,
    extra: keyEyelet
  });

  m.tube({
    name: "auth.cable",
    waypoints: [
      [24.5, 4.8, 3.9],
      [24.5, -18.5, 3.9],
      [9.0, -18.5, 3.9]
    ],
    r: 0.85,
    bend: 2.6,
    flangeR: 1.4,
    flangeL: 0.85,
    mat: "gunmetal",
    flangeMat: "chrome",
    rings: { pitch: 2.2, twist: 1.0, cross: true },
    anim: { kind: "flow", speed: 2.2, phase: 0.4 }
  });

  return m.finalize({ audit });
}

function buildKinetixDocs(P, audit = false) {
  const m = createMonumentBuilder("kinetix-docs", P);
  const wx = m.plot.x;
  const wy = m.plot.y;
  const wz = PAD_Z;

  const pcFeet = [
    [-20.5, -15.5],
    [10.5, -15.5],
    [-20.5, 7.5],
    [10.5, 7.5]
  ];
  pcFeet.forEach(([fx, fy], idx) => {
    m.disc({
      name: `pc.foot.pad.${idx}`,
      cx: fx,
      cy: fy,
      z0: 0,
      z1: 0.7,
      r: 2.8,
      mat: "rubber",
      tone: "lo",
      bevel: 0.12
    });
    m.disc({
      name: `pc.foot.leg.${idx}`,
      cx: fx,
      cy: fy,
      z0: 0.7,
      z1: 1.8,
      r: 2.1,
      mat: "steel",
      tone: "mid",
      bevel: 0.14
    });
  });

  m.slab({
    name: "pc.plinth",
    plan: { x: -23.5, y: -18.5, w: 37.0, d: 29.0, r: 2.4 },
    z: 1.8,
    h: 3.4,
    mat: "gunmetal",
    tone: "mid",
    bevel: 0.4
  });

  const crtY = 8.0;
  const scanlines = Array.from({ length: 13 }, (_, idx) => {
    const sz = 31.2 + idx * 1.8;
    return frontLine(m, crtY, [[-18.0, sz], [8.0, sz]], { tone: "faint" });
  }).join("");

  const rootPt = [-5.0, 50.2];
  const leftBranch = [-11.2, 45.2];
  const rightBranch = [1.2, 45.2];
  const leaves = [
    [-14.4, 40.2],
    [-8.0, 40.2],
    [-2.0, 40.2],
    [4.4, 40.2]
  ];

  const crtTrace = m.anim(
    scanlines +
      frontLine(m, crtY, [rootPt, leftBranch], { tone: "lit" }) +
      frontLine(m, crtY, [leftBranch, leaves[1]], { tone: "lit" }) +
      k.dotsSvg([rootPt, leftBranch, leaves[1]].map(([nx, nz]) => m.at([nx, crtY, nz])), { size: 0.78, tone: "hi" }),
    { kind: "pulse", speed: 1.8, phase: 0.5 }
  );

  const crtCursor = m.anim(
    k.lineSvg(frontRounded(m, crtY, -1.2, 33.8, 0.8, 36.2, 0.3, 2), { tone: "lit" }),
    { kind: "blink", speed: 3.4, phase: 0 }
  );

  const crtInside = [
    frontLine(m, crtY, [rootPt, rightBranch], { tone: "mid" }),
    frontLine(m, crtY, [leftBranch, leaves[0]], { tone: "mid" }),
    frontLine(m, crtY, [rightBranch, leaves[2]], { tone: "mid" }),
    frontLine(m, crtY, [rightBranch, leaves[3]], { tone: "mid" }),
    k.dotsSvg([rightBranch, leaves[0], leaves[2], leaves[3]].map(([nx, nz]) => m.at([nx, crtY, nz])), { size: 0.78, tone: "hi" }),
    crtTrace,
    frontLine(m, crtY, [[-15.4, 34.0], [-14.0, 35.0], [-15.4, 36.0]], { tone: "lit", free: true }),
    frontLine(m, crtY, [[-12.2, 35.0], [-2.5, 35.0]], { tone: "lit", free: true }),
    crtCursor,
    frontLine(m, crtY, [[-15.8, 50.0], [-15.2, 52.0], [-12.8, 52.6]], { tone: "lo", free: true })
  ].join("");

  const innerCrtRecess = m.recess({
    clipId: "crt-inner",
    x0: -18.0,
    x1: 8.0,
    z0: 29.5,
    z1: 54.8,
    r: 2.8,
    depth: 2.6,
    faceY: 10.6,
    face: "front",
    backClass: "kx-city-screen",
    insideSvg: crtInside
  });

  const outerCrtRecess = m.recess({
    clipId: "crt-bezel",
    x0: -20.5,
    x1: 10.5,
    z0: 27.0,
    z1: 57.2,
    r: 2.2,
    depth: 1.4,
    faceY: 12.0,
    face: "front",
    backClass: "kx-city-bezel",
    insideSvg: innerCrtRecess
  });

  const floppyInside = frontLine(m, 9.8, [[-3.5, 17.6], [10.0, 17.6]], { tone: "lo" });
  const floppyRecess = m.recess({
    clipId: "floppy",
    x0: -3.5,
    x1: 10.0,
    z0: 16.0,
    z1: 19.2,
    r: 0.8,
    depth: 2.2,
    faceY: 12.0,
    face: "front",
    insideSvg: floppyInside
  });

  const speakerSlots = Array.from({ length: 6 }, (_, idx) => {
    const sx0 = -20.2 + idx * 2.1;
    return k.lineSvg(frontRounded(m, 12.0, sx0, 13.8, sx0 + 1.0, 20.8, 0.45, 3), { tone: "lo" });
  }).join("");

  const upperLouvers = Array.from({ length: 6 }, (_, idx) => {
    const ly = -16.2 + idx * 2.6;
    return k.lineSvg(sideRounded(m, 15.0, ly, 42.0, ly + 1.1, 55.2, 0.5, 3), { tone: "faint" });
  }).join("");

  const lowerLouvers = Array.from({ length: 5 }, (_, idx) => {
    const ly = -16.2 + idx * 2.6;
    return k.lineSvg(sideRounded(m, 15.0, ly, 23.0, ly + 1.1, 30.0, 0.5, 3), { tone: "faint" });
  }).join("");

  const topVents = Array.from({ length: 6 }, (_, idx) => {
    const vy = wy - 9.0 + idx * 2.3;
    return k.lineSvg(k.planOutline({ x: wx - 17.0, y: vy, w: 24.0, d: 1.1, r: 0.55 }, wz + 62.0, P, 4), { tone: "faint" });
  }).join("");

  const handlePlan = { x: wx - 18.0, y: wy - 17.6, w: 26.0, d: 5.8, r: 2.6 };
  const handleGroove =
    k.lineSvg(k.planOutline(handlePlan, wz + 62.0, P, 6), { tone: "lo" }) +
    k.lineSvg(k.planOutline(k.insetPlan(handlePlan, 1.3), wz + 62.0, P, 6), { tone: "faint" });

  const mouldSeam = k.lineSvg(
    k.lineOnTop([wx - 25.0, wy + 6.4], [wx + 15.0, wy + 6.4], wz + 62.0, P) +
      k.segment([wx + 15.0, wy + 6.4, wz + 62.0], [wx + 15.0, wy + 6.4, wz + 5.2], P),
    { tone: "lo" }
  );

  const frontTrim = k.lineSvg(frontRounded(m, 12.0, -22.8, 7.6, 12.8, 59.8, 2.0, 5), { tone: "faint" });

  m.slab({
    name: "pc.case",
    plan: { x: -25.0, y: -20.0, w: 40.0, d: 32.0, r: 3.0 },
    z: 5.2,
    h: 56.8,
    mat: "steel",
    tone: "hi",
    bevel: 0.65,
    steps: 7,
    extra:
      handleGroove +
      topVents +
      mouldSeam +
      upperLouvers +
      lowerLouvers +
      frontTrim +
      outerCrtRecess +
      floppyRecess +
      speakerSlots
  });

  m.slab({
    name: "pc.floppy.eject",
    plan: { x: 7.2, y: 12.0, w: 2.6, d: 0.9, r: 0.3 },
    z: 13.0,
    h: 1.6,
    mat: "chrome",
    tone: "hi",
    bevel: 0.15
  });

  const fLed = m.localFrame([-19.2, 12.0, 10.4], [0, 1, 0], [0, 0, 1]);
  m.lathe({
    name: "pc.power.led",
    frame: fLed,
    profile: [[0, 0.95], [0.55, 0.95]],
    mat: "chrome",
    tone: "hi",
    extra: k.dotsSvg([m.at([-19.2, 12.55, 10.4])], { size: 0.55, tone: "hi" })
  });

  m.slab({
    name: "pc.dial.bright",
    plan: { x: -15.4, y: 12.0, w: 2.8, d: 0.85, r: 0.3 },
    z: 9.6,
    h: 1.4,
    mat: "gunmetal",
    tone: "mid",
    bevel: 0.15
  });

  m.slab({
    name: "pc.dial.contrast",
    plan: { x: -11.4, y: 12.0, w: 2.8, d: 0.85, r: 0.3 },
    z: 9.6,
    h: 1.4,
    mat: "gunmetal",
    tone: "mid",
    bevel: 0.15
  });

  m.slab({
    name: "pc.rocker.bezel",
    plan: { x: 15.0, y: -11.0, w: 0.9, d: 6.4, r: 0.4 },
    z: 13.0,
    h: 8.6,
    mat: "gunmetal",
    tone: "mid",
    bevel: 0.18
  });

  m.slab({
    name: "pc.rocker.top",
    plan: { x: 15.9, y: -10.1, w: 1.6, d: 4.6, r: 0.35 },
    z: 17.6,
    h: 3.2,
    mat: "steel",
    tone: "hi",
    bevel: 0.16
  });

  m.slab({
    name: "pc.rocker.bot",
    plan: { x: 15.9, y: -10.1, w: 0.65, d: 4.6, r: 0.25 },
    z: 13.8,
    h: 3.2,
    mat: "steel",
    tone: "mid",
    bevel: 0.12
  });

  m.slab({
    name: "pc.port.base",
    plan: { x: 15.0, y: -19.0, w: 1.2, d: 5.6, r: 0.5 },
    z: 5.4,
    h: 5.2,
    mat: "gunmetal",
    tone: "mid",
    bevel: 0.2
  });

  [-13.5, -8.5].forEach((by, idx) => {
    const fBnc = m.localFrame([15.0, by, 35.8], [1, 0, 0], [0, 0, 1]);
    m.lathe({
      name: `pc.bnc.ch${idx}`,
      frame: fBnc,
      profile: [
        [0, 1.45],
        [0.7, 1.45],
        [0.7, 0.98],
        [2.1, 0.98]
      ],
      mat: "chrome",
      tone: "hi"
    });
  });

  m.slab({
    name: "pad.foot.l",
    plan: { x: -22.5, y: 15.8, w: 3.2, d: 8.4, r: 0.6 },
    z: 0,
    h: 0.8,
    mat: "rubber",
    tone: "lo",
    bevel: 0.15
  });

  m.slab({
    name: "pad.foot.r",
    plan: { x: 6.3, y: 15.8, w: 3.2, d: 8.4, r: 0.6 },
    z: 0,
    h: 0.8,
    mat: "rubber",
    tone: "lo",
    bevel: 0.15
  });

  m.slab({
    name: "pad.body",
    plan: { x: -23.5, y: 15.2, w: 34.0, d: 9.6, r: 1.4 },
    z: 0.8,
    h: 2.4,
    mat: "steel",
    tone: "hi",
    bevel: 0.35
  });

  for (let idx = 0; idx < 5; idx++) {
    const kx = -21.6 + idx * 4.5;
    const wKey = { x: wx + kx, y: wy + 17.5, w: 3.7, d: 5.0, r: 0.5 };
    const dish = k.lineSvg(k.planOutline(k.insetPlan(wKey, 0.65), wz + 4.8, P, 3), { tone: "faint" });
    m.slab({
      name: `pad.key.${idx}`,
      plan: { x: kx, y: 17.5, w: 3.7, d: 5.0, r: 0.5 },
      z: 3.2,
      h: 1.6,
      mat: idx === 0 ? "chrome" : "gunmetal",
      tone: "hi",
      bevel: 0.2,
      steps: 3,
      extra: dish
    });
  }

  m.disc({
    name: "pad.jog.collar",
    cx: 5.2,
    cy: 20.0,
    z0: 3.2,
    z1: 4.3,
    r: 3.3,
    mat: "gunmetal",
    tone: "mid",
    bevel: 0.18
  });

  const jogMarker = m.anim(
    k.lineSvg(k.lineOnTop([wx + 5.2, wy + 20.0], [wx + 6.5, wy + 20.9], wz + 6.1, P), { tone: "hi" }) +
      k.dotsSvg([m.at([5.2, 20.0, 6.1]), m.at([6.5, 20.9, 6.1])], { size: 0.48, tone: "mid" }),
    { kind: "osc", origin: [5.2, 20.0, 6.1], axis: [0, 0, 1], amp: 0.5, speed: 1.7, phase: 0.3 }
  );

  const jogKnurl =
    k.lineSvg(k.knurl(wx + 5.2, wy + 20.0, 2.6, wz + 4.3, wz + 6.1, 20, P, 0.25), { tone: "lo" }) +
    jogMarker;

  m.disc({
    name: "pad.jog.wheel",
    cx: 5.2,
    cy: 20.0,
    z0: 4.3,
    z1: 6.1,
    r: 2.6,
    mat: "chrome",
    tone: "hi",
    bevel: 0.2,
    extra: jogKnurl
  });

  m.slab({
    name: "pad.bridge",
    plan: { x: -8.5, y: 10.5, w: 4.2, d: 4.7, r: 0.6 },
    z: 0.8,
    h: 1.4,
    mat: "rubber",
    tone: "mid",
    bevel: 0.15
  });

  const dockFeet = [
    [18.8, -3.2],
    [27.7, -3.2],
    [18.8, 16.4],
    [27.7, 16.4]
  ];
  dockFeet.forEach(([fx, fy], idx) => {
    m.disc({
      name: `wasm.foot.${idx}`,
      cx: fx,
      cy: fy,
      z0: 0,
      z1: 1.0,
      r: 1.7,
      mat: "rubber",
      tone: "lo",
      bevel: 0.12
    });
  });

  const hashInside = [
    frontLine(m, 17.4, [[19.2, 5.2], [25.6, 5.2]], { tone: "lit", free: true }),
    frontLine(m, 17.4, [[19.2, 3.6], [23.8, 3.6]], { tone: "mid", free: true })
  ].join("");

  const hashRecess = m.recess({
    clipId: "wasm-hash",
    x0: 18.4,
    x1: 27.6,
    z0: 2.4,
    z1: 6.6,
    r: 0.7,
    depth: 1.2,
    faceY: 18.6,
    face: "front",
    backClass: "kx-city-screen",
    insideSvg: hashInside
  });

  m.slab({
    name: "wasm.dock",
    plan: { x: 16.8, y: -5.4, w: 12.6, d: 24.0, r: 1.8 },
    z: 1.0,
    h: 9.2,
    mat: "gunmetal",
    tone: "mid",
    bevel: 0.4,
    seamZ: 5.4,
    extra: hashRecess
  });

  m.slab({
    name: "wasm.throat",
    plan: { x: 18.4, y: -4.4, w: 9.4, d: 13.4, r: 1.1 },
    z: 10.2,
    h: 3.2,
    mat: "steel",
    tone: "mid",
    bevel: 0.28
  });

  m.slab({
    name: "wasm.eject",
    plan: { x: 25.4, y: 9.0, w: 2.4, d: 2.4, r: 0.5 },
    z: 10.2,
    h: 2.2,
    mat: "chrome",
    tone: "hi",
    bevel: 0.2
  });

  const cartWorld = { x: wx + 19.6, y: wy - 2.8, w: 7.0, d: 10.2, r: 0.8 };
  const cartRibs = [23.1, 24.6, 26.1]
    .map((rz) => k.lineSvg(k.sideSeam(cartWorld, wz + rz, P, 4), { tone: "lo" }))
    .join("");
  const cartLabel =
    k.lineSvg(frontRounded(m, 7.4, 20.8, 15.8, 25.4, 21.4, 0.4, 3), { tone: "lo" }) +
    frontLine(m, 7.4, [[21.5, 19.8], [24.6, 19.8]], { tone: "hi", free: true }) +
    frontLine(m, 7.4, [[21.5, 18.2], [23.9, 18.2]], { tone: "mid", free: true });

  const cartSlide = { kind: "slide", delta: [0, 0, 1.8], speed: 0.9, phase: 0.2, mode: "pingpong" };

  m.slab({
    name: "wasm.cart.body",
    plan: { x: 19.6, y: -2.8, w: 7.0, d: 10.2, r: 0.8 },
    z: 13.4,
    h: 14.4,
    mat: "steel",
    tone: "hi",
    lit: true,
    bevel: 0.32,
    steps: 4,
    inner: cartRibs,
    extra: cartLabel,
    anim: cartSlide
  });

  m.slab({
    name: "wasm.cart.cap",
    plan: { x: 19.1, y: -3.3, w: 8.0, d: 11.2, r: 0.9 },
    z: 27.8,
    h: 2.4,
    mat: "steel",
    tone: "hi",
    lit: true,
    bevel: 0.32,
    steps: 4,
    anim: cartSlide
  });

  const knobKnurl = k.lineSvg(k.knurl(wx + 20.6, wy + 13.8, 2.0, wz + 10.2, wz + 13.0, 16, P, 0.25), { tone: "lo" });
  m.disc({
    name: "wasm.epoch.knob",
    cx: 20.6,
    cy: 13.8,
    z0: 10.2,
    z1: 13.0,
    r: 2.0,
    mat: "chrome",
    tone: "hi",
    bevel: 0.18,
    extra: knobKnurl
  });

  m.slab({
    name: "wasm.rom.ref0",
    plan: { x: 24.4, y: 12.2, w: 3.4, d: 1.8, r: 0.35 },
    z: 10.2,
    h: 5.4,
    mat: "chrome",
    tone: "hi",
    bevel: 0.18
  });

  m.slab({
    name: "wasm.rom.ref1",
    plan: { x: 24.4, y: 14.6, w: 3.4, d: 1.8, r: 0.35 },
    z: 10.2,
    h: 4.4,
    mat: "steel",
    tone: "mid",
    bevel: 0.18
  });

  m.tube({
    name: "wasm.cable",
    waypoints: [
      [16.2, -16.2, 8.0],
      [25.6, -16.2, 8.0],
      [25.6, -5.4, 8.0]
    ],
    r: 0.9,
    bend: 2.6,
    flangeR: 1.45,
    flangeL: 0.85,
    mat: "gunmetal",
    flangeMat: "chrome",
    rings: { pitch: 2.2, twist: 1.0, cross: true },
    anim: { kind: "flow", speed: 2.0, phase: 0.6 }
  });

  return m.finalize({ audit });
}

function buildCourierMobile(P, audit = false) {
  const m = createMonumentBuilder("courier-mobile", P);
  const wx = m.plot.x;
  const wy = m.plot.y;
  const wz = PAD_Z;

  const cradleFeet = [
    [-19.5, -7.5],
    [8.5, -7.5],
    [-19.5, 17.5],
    [8.5, 17.5]
  ];
  cradleFeet.forEach(([fx, fy], idx) => {
    m.disc({
      name: `cradle.foot.${idx}`,
      cx: fx,
      cy: fy,
      z0: 0,
      z1: 1.1,
      r: 2.6,
      mat: "rubber",
      tone: "lo",
      bevel: 0.14
    });
  });

  m.slab({
    name: "cradle.base",
    plan: { x: -23.0, y: -10.5, w: 35.0, d: 31.0, r: 2.8 },
    z: 1.1,
    h: 4.9,
    mat: "gunmetal",
    tone: "mid",
    bevel: 0.45,
    seamZ: 3.5
  });

  m.slab({
    name: "cradle.backrest",
    plan: { x: -20.5, y: -8.7, w: 30.0, d: 5.7, r: 1.8 },
    z: 6.0,
    h: 9.8,
    mat: "gunmetal",
    tone: "mid",
    bevel: 0.35
  });

  m.slab({
    name: "cradle.cheek.l",
    plan: { x: -21.5, y: -3.0, w: 3.0, d: 14.0, r: 1.0 },
    z: 6.0,
    h: 6.8,
    mat: "gunmetal",
    tone: "mid",
    bevel: 0.25
  });

  m.slab({
    name: "cradle.cheek.r",
    plan: { x: 7.5, y: -3.0, w: 3.0, d: 14.0, r: 1.0 },
    z: 6.0,
    h: 6.8,
    mat: "gunmetal",
    tone: "mid",
    bevel: 0.25
  });

  m.slab({
    name: "cradle.well",
    plan: { x: -18.5, y: -3.0, w: 26.0, d: 14.0, r: 1.2 },
    z: 6.0,
    h: 4.6,
    mat: "steel",
    tone: "mid",
    bevel: 0.2
  });

  m.slab({
    name: "cradle.lip",
    plan: { x: -20.5, y: 11.0, w: 30.0, d: 8.4, r: 2.0 },
    z: 6.0,
    h: 6.2,
    mat: "gunmetal",
    tone: "mid",
    bevel: 0.35
  });

  [-15.6, -12.0, -8.4].forEach((lx, idx) => {
    const ledDot = m.anim(
      k.dotsSvg([m.at([lx, 15.4, 13.0])], { size: 0.52, tone: idx === 0 ? "hi" : "mid" }),
      { kind: "blink", speed: 2.2, phase: idx * 2.1 }
    );
    m.disc({
      name: `cradle.led.${idx}`,
      cx: lx,
      cy: 15.4,
      z0: 12.2,
      z1: 13.0,
      r: 1.05,
      mat: "chrome",
      tone: "hi",
      bevel: 0.12,
      extra: ledDot
    });
  });

  const badgeExtra = k.lineSvg(
    k.lineOnTop([wx - 3.2, wy + 14.5], [wx + 5.0, wy + 14.5], wz + 12.9, P) +
      k.lineOnTop([wx - 3.2, wy + 16.1], [wx + 3.2, wy + 16.1], wz + 12.9, P),
    { tone: "lo", free: true }
  );

  m.slab({
    name: "cradle.badge",
    plan: { x: -4.6, y: 13.1, w: 11.8, d: 4.4, r: 0.8 },
    z: 12.2,
    h: 0.7,
    mat: "steel",
    tone: "mid",
    bevel: 0.12,
    extra: badgeExtra
  });

  m.slab({
    name: "pda.bumper.bot",
    plan: { x: -18.5, y: -3.0, w: 26.0, d: 14.0, r: 2.4 },
    z: 10.6,
    h: 3.2,
    mat: "rubber",
    tone: "lo",
    bevel: 0.35
  });

  const pdaScrY = 9.0;
  const pdaRoute = [
    [-13.6, 37.6],
    [-9.4, 41.4],
    [-4.0, 39.8],
    [1.8, 44.0]
  ];
  const sigCurve = [
    [-13.2, 31.4],
    [-11.1, 33.6],
    [-9.4, 30.8],
    [-6.9, 33.0],
    [-4.5, 31.0],
    [-1.2, 32.3]
  ];

  const pdaRouteFlow = m.anim(
    frontLine(m, pdaScrY, pdaRoute, { tone: "lit" }),
    { kind: "flow", speed: 2.2, phase: 0 }
  );

  const pdaScreenInside = [
    frontLine(m, pdaScrY, [[-15.4, 45.6], [4.4, 45.6]], { tone: "lo" }),
    frontLine(m, pdaScrY, [[-15.4, 35.8], [4.4, 35.8]], { tone: "lo" }),
    frontLine(m, pdaScrY, [[-15.4, 40.7], [4.4, 40.7]], { tone: "faint" }),
    frontLine(m, pdaScrY, [[-5.5, 35.8], [-5.5, 45.6]], { tone: "faint" }),
    pdaRouteFlow,
    k.dotsSvg(pdaRoute.map(([px, pz]) => m.at([px, pdaScrY, pz])), { size: 0.68, tone: "hi" }),
    frontLine(m, pdaScrY, [[-13.4, 30.1], [2.4, 30.1]], { tone: "lo", free: true }),
    frontLine(m, pdaScrY, sigCurve, { tone: "lit", free: true }),
    k.lineSvg(frontRounded(m, pdaScrY, 0.4, 32.6, 2.9, 34.8, 0.4, 3), { tone: "mid" }),
    frontLine(m, pdaScrY, [[-13.8, 46.8], [-6.4, 46.8]], { tone: "mid", free: true }),
    frontLine(m, pdaScrY, [[-0.8, 46.8], [2.8, 46.8]], { tone: "lo", free: true })
  ].join("");

  const pdaScreenRecess = m.recess({
    clipId: "pda-screen",
    x0: -15.4,
    x1: 4.4,
    z0: 28.6,
    z1: 48.0,
    r: 1.3,
    depth: 1.5,
    faceY: 10.5,
    face: "front",
    backClass: "kx-city-screen",
    insideSvg: pdaScreenInside
  });

  m.slab({
    name: "pda.body",
    plan: { x: -17.3, y: -2.1, w: 23.6, d: 12.6, r: 2.0 },
    z: 13.8,
    h: 35.8,
    mat: "steel",
    tone: "hi",
    bevel: 0.45,
    extra: pdaScreenRecess
  });

  m.slab({
    name: "pda.grip.l",
    plan: { x: -18.6, y: -0.7, w: 1.3, d: 9.8, r: 0.6 },
    z: 17.2,
    h: 17.0,
    mat: "rubber",
    tone: "lo",
    bevel: 0.2
  });

  m.slab({
    name: "pda.grip.r",
    plan: { x: 6.3, y: 1.7, w: 1.3, d: 7.4, r: 0.6 },
    z: 17.2,
    h: 17.0,
    mat: "rubber",
    tone: "lo",
    bevel: 0.2
  });

  m.slab({
    name: "pda.scan.trigger",
    plan: { x: 6.3, y: 3.7, w: 2.1, d: 4.8, r: 0.6 },
    z: 35.8,
    h: 7.8,
    mat: "steel",
    tone: "hi",
    lit: true,
    bevel: 0.25,
    anim: { kind: "pulse", speed: 3.0, phase: 0.2 }
  });

  m.disc({
    name: "pda.stylus.lo",
    cx: 7.5,
    cy: -0.1,
    z0: 19.0,
    z1: 34.0,
    r: 0.72,
    mat: "chrome",
    tone: "hi",
    bevel: 0.1
  });

  m.slab({
    name: "pda.stylus.clip",
    plan: { x: 6.3, y: -1.5, w: 2.3, d: 2.8, r: 0.5 },
    z: 34.0,
    h: 3.0,
    mat: "gunmetal",
    tone: "mid",
    bevel: 0.18
  });

  m.disc({
    name: "pda.stylus.hi",
    cx: 7.5,
    cy: -0.1,
    z0: 37.0,
    z1: 45.8,
    r: 0.72,
    mat: "chrome",
    tone: "hi",
    bevel: 0.1
  });

  m.disc({
    name: "pda.stylus.cap",
    cx: 7.5,
    cy: -0.1,
    z0: 45.8,
    z1: 47.5,
    r: 1.05,
    mat: "gunmetal",
    tone: "hi",
    bevel: 0.14
  });

  const colXs = [-14.6, -8.2, -1.8];
  const rowZs = [15.2, 18.2, 21.2, 24.2];
  rowZs.forEach((rz, rIdx) => {
    colXs.forEach((cxVal, cIdx) => {
      const isFunc = rIdx === 3;
      m.slab({
        name: `pda.key.r${rIdx}.c${cIdx}`,
        plan: { x: cxVal, y: 10.5, w: 5.2, d: 0.9, r: 0.35 },
        z: rz,
        h: 2.1,
        mat: isFunc ? (cIdx === 1 ? "chrome" : "gunmetal") : "steel",
        tone: "hi",
        bevel: 0.16,
        steps: 3
      });
    });
  });

  const scanLensInside =
    m.anim(
      k.lineSvg(k.sideRing([wx - 8.6, wy + 9.8, wz + 52.1], 0.95, "y", P, 14), { tone: "lit" }) +
        k.dotsSvg([m.at([-8.6, 9.8, 52.1])], { size: 0.48, tone: "hi" }),
      { kind: "pulse", speed: 3.0, phase: 0.2 }
    ) +
    k.lineSvg(k.sideRing([wx - 2.4, wy + 9.8, wz + 52.1], 0.95, "y", P, 14), { tone: "lo" }) +
    k.dotsSvg([m.at([-2.4, 9.8, 52.1])], { size: 0.48, tone: "hi" });

  const scannerRecess = m.recess({
    clipId: "pda-scanner",
    x0: -13.6,
    x1: 2.6,
    z0: 50.6,
    z1: 53.6,
    r: 0.8,
    depth: 1.3,
    faceY: 11.1,
    face: "front",
    backClass: "kx-city-screen",
    insideSvg: scanLensInside
  });

  m.slab({
    name: "pda.bumper.top",
    plan: { x: -18.8, y: -3.7, w: 26.6, d: 14.8, r: 2.6 },
    z: 49.6,
    h: 5.0,
    mat: "rubber",
    tone: "lo",
    bevel: 0.4,
    extra: scannerRecess
  });

  m.slab({
    name: "pda.hood",
    plan: { x: -14.2, y: -2.5, w: 17.8, d: 12.6, r: 1.8 },
    z: 54.6,
    h: 2.2,
    mat: "gunmetal",
    tone: "mid",
    bevel: 0.3
  });

  m.disc({
    name: "pda.gnss.collar",
    cx: -16.2,
    cy: 1.5,
    z0: 54.6,
    z1: 56.0,
    r: 2.0,
    mat: "chrome",
    tone: "hi",
    bevel: 0.16
  });

  const fGnss = m.localFrame([-16.2, 1.5, 56.0], [0, 0, 1], [0, 1, 0]);
  const gnssBands = [2.0, 4.0, 5.8]
    .map((s) => k.lineSvg(G.arcOf(fGnss, s, 1.78 - s * 0.04, P), { tone: "faint" }))
    .join("");

  m.lathe({
    name: "pda.gnss.helical",
    frame: fGnss,
    profile: [
      [0, 1.78],
      [6.2, 1.52],
      [7.3, 1.05],
      [7.9, 0.35]
    ],
    mat: "rubber",
    tone: "mid",
    inner: gnssBands
  });

  m.slab({
    name: "hive.pad",
    plan: { x: 17.5, y: 1.5, w: 12.0, d: 18.5, r: 1.6 },
    z: 0,
    h: 1.0,
    mat: "rubber",
    tone: "lo",
    bevel: 0.2
  });

  const hiveWorld = { x: wx + 17.9, y: wy + 1.9, w: 11.2, d: 17.7, r: 1.5 };
  const hiveSeamRibs = [3.8, 6.2, 8.6]
    .map((rz) => k.lineSvg(k.sideSeam(hiveWorld, wz + rz, P, 4), { tone: "faint" }))
    .join("");

  m.slab({
    name: "hive.vault",
    plan: { x: 17.9, y: 1.9, w: 11.2, d: 17.7, r: 1.5 },
    z: 1.0,
    h: 9.4,
    mat: "steel",
    tone: "hi",
    bevel: 0.38,
    steps: 4,
    inner: hiveSeamRibs
  });

  const hiveTopRules = k.lineSvg(
    k.lineOnTop([wx + 20.6, wy + 5.5], [wx + 26.4, wy + 5.5], wz + 12.8, P) +
      k.lineOnTop([wx + 20.6, wy + 7.7], [wx + 25.0, wy + 7.7], wz + 12.8, P),
    { tone: "lo", free: true }
  );

  m.slab({
    name: "hive.nand.cap",
    plan: { x: 19.3, y: 3.9, w: 8.4, d: 13.7, r: 1.1 },
    z: 10.4,
    h: 2.4,
    mat: "gunmetal",
    tone: "mid",
    bevel: 0.28,
    extra: hiveTopRules
  });

  m.disc({
    name: "hive.sync.turret",
    cx: 23.5,
    cy: 13.7,
    z0: 12.8,
    z1: 14.3,
    r: 1.65,
    mat: "chrome",
    tone: "hi",
    bevel: 0.16,
    extra: k.dotsSvg([m.at([23.5, 13.7, 14.3])], { size: 0.55, tone: "hi" })
  });

  m.tube({
    name: "hive.coax",
    waypoints: [
      [12.0, -6.5, 3.8],
      [23.5, -6.5, 3.8],
      [23.5, 1.9, 3.8]
    ],
    r: 0.9,
    bend: 2.5,
    flangeR: 1.5,
    flangeL: 0.85,
    mat: "gunmetal",
    flangeMat: "chrome",
    rings: { pitch: 2.2, twist: 1.0, cross: true },
    anim: { kind: "flow", speed: 2.4, phase: 0.8 }
  });

  return m.finalize({ audit });
}

function buildEndpointsDistrict(P, { audit = false } = {}) {
  return [
    buildBackoffice(P, audit),
    buildKinetixDocs(P, audit),
    buildCourierMobile(P, audit)
  ];
}

if (process.argv[1] === fileURLToPath(import.meta.url) && process.argv.includes("--audit")) {
  const outIndex = process.argv.indexOf("--out");
  auditDistrictStandalone(buildEndpointsDistrict, outIndex >= 0 ? process.argv[outIndex + 1] : undefined);
}

export { buildEndpointsDistrict, buildBackoffice, buildKinetixDocs, buildCourierMobile };
