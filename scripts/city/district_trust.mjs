import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import {
  k,
  G,
  createMonumentBuilder,
  auditDistrictStandalone
} from "./city_kit.mjs";

function worldPlan(m, plan) {
  return {
    x: m.plot.x + plan.x,
    y: m.plot.y + plan.y,
    w: plan.w,
    d: plan.d,
    r: plan.r ?? 1.5
  };
}

function frontSlot(m, faceY, x0, x1, z0, z1, r = 0.8, steps = 4) {
  const ring = k.roundedPlan({ x: x0, y: z0, w: x1 - x0, d: z1 - z0, r }, steps);
  return k.pathOf(ring.map(([lx, lz]) => m.at([lx, faceY, lz])), true);
}

function sideSlot(m, faceX, y0, y1, z0, z1, r = 0.8, steps = 4) {
  const ring = k.roundedPlan({ x: y0, y: z0, w: y1 - y0, d: z1 - z0, r }, steps);
  return k.pathOf(ring.map(([ly, lz]) => m.at([faceX, ly, lz])), true);
}

function hexMeshPoints(m, faceY, x0, x1, z0, z1, pitchX, pitchZ) {
  const pts = [];
  let row = 0;
  for (let lz = z0; lz <= z1 + 1e-6; lz += pitchZ) {
    const shift = row % 2 === 1 ? pitchX * 0.5 : 0;
    for (let lx = x0 + shift; lx <= x1 - shift + 1e-6; lx += pitchX) {
      pts.push(m.at([lx, faceY, lz]));
    }
    row += 1;
  }
  return pts;
}

function buildIdentity(P, audit = false) {
  const m = createMonumentBuilder("identity", P);
  const zBase = m.world([0, 0, 0])[2];

  const plinthPlan = { x: -26.8, y: -22.6, w: 36.8, d: 38.8, r: 1.8 };
  const wPlinth = worldPlan(m, plinthPlan);
  const plinthBolts = [
    [-24.4, -20.2],
    [7.6, -20.2],
    [-24.4, 13.8],
    [7.6, 13.8]
  ];
  m.slab({
    name: "hsm.plinth",
    plan: plinthPlan,
    z: 0,
    h: 3.5,
    mat: "gunmetal",
    tone: "lo",
    bevel: 0.45,
    steps: 5,
    inner:
      k.lineSvg(k.planOutline(k.insetPlan(wPlinth, 1.6), zBase + 3.5, P, 4), { tone: "faint" }) +
      k.lineSvg(
        plinthBolts.map(([lx, ly]) => k.ring(m.plot.x + lx, m.plot.y + ly, 1.1, zBase + 3.5, P, 14)).join(""),
        { tone: "lo" }
      ),
    extra: k.dotsSvg(
      plinthBolts.map(([lx, ly]) => m.at([lx, ly, 3.5])),
      { size: 0.45, tone: "mid" }
    )
  });

  const kickPlan = { x: -26.0, y: -22.0, w: 36.0, d: 37.6, r: 1.4 };
  const kickSlots = [-21.0, -13.5, -6.0, 1.5]
    .map((lx) => frontSlot(m, 15.6, lx, lx + 5.2, 4.0, 5.0, 0.4, 3))
    .join("");
  m.slab({
    name: "hsm.kickplate",
    plan: kickPlan,
    z: 3.5,
    h: 2.0,
    mat: "steel",
    tone: "mid",
    bevel: 0.3,
    steps: 4,
    inner: k.lineSvg(kickSlots, { tone: "lo" })
  });

  const corePlan = { x: -26.0, y: -22.0, w: 36.0, d: 32.0, r: 1.4 };
  const wCore = worldPlan(m, corePlan);
  const coreLouvers =
    sideSlot(m, 10.0, -19.8, -2.2, 34.5, 68.5, 1.0, 4) +
    Array.from({ length: 7 }, (_, i) =>
      sideSlot(m, 10.0, -17.5, -4.5, 42.0 + i * 3.4, 43.6 + i * 3.4, 0.65, 3)
    ).join("");
  const coreSeams =
    k.lineSvg(k.sideSeam(wCore, zBase + 27.5, P, 4), { tone: "faint" }) +
    k.lineSvg(k.sideSeam(wCore, zBase + 50.0, P, 4), { tone: "faint" }) +
    k.lineSvg(coreLouvers, { tone: "faint" });
  m.slab({
    name: "hsm.core",
    plan: corePlan,
    z: 5.5,
    h: 66.0,
    mat: "gunmetal",
    tone: "mid",
    bevel: 0.45,
    steps: 4,
    inner: coreSeams
  });

  const leftPostPlan = { x: -26.0, y: 10.0, w: 3.8, d: 5.5, r: 0.8 };
  const postDotsL = Array.from({ length: 8 }, (_, i) => m.at([-24.1, 15.5, 11.0 + i * 7.6]));
  m.slab({
    name: "hsm.post.left",
    plan: leftPostPlan,
    z: 5.5,
    h: 66.0,
    mat: "gunmetal",
    tone: "hi",
    bevel: 0.35,
    steps: 3,
    inner: k.lineSvg(frontSlot(m, 15.5, -25.1, -23.1, 9.0, 68.0, 0.45, 3), { tone: "faint" }),
    extra: k.dotsSvg(postDotsL, { size: 0.42, tone: "mid" })
  });

  const rightPostPlan = { x: 6.2, y: 10.0, w: 3.8, d: 5.5, r: 0.8 };
  const postDotsR = Array.from({ length: 8 }, (_, i) => m.at([8.1, 15.5, 11.0 + i * 7.6]));
  m.slab({
    name: "hsm.post.right",
    plan: rightPostPlan,
    z: 5.5,
    h: 66.0,
    mat: "gunmetal",
    tone: "hi",
    bevel: 0.35,
    steps: 3,
    inner: k.lineSvg(frontSlot(m, 15.5, 7.1, 9.1, 9.0, 68.0, 0.45, 3), { tone: "faint" }),
    extra: k.dotsSvg(postDotsR, { size: 0.42, tone: "mid" })
  });

  m.slab({
    name: "hsm.sill.bot",
    plan: { x: -22.2, y: 10.0, w: 28.4, d: 5.5, r: 0.6 },
    z: 5.5,
    h: 3.0,
    mat: "steel",
    tone: "mid",
    bevel: 0.25,
    steps: 3
  });

  const meshDoorPlan = { x: -22.0, y: 10.0, w: 28.0, d: 5.3, r: 0.7 };
  const meshFrame =
    frontSlot(m, 15.3, -20.8, 4.8, 9.7, 25.3, 0.9, 4) +
    frontSlot(m, 15.3, -19.8, 3.8, 10.6, 24.4, 0.7, 4);
  const hexDots = hexMeshPoints(m, 15.3, -18.8, 2.8, 11.6, 23.4, 2.0, 1.75);
  m.slab({
    name: "hsm.door.mesh",
    plan: meshDoorPlan,
    z: 8.5,
    h: 18.0,
    mat: "gunmetal",
    tone: "mid",
    bevel: 0.35,
    steps: 3,
    inner: k.lineSvg(meshFrame, { tone: "lo" }),
    extra: k.dotsSvg(hexDots, { size: 0.5, tone: "lo" })
  });

  m.slab({
    name: "hsm.transom.mid",
    plan: { x: -22.2, y: 10.0, w: 28.4, d: 5.5, r: 0.6 },
    z: 26.5,
    h: 2.5,
    mat: "steel",
    tone: "hi",
    bevel: 0.25,
    steps: 3,
    extra: k.dotsSvg(
      [m.at([-19.5, 15.5, 27.75]), m.at([-8.0, 15.5, 27.75]), m.at([3.5, 15.5, 27.75])],
      { size: 0.44, tone: "mid" }
    )
  });

  const lintelRules = [14, 9]
    .map((len, idx) =>
      k.segment(
        m.world([-19.5, 15.5, 70.3 - idx * 1.1]),
        m.world([-19.5 + len, 15.5, 70.3 - idx * 1.1]),
        P
      )
    )
    .join("");
  m.slab({
    name: "hsm.lintel.top",
    plan: { x: -22.2, y: 10.0, w: 28.4, d: 5.5, r: 0.6 },
    z: 68.0,
    h: 3.5,
    mat: "steel",
    tone: "hi",
    bevel: 0.3,
    steps: 3,
    inner:
      k.lineSvg(frontSlot(m, 15.5, -20.6, -3.5, 68.7, 70.9, 0.45, 3), { tone: "lo" }) +
      k.lineSvg(lintelRules, { tone: "lo", free: true }),
    extra: m.anim(
      k.dotsSvg([m.at([1.5, 15.5, 69.8]), m.at([3.8, 15.5, 69.8])], { size: 0.52, tone: "hi" }),
      { kind: "blink", speed: 2.4, phase: 0.5 }
    )
  });

  const bladeSpecs = [
    { z: 30.2, mat: "steel", tone: "hi" },
    { z: 39.4, mat: "chrome", tone: "hi" },
    { z: 48.6, mat: "gunmetal", tone: "mid" },
    { z: 57.8, mat: "steel", tone: "hi" }
  ];
  bladeSpecs.forEach((spec, idx) => {
    const bz = spec.z;
    const lcd = frontSlot(m, 14.5, -18.8, -8.2, bz + 1.5, bz + 5.9, 0.55, 3);
    const slot = frontSlot(m, 14.5, -6.4, -0.4, bz + 3.1, bz + 4.5, 0.35, 3);
    const keyRing = k.sideRing(m.world([2.1, 14.5, bz + 3.7]), 1.1, "y", P, 16);
    const bladeRules = k.segment(
      m.world([-17.6, 14.5, bz + 3.9]),
      m.world([-10.2, 14.5, bz + 3.9]),
      P
    );
    const leds = [
      m.at([-5.6, 14.5, bz + 1.8]),
      m.at([-3.8, 14.5, bz + 1.8]),
      m.at([-2.0, 14.5, bz + 1.8]),
      m.at([2.1, 14.5, bz + 3.7])
    ];
    m.slab({
      name: `hsm.blade.${idx}`,
      plan: { x: -20.4, y: 10.0, w: 24.8, d: 4.5, r: 0.55 },
      z: bz,
      h: 7.4,
      mat: spec.mat,
      tone: spec.tone,
      bevel: 0.28,
      steps: 3,
      inner:
        k.lineSvg(lcd + slot + keyRing, { tone: "lo" }) +
        k.lineSvg(bladeRules, { tone: "mid", free: true }),
      extra: m.anim(
        k.dotsSvg(leds, { size: 0.46, tone: idx === 1 ? "hi" : "mid" }),
        { kind: "blink", speed: 2.1 + idx * 0.5, phase: idx * 1.15 }
      )
    });

    m.slab({
      name: `hsm.blade.${idx}.earL`,
      plan: { x: -22.0, y: 13.4, w: 1.6, d: 1.4, r: 0.3 },
      z: bz + 0.5,
      h: 6.4,
      mat: "chrome",
      tone: "mid",
      bevel: 0.15,
      steps: 2,
      extra: k.dotsSvg([m.at([-21.2, 14.8, bz + 2.0]), m.at([-21.2, 14.8, bz + 5.4])], {
        size: 0.38,
        tone: "lo"
      })
    });

    m.slab({
      name: `hsm.blade.${idx}.earR`,
      plan: { x: 4.4, y: 13.4, w: 1.6, d: 1.4, r: 0.3 },
      z: bz + 0.5,
      h: 6.4,
      mat: "chrome",
      tone: "mid",
      bevel: 0.15,
      steps: 2,
      extra: k.dotsSvg([m.at([5.2, 14.8, bz + 2.0]), m.at([5.2, 14.8, bz + 5.4])], {
        size: 0.38,
        tone: "lo"
      })
    });
  });

  m.slab({
    name: "hsm.handle.lugBot",
    plan: { x: 7.0, y: 15.5, w: 2.2, d: 2.4, r: 0.45 },
    z: 13.0,
    h: 3.0,
    mat: "steel",
    tone: "mid",
    bevel: 0.2,
    steps: 3
  });

  m.slab({
    name: "hsm.handle.lugTop",
    plan: { x: 7.0, y: 15.5, w: 2.2, d: 2.4, r: 0.45 },
    z: 57.0,
    h: 3.0,
    mat: "steel",
    tone: "mid",
    bevel: 0.2,
    steps: 3
  });

  m.disc({
    name: "hsm.handle.bar",
    cx: 8.1,
    cy: 17.0,
    z0: 16.0,
    z1: 57.0,
    r: 0.85,
    mat: "chrome",
    tone: "hi",
    bevel: 0.12
  });

  const roofPlan = { x: -25.2, y: -21.2, w: 34.4, d: 36.0, r: 1.5 };
  const wRoof = worldPlan(m, roofPlan);
  const roofPerf = k.dotGrid(m.plot.x - 4.0, m.plot.y + 3.0, 5, 4, 2.2, zBase + 74.5, P);
  m.slab({
    name: "hsm.roof",
    plan: roofPlan,
    z: 71.5,
    h: 3.0,
    mat: "steel",
    tone: "hi",
    bevel: 0.4,
    steps: 4,
    inner: k.lineSvg(k.planOutline(k.insetPlan(wRoof, 1.8), zBase + 74.5, P, 4), { tone: "faint" }),
    extra: k.dotsSvg(roofPerf, { size: 0.44, tone: "lo" })
  });

  const fanF = G.frameOf([m.plot.x - 7.5, m.plot.y - 10.0, 0], [0, 0, 1], [1, 0, 0], [0, 1, 0]);
  const fanZ1 = zBase + 77.6;
  const fanBlades = m.anim(
    k.lineSvg(G.spokesOf(fanF, fanZ1, 2.3, 6.8, 8, P, { sweep: 0.35 }), { tone: "mid" }),
    { kind: "spin", origin: [-7.5, -10.0, 77.6], axis: [0, 0, 1], speed: 4.6, phase: 0 }
  );
  const fanInner =
    k.lineSvg(G.circleOf(fanF, fanZ1, 6.8, P) + G.circleOf(fanF, fanZ1, 2.3, P), { tone: "lo" }) +
    fanBlades;
  m.disc({
    name: "hsm.fan.turret",
    cx: -7.5,
    cy: -10.0,
    z0: 74.5,
    z1: 77.6,
    r: 7.8,
    mat: "gunmetal",
    tone: "mid",
    bevel: 0.25,
    inner: fanInner
  });

  m.disc({
    name: "hsm.fan.hub",
    cx: -7.5,
    cy: -10.0,
    z0: 77.6,
    z1: 78.8,
    r: 2.3,
    mat: "chrome",
    tone: "hi",
    bevel: 0.16
  });

  m.disc({
    name: "hsm.beacon.base",
    cx: -19.2,
    cy: 7.5,
    z0: 74.5,
    z1: 76.4,
    r: 3.5,
    mat: "gunmetal",
    tone: "mid",
    bevel: 0.2,
    extra: k.dotsSvg(
      G.dotsOf(
        G.frameOf([m.plot.x - 19.2, m.plot.y + 7.5, 0], [0, 0, 1], [1, 0, 0], [0, 1, 0]),
        zBase + 76.4,
        2.6,
        6,
        P,
        { all: true }
      ),
      { size: 0.38, tone: "mid" }
    )
  });

  const beaconF = m.localFrame([-19.2, 7.5, 76.4], [0, 0, 1], [0, 1, 0]);
  const beaconSeams = [2.4, 3.0, 5.4, 6.0, 8.4]
    .map((s, idx) => G.arcOf(beaconF, s, idx % 2 === 1 ? 1.72 : 2.25, P))
    .join("");
  m.lathe({
    name: "hsm.beacon.stack",
    frame: beaconF,
    profile: [
      [0.0, 2.25],
      [2.4, 2.25],
      [2.4, 1.72],
      [3.0, 1.72],
      [3.0, 2.25],
      [5.4, 2.25],
      [5.4, 1.72],
      [6.0, 1.72],
      [6.0, 2.25],
      [8.4, 2.25]
    ],
    mat: "chrome",
    tone: "hi",
    inner: k.lineSvg(beaconSeams, { tone: "lo" }),
    anim: { kind: "pulse", speed: 3.2, phase: 0 }
  });

  m.disc({
    name: "hsm.beacon.cap",
    cx: -19.2,
    cy: 7.5,
    z0: 84.8,
    z1: 86.2,
    r: 2.3,
    mat: "gunmetal",
    tone: "mid",
    bevel: 0.22
  });

  m.slab({
    name: "jwks.plinth",
    plan: { x: 10.0, y: -12.2, w: 18.4, d: 32.4, r: 1.5 },
    z: 0,
    h: 3.5,
    mat: "gunmetal",
    tone: "lo",
    bevel: 0.35,
    steps: 4
  });

  const jwksSideSlots = [8.0, 11.2, 14.4]
    .map((lz) => sideSlot(m, 27.6, -7.5, 14.5, lz, lz + 1.6, 0.6, 3))
    .join("");
  m.slab({
    name: "jwks.body",
    plan: { x: 10.0, y: -11.6, w: 17.6, d: 31.2, r: 1.3 },
    z: 3.5,
    h: 24.0,
    mat: "gunmetal",
    tone: "mid",
    bevel: 0.4,
    steps: 4,
    seamZ: 15.5,
    inner: k.lineSvg(jwksSideSlots, { tone: "faint" })
  });

  const jwksDeckPlan = { x: 10.0, y: -12.0, w: 18.2, d: 32.2, r: 1.4 };
  const wJwksDeck = worldPlan(m, jwksDeckPlan);
  const jwksTamperDots = k.dotGrid(m.plot.x + 12.2, m.plot.y + 13.0, 3, 3, 1.8, zBase + 31.5, P);
  const jwksRules = [8.5, 6.0]
    .map((len, idx) =>
      k.lineOnTop(
        [m.plot.x + 12.0, m.plot.y - 7.8 + idx * 1.8],
        [m.plot.x + 12.0 + len, m.plot.y - 7.8 + idx * 1.8],
        zBase + 31.5,
        P
      )
    )
    .join("");
  m.slab({
    name: "jwks.deck",
    plan: jwksDeckPlan,
    z: 27.5,
    h: 4.0,
    mat: "steel",
    tone: "hi",
    bevel: 0.38,
    steps: 4,
    inner:
      k.lineSvg(k.planOutline(k.insetPlan(wJwksDeck, 1.4), zBase + 31.5, P, 4), { tone: "faint" }) +
      k.lineSvg(jwksRules, { tone: "lo", free: true }),
    extra: k.dotsSvg(jwksTamperDots, { size: 0.42, tone: "mid" })
  });

  m.slab({
    name: "jwks.guard",
    plan: { x: 10.4, y: -11.8, w: 17.4, d: 2.8, r: 0.7 },
    z: 31.5,
    h: 3.6,
    mat: "gunmetal",
    tone: "mid",
    bevel: 0.25,
    steps: 3,
    extra: m.anim(
      k.dotsSvg(
        [13.0, 16.0, 19.0, 22.0, 25.0].map((lx) => m.at([lx, -9.0, 33.3])),
        { size: 0.46, tone: "hi" }
      ),
      { kind: "blink", speed: 2.7, phase: 0.4 }
    )
  });

  const k1Ticks = k.radialTicks(m.plot.x + 16.8, m.plot.y - 1.8, 3.6, 16, 4, zBase + 33.4, [0.7, 1.2], P);
  m.disc({
    name: "jwks.k1.collar",
    cx: 16.8,
    cy: -1.8,
    z0: 31.5,
    z1: 33.4,
    r: 3.6,
    mat: "gunmetal",
    tone: "mid",
    bevel: 0.18,
    inner: k.lineSvg(k1Ticks.minor, { tone: "lo" }) + k.lineSvg(k1Ticks.major, { tone: "mid" })
  });

  const k1Slot = k.planOutline(
    { x: m.plot.x + 16.4, y: m.plot.y - 3.1, w: 0.8, d: 2.6, r: 0.25 },
    zBase + 37.4,
    P,
    3
  );
  m.disc({
    name: "jwks.k1.cyl",
    cx: 16.8,
    cy: -1.8,
    z0: 33.4,
    z1: 37.4,
    r: 2.35,
    mat: "steel",
    tone: "hi",
    bevel: 0.16,
    inner:
      k.lineSvg(k.knurl(m.plot.x + 16.8, m.plot.y - 1.8, 2.35, zBase + 33.4, zBase + 37.4, 22, P, 0), {
        tone: "lo"
      }) + k.lineSvg(k1Slot, { tone: "lo" })
  });

  const k2Ticks = k.radialTicks(m.plot.x + 21.0, m.plot.y + 8.6, 3.7, 16, 4, zBase + 33.4, [0.7, 1.2], P);
  m.disc({
    name: "jwks.k2.collar",
    cx: 21.0,
    cy: 8.6,
    z0: 31.5,
    z1: 33.4,
    r: 3.7,
    mat: "steel",
    tone: "mid",
    bevel: 0.18,
    inner: k.lineSvg(k2Ticks.minor, { tone: "lo" }) + k.lineSvg(k2Ticks.major, { tone: "mid" })
  });

  m.disc({
    name: "jwks.k2.cyl",
    cx: 21.0,
    cy: 8.6,
    z0: 33.4,
    z1: 37.8,
    r: 2.45,
    mat: "chrome",
    tone: "hi",
    lit: true,
    bevel: 0.16,
    inner: k.lineSvg(
      k.knurl(m.plot.x + 21.0, m.plot.y + 8.6, 2.45, zBase + 33.4, zBase + 37.8, 22, P, 0),
      { tone: "lo" }
    )
  });

  const k2KeyOsc = {
    kind: "osc",
    origin: [21.0, 8.6, 41.0],
    axis: [0, 0, 1],
    amp: 0.28,
    speed: 1.4,
    phase: 0.3
  };
  m.slab({
    name: "jwks.k2.blade",
    plan: { x: 20.4, y: 7.0, w: 1.2, d: 3.2, r: 0.3 },
    z: 37.8,
    h: 2.8,
    mat: "chrome",
    tone: "hi",
    lit: true,
    bevel: 0.12,
    steps: 2,
    anim: k2KeyOsc
  });

  m.slab({
    name: "jwks.k2.bow",
    plan: { x: 20.2, y: 5.7, w: 1.6, d: 5.8, r: 0.7 },
    z: 40.6,
    h: 4.6,
    mat: "chrome",
    tone: "hi",
    lit: true,
    bevel: 0.2,
    steps: 3,
    inner: k.lineSvg(k.sideRing(m.world([21.8, 8.6, 43.3]), 1.1, "x", P, 16), { tone: "lo" }),
    anim: k2KeyOsc
  });

  m.slab({
    name: "jwks.usb.collar",
    plan: { x: 16.0, y: 19.6, w: 6.4, d: 1.4, r: 0.45 },
    z: 17.6,
    h: 3.6,
    mat: "chrome",
    tone: "hi",
    bevel: 0.18,
    steps: 3
  });

  m.slab({
    name: "jwks.usb.plug",
    plan: { x: 17.2, y: 21.0, w: 4.0, d: 1.3, r: 0.25 },
    z: 18.4,
    h: 2.0,
    mat: "steel",
    tone: "mid",
    bevel: 0.1,
    steps: 2
  });

  const yubiTouch =
    k.ring(m.plot.x + 19.2, m.plot.y + 24.4, 1.35, zBase + 20.7, P, 18) +
    k.ring(m.plot.x + 19.2, m.plot.y + 24.4, 0.55, zBase + 20.7, P, 12);
  m.slab({
    name: "jwks.yubikey",
    plan: { x: 16.4, y: 22.3, w: 5.6, d: 4.3, r: 0.7 },
    z: 18.1,
    h: 2.6,
    mat: "pcb",
    tone: "hi",
    bevel: 0.22,
    steps: 3,
    inner: m.anim(k.lineSvg(yubiTouch, { tone: "hi" }), { kind: "blink", speed: 2.6, phase: 0.8 }),
    extra: m.anim(
      k.dotsSvg([m.at([19.2, 25.9, 20.7])], { size: 0.45, tone: "hi" }),
      { kind: "blink", speed: 2.6, phase: 0.8 }
    )
  });

  return m.finalize({ audit });
}

function buildNotary(P, audit = false) {
  const m = createMonumentBuilder("notary", P);
  const zBase = m.world([0, 0, 0])[2];

  const plinthPlan = { x: -29.0, y: -21.0, w: 40.0, d: 38.0, r: 1.8 };
  const wPlinth = worldPlan(m, plinthPlan);
  m.slab({
    name: "tape.plinth",
    plan: plinthPlan,
    z: 0,
    h: 3.5,
    mat: "gunmetal",
    tone: "lo",
    bevel: 0.45,
    steps: 5,
    inner: k.lineSvg(k.planOutline(k.insetPlan(wPlinth, 1.6), zBase + 3.5, P, 4), { tone: "faint" })
  });

  const vacColumns =
    frontSlot(m, 12.7, -23.0, -17.4, 7.6, 19.8, 1.2, 4) +
    frontSlot(m, 12.7, -15.6, -10.0, 7.6, 19.8, 1.2, 4);
  const vacRecess = m.recess({
    clipId: "notary-vac-col",
    x0: -25.0,
    x1: -8.0,
    z0: 6.2,
    z1: 21.2,
    r: 1.4,
    depth: 1.8,
    faceY: 14.5,
    insideSvg: k.lineSvg(vacColumns, { tone: "lo" })
  });
  const lowerSideVents = Array.from({ length: 4 }, (_, i) =>
    sideSlot(m, 10.0, -17.0, -7.0, 17.5 + i * 3.2, 19.0 + i * 3.2, 0.55, 3)
  ).join("");
  m.slab({
    name: "tape.lower",
    plan: { x: -28.0, y: -20.0, w: 38.0, d: 34.5, r: 1.4 },
    z: 3.5,
    h: 30.0,
    mat: "gunmetal",
    tone: "mid",
    bevel: 0.45,
    steps: 4,
    seamZ: 22.8,
    inner: k.lineSvg(lowerSideVents, { tone: "faint" }),
    extra: vacRecess
  });

  m.slab({
    name: "tape.desk",
    plan: { x: -28.0, y: 14.5, w: 38.0, d: 4.3, r: 0.9 },
    z: 23.5,
    h: 5.0,
    mat: "steel",
    tone: "hi",
    bevel: 0.35,
    steps: 4
  });

  const meterRingL = k.sideRing(m.world([-23.2, 18.2, 30.4]), 1.3, "y", P, 18);
  const meterRingR = k.sideRing(m.world([-18.0, 18.2, 30.4]), 1.3, "y", P, 18);
  const meterNeedleL = m.anim(
    k.lineSvg(k.segment(m.world([-23.2, 18.2, 30.4]), m.world([-22.5, 18.2, 31.3]), P), {
      tone: "hi",
      free: "end"
    }),
    { kind: "osc", origin: [-23.2, 18.2, 30.4], axis: [0, 1, 0], up: [0, 0, 1], amp: 0.36, speed: 2.3, phase: 0.2 }
  );
  const meterNeedleR = m.anim(
    k.lineSvg(k.segment(m.world([-18.0, 18.2, 30.4]), m.world([-18.7, 18.2, 31.3]), P), {
      tone: "hi",
      free: "end"
    }),
    { kind: "osc", origin: [-18.0, 18.2, 30.4], axis: [0, 1, 0], up: [0, 0, 1], amp: 0.36, speed: 2.9, phase: 1.4 }
  );
  m.slab({
    name: "tape.meter.bank",
    plan: { x: -26.4, y: 14.8, w: 11.6, d: 3.4, r: 0.6 },
    z: 28.5,
    h: 3.8,
    mat: "gunmetal",
    tone: "mid",
    bevel: 0.25,
    steps: 3,
    inner: k.lineSvg(meterRingL + meterRingR, { tone: "lo" }),
    extra:
      k.dotsSvg([m.at([-23.2, 18.2, 30.4]), m.at([-18.0, 18.2, 30.4])], { size: 0.38, tone: "hi" }) +
      meterNeedleL +
      meterNeedleR
  });

  const togglePositions = [-13.2, -7.2, -1.2, 4.4];
  togglePositions.forEach((lx, idx) => {
    m.slab({
      name: `tape.toggle.${idx}`,
      plan: { x: lx, y: 15.2, w: 4.6, d: 3.0, r: 0.5 },
      z: 28.5,
      h: 2.2 + (idx % 2) * 0.5,
      mat: idx % 2 === 0 ? "chrome" : "steel",
      tone: "hi",
      bevel: 0.2,
      steps: 3,
      extra: k.dotsSvg([m.at([lx + 1.4, 18.2, 29.6]), m.at([lx + 3.2, 18.2, 29.6])], {
        size: 0.42,
        tone: idx === 3 ? "hi" : "mid"
      })
    });
  });

  m.slab({
    name: "tape.waist",
    plan: { x: -28.0, y: -20.0, w: 38.0, d: 36.0, r: 1.3 },
    z: 33.5,
    h: 3.0,
    mat: "steel",
    tone: "hi",
    bevel: 0.32,
    steps: 4
  });

  const tapeWeb =
    k.segment(m.world([-21.8, 12.2, 55.5]), m.world([-21.2, 12.2, 45.2]), P) +
    k.segment(m.world([-21.2, 12.2, 45.2]), m.world([-14.2, 12.2, 41.8]), P) +
    k.segment(m.world([-14.2, 12.2, 41.8]), m.world([-11.2, 12.2, 45.4]), P) +
    k.segment(m.world([-6.8, 12.2, 45.4]), m.world([-3.8, 12.2, 41.8]), P) +
    k.segment(m.world([-3.8, 12.2, 41.8]), m.world([3.2, 12.2, 45.2]), P) +
    k.segment(m.world([3.2, 12.2, 45.2]), m.world([3.6, 12.2, 55.5]), P);
  const bayRecess = m.recess({
    clipId: "notary-tape-bay",
    x0: -25.0,
    x1: 7.0,
    z0: 38.2,
    z1: 70.8,
    r: 1.8,
    depth: 1.8,
    faceY: 12.2,
    insideSvg: k.lineSvg(tapeWeb, { tone: "mid" })
  });
  const upperSideDetail =
    sideSlot(m, 10.0, -17.5, 9.5, 39.5, 71.5, 1.0, 4) +
    Array.from({ length: 5 }, (_, i) =>
      sideSlot(m, 10.0, -15.0, -2.5, 55.0 + i * 3.0, 56.4 + i * 3.0, 0.55, 3)
    ).join("");
  m.slab({
    name: "tape.upper.core",
    plan: { x: -28.0, y: -20.0, w: 38.0, d: 32.2, r: 1.4 },
    z: 36.5,
    h: 38.5,
    mat: "steel",
    tone: "hi",
    bevel: 0.45,
    steps: 4,
    seamZ: 52.0,
    inner: k.lineSvg(upperSideDetail, { tone: "faint" }),
    extra: bayRecess
  });

  m.slab({
    name: "tape.cheek.left",
    plan: { x: -28.0, y: 12.2, w: 2.8, d: 3.8, r: 0.6 },
    z: 36.5,
    h: 35.5,
    mat: "steel",
    tone: "hi",
    bevel: 0.25,
    steps: 3
  });

  m.slab({
    name: "tape.cheek.right",
    plan: { x: 7.2, y: 12.2, w: 2.8, d: 3.8, r: 0.6 },
    z: 36.5,
    h: 35.5,
    mat: "steel",
    tone: "hi",
    bevel: 0.25,
    steps: 3
  });

  const canopyRules = [16, 11]
    .map((len, idx) =>
      k.segment(
        m.world([-24.5, 16.4, 73.9 - idx * 1.0]),
        m.world([-24.5 + len, 16.4, 73.9 - idx * 1.0]),
        P
      )
    )
    .join("");
  m.slab({
    name: "tape.canopy",
    plan: { x: -28.0, y: 12.2, w: 38.0, d: 4.2, r: 0.8 },
    z: 72.0,
    h: 3.0,
    mat: "steel",
    tone: "hi",
    bevel: 0.32,
    steps: 4,
    inner: k.lineSvg(canopyRules, { tone: "lo", free: true }),
    extra: k.dotsSvg([m.at([3.5, 16.4, 73.5]), m.at([5.8, 16.4, 73.5])], { size: 0.48, tone: "hi" })
  });

  const crownPlan = { x: -26.8, y: -18.8, w: 35.6, d: 33.8, r: 1.4 };
  const wCrown = worldPlan(m, crownPlan);
  const crownPerf = k.dotGrid(m.plot.x - 22.0, m.plot.y - 14.0, 9, 4, 3.0, zBase + 78.0, P);
  m.slab({
    name: "tape.crown",
    plan: crownPlan,
    z: 75.0,
    h: 3.0,
    mat: "gunmetal",
    tone: "mid",
    bevel: 0.35,
    steps: 4,
    inner: k.lineSvg(k.planOutline(k.insetPlan(wCrown, 1.8), zBase + 78.0, P, 4), { tone: "faint" }),
    extra: k.dotsSvg(crownPerf, { size: 0.42, tone: "lo" })
  });

  const reels = [
    { tag: "L", cx: -17.2, packR: 5.2, phase: 0.16, lit: false, mat: "steel", speed: 2.1 },
    { tag: "R", cx: -0.8, packR: 4.8, phase: 0.52, lit: true, mat: "chrome", speed: 2.4 }
  ];
  reels.forEach((reel) => {
    const F = m.localFrame([reel.cx, 12.2, 58.2], [0, 1, 0], [0, 0, 1]);
    m.lathe({
      name: `tape.reel${reel.tag}.pack`,
      frame: F,
      profile: [
        [0.0, 7.0],
        [0.55, 7.0],
        [0.55, reel.packR],
        [1.95, reel.packR]
      ],
      mat: "gunmetal",
      tone: "lo"
    });

    const reelSpokes = m.anim(
      k.lineSvg(G.spokesOf(F, 2.55, 2.2, 6.35, 6, P, { phase: reel.phase }), {
        tone: reel.lit ? "hi" : "mid"
      }),
      { kind: "spin", frame: F, s: 2.55, speed: reel.speed, phase: reel.phase }
    );
    const flangeInner =
      k.lineSvg(G.circleOf(F, 2.55, 6.35, P) + G.circleOf(F, 2.55, 2.2, P), { tone: "lo" }) +
      reelSpokes;
    m.lathe({
      name: `tape.reel${reel.tag}.flange`,
      frame: F,
      profile: [
        [1.95, 7.1],
        [2.55, 7.1]
      ],
      mat: reel.mat,
      tone: "hi",
      lit: reel.lit,
      inner: flangeInner
    });

    m.lathe({
      name: `tape.reel${reel.tag}.hub`,
      frame: F,
      profile: [
        [2.55, 2.2],
        [3.1, 2.2],
        [3.1, 1.3],
        [3.5, 1.3]
      ],
      mat: "chrome",
      tone: "hi",
      lit: reel.lit,
      extra: m.anim(
        k.dotsSvg(G.dotsOf(F, 3.5, 0.75, 3, P, { all: true }), { size: 0.36, tone: "mid" }),
        { kind: "spin", frame: F, s: 3.5, speed: reel.speed, phase: reel.phase }
      )
    });
  });

  m.slab({
    name: "tape.head.block",
    plan: { x: -11.2, y: 12.2, w: 4.4, d: 3.0, r: 0.5 },
    z: 42.8,
    h: 5.4,
    mat: "chrome",
    tone: "hi",
    bevel: 0.22,
    steps: 3,
    inner: k.lineSvg(frontSlot(m, 15.2, -10.3, -7.7, 43.8, 47.2, 0.35, 3), { tone: "lo" })
  });

  const rollerSpecs = [
    { cx: -21.2, cz: 45.2, r: 1.6, mat: "chrome" },
    { cx: -14.2, cz: 41.8, r: 1.95, mat: "gunmetal" },
    { cx: -3.8, cz: 41.8, r: 1.95, mat: "chrome" },
    { cx: 3.2, cz: 45.2, r: 1.6, mat: "chrome" }
  ];
  rollerSpecs.forEach((rl, idx) => {
    const rF = m.localFrame([rl.cx, 12.2, rl.cz], [0, 1, 0], [0, 0, 1]);
    m.lathe({
      name: `tape.roller.${idx}`,
      frame: rF,
      profile: [
        [0.0, rl.r],
        [2.4, rl.r]
      ],
      mat: rl.mat,
      tone: "hi",
      inner: k.lineSvg(G.circleOf(rF, 2.4, rl.r * 0.52, P), { tone: "lo" })
    });
  });

  m.slab({
    name: "tape.busbox",
    plan: { x: 10.0, y: -14.0, w: 2.8, d: 8.5, r: 0.6 },
    z: 3.5,
    h: 11.0,
    mat: "steel",
    tone: "mid",
    bevel: 0.22,
    steps: 3
  });

  m.slab({
    name: "watch.plinth",
    plan: { x: 17.4, y: -10.6, w: 12.8, d: 28.2, r: 1.4 },
    z: 0,
    h: 3.0,
    mat: "gunmetal",
    tone: "lo",
    bevel: 0.32,
    steps: 4
  });

  m.slab({
    name: "watch.body",
    plan: { x: 18.2, y: -9.8, w: 11.2, d: 26.0, r: 1.2 },
    z: 3.0,
    h: 30.0,
    mat: "gunmetal",
    tone: "mid",
    bevel: 0.38,
    steps: 4,
    seamZ: 18.0
  });

  const merkleRoot = [23.8, 17.4, 27.6];
  const merkleL1 = [
    [21.4, 17.4, 22.0],
    [26.2, 17.4, 22.0]
  ];
  const merkleL2 = [
    [20.2, 17.4, 16.2],
    [22.6, 17.4, 16.2],
    [25.0, 17.4, 16.2],
    [27.4, 17.4, 16.2]
  ];
  const merkleL3 = [
    [19.6, 17.4, 10.4],
    [20.8, 17.4, 10.4],
    [22.0, 17.4, 10.4],
    [23.2, 17.4, 10.4],
    [24.4, 17.4, 10.4],
    [25.6, 17.4, 10.4],
    [26.8, 17.4, 10.4],
    [28.0, 17.4, 10.4]
  ];
  const merkleEdges = [
    k.segment(m.world(merkleRoot), m.world(merkleL1[0]), P),
    k.segment(m.world(merkleRoot), m.world(merkleL1[1]), P),
    k.segment(m.world(merkleL1[0]), m.world(merkleL2[0]), P),
    k.segment(m.world(merkleL1[0]), m.world(merkleL2[1]), P),
    k.segment(m.world(merkleL1[1]), m.world(merkleL2[2]), P),
    k.segment(m.world(merkleL1[1]), m.world(merkleL2[3]), P),
    ...merkleL2.flatMap((parent, idx) => [
      k.segment(m.world(parent), m.world(merkleL3[idx * 2]), P),
      k.segment(m.world(parent), m.world(merkleL3[idx * 2 + 1]), P)
    ])
  ].join("");
  const merkleTierDots =
    m.anim(
      k.dotsSvg(merkleL3.map((pt) => m.at(pt)), { size: 0.54, tone: "hi" }),
      { kind: "pulse", speed: 2.8, phase: 0.0 }
    ) +
    m.anim(
      k.dotsSvg(merkleL2.map((pt) => m.at(pt)), { size: 0.54, tone: "hi" }),
      { kind: "pulse", speed: 2.8, phase: 1.1 }
    ) +
    m.anim(
      k.dotsSvg(merkleL1.map((pt) => m.at(pt)), { size: 0.54, tone: "hi" }),
      { kind: "pulse", speed: 2.8, phase: 2.2 }
    ) +
    m.anim(
      k.dotsSvg([m.at(merkleRoot)], { size: 0.58, tone: "hi" }),
      { kind: "blink", speed: 2.8, phase: 3.3 }
    );
  m.slab({
    name: "watch.face",
    plan: { x: 18.8, y: 16.2, w: 10.0, d: 1.2, r: 0.5 },
    z: 5.5,
    h: 25.5,
    mat: "steel",
    tone: "hi",
    bevel: 0.2,
    steps: 3,
    inner: k.lineSvg(merkleEdges, { tone: "lo" }),
    extra: merkleTierDots
  });

  const watchTopDots = k.dotGrid(m.plot.x + 20.4, m.plot.y + 8.5, 4, 3, 1.8, zBase + 35.2, P);
  m.slab({
    name: "watch.cap",
    plan: { x: 18.5, y: -9.5, w: 10.6, d: 25.4, r: 1.0 },
    z: 33.0,
    h: 2.2,
    mat: "steel",
    tone: "hi",
    bevel: 0.25,
    steps: 3,
    extra: k.dotsSvg(watchTopDots, { size: 0.42, tone: "mid" })
  });

  m.disc({
    name: "watch.turret",
    cx: 23.8,
    cy: 11.2,
    z0: 35.2,
    z1: 38.8,
    r: 2.5,
    mat: "chrome",
    tone: "hi",
    bevel: 0.18,
    inner: k.lineSvg(
      k.knurl(m.plot.x + 23.8, m.plot.y + 11.2, 2.5, zBase + 35.2, zBase + 38.8, 20, P, 0),
      { tone: "lo" }
    )
  });

  m.tube({
    name: "notary.coax.primary",
    waypoints: [
      [10.0, 3.5, 44.5],
      [23.8, 3.5, 44.5],
      [23.8, 3.5, 35.2]
    ],
    r: 1.0,
    bend: 2.8,
    flangeR: 1.65,
    flangeL: 0.9,
    mat: "gunmetal",
    flangeMat: "chrome",
    tone: "hi",
    rings: { pitch: 1.9, twist: 1.25, cross: true },
    anim: { kind: "flow", speed: 2.2, phase: 0 }
  });

  m.tube({
    name: "notary.coax.sync",
    waypoints: [
      [10.0, -4.5, 48.5],
      [23.8, -4.5, 48.5],
      [23.8, -4.5, 35.2]
    ],
    r: 0.82,
    bend: 2.5,
    flangeR: 1.38,
    flangeL: 0.8,
    mat: "steel",
    flangeMat: "chrome",
    tone: "mid",
    rings: { pitch: 1.75, twist: 1.15, cross: true },
    anim: { kind: "flow", speed: 2.6, phase: 1.2 }
  });

  return m.finalize({ audit });
}

function buildSeal(P, audit = false) {
  const m = createMonumentBuilder("seal", P);
  const zBase = m.world([0, 0, 0])[2];

  const dockPlan = { x: -28.0, y: -12.0, w: 56.5, d: 24.0, r: 1.8 };
  const wDock = worldPlan(m, dockPlan);
  const dockBolts = k.corners(dockPlan, 3.2);
  m.slab({
    name: "gpu.dock.base",
    plan: dockPlan,
    z: 0,
    h: 4.0,
    mat: "gunmetal",
    tone: "lo",
    bevel: 0.45,
    steps: 5,
    inner:
      k.lineSvg(k.planOutline(k.insetPlan(wDock, 1.5), zBase + 4.0, P, 4), { tone: "faint" }) +
      k.lineSvg(
        dockBolts.map(([lx, ly]) => k.ring(m.plot.x + lx, m.plot.y + ly, 1.1, zBase + 4.0, P, 14)).join(""),
        { tone: "lo" }
      ),
    extra: k.dotsSvg(
      dockBolts.map(([lx, ly]) => m.at([lx, ly, 4.0])),
      { size: 0.44, tone: "mid" }
    )
  });

  const rulerPlan = { x: -21.0, y: 6.8, w: 36.0, d: 3.6, r: 0.6 };
  const dockTicks = k.topTicks(
    m.plot.x - 19.0,
    m.plot.x + 13.0,
    3.0,
    4,
    m.plot.y + 7.1,
    zBase + 4.7,
    [1.4, 2.4],
    P
  );
  m.slab({
    name: "gpu.dock.ruler",
    plan: rulerPlan,
    z: 4.0,
    h: 0.7,
    mat: "steel",
    tone: "lo",
    bevel: 0,
    steps: 3,
    inner: k.lineSvg(dockTicks.minor, { tone: "lo" }) + k.lineSvg(dockTicks.major, { tone: "mid" })
  });

  m.slab({
    name: "gpu.dock.slot",
    plan: { x: -24.4, y: -4.2, w: 45.8, d: 7.0, r: 0.8 },
    z: 4.0,
    h: 5.0,
    mat: "gunmetal",
    tone: "mid",
    bevel: 0.3,
    steps: 3,
    seamZ: 6.8
  });

  m.slab({
    name: "gpu.dock.latch",
    plan: { x: 21.4, y: -2.8, w: 3.0, d: 4.2, r: 0.6 },
    z: 4.0,
    h: 6.6,
    mat: "chrome",
    tone: "hi",
    bevel: 0.2,
    steps: 3
  });

  m.slab({
    name: "gpu.dock.ioPost",
    plan: { x: -28.2, y: -6.8, w: 3.0, d: 11.8, r: 0.7 },
    z: 4.0,
    h: 5.0,
    mat: "steel",
    tone: "mid",
    bevel: 0.25,
    steps: 3
  });

  m.slab({
    name: "gpu.dock.psu",
    plan: { x: 24.8, y: -8.2, w: 5.4, d: 6.8, r: 0.8 },
    z: 4.0,
    h: 7.5,
    mat: "gunmetal",
    tone: "mid",
    bevel: 0.28,
    steps: 3,
    extra: m.anim(
      k.dotsSvg([m.at([26.5, -1.4, 9.2]), m.at([28.6, -1.4, 9.2])], { size: 0.46, tone: "hi" }),
      { kind: "blink", speed: 2.5, phase: 0.3 }
    )
  });

  m.slab({
    name: "gpu.io.plate",
    plan: { x: -28.2, y: -6.8, w: 1.8, d: 11.8, r: 0.35 },
    z: 9.0,
    h: 40.2,
    mat: "chrome",
    tone: "hi",
    bevel: 0.2,
    steps: 2,
    inner: k.lineSvg(frontSlot(m, 5.0, -27.9, -26.7, 13.0, 45.0, 0.25, 2), { tone: "lo" })
  });

  m.slab({
    name: "gpu.io.lip",
    plan: { x: -30.2, y: -6.8, w: 3.8, d: 11.8, r: 0.45 },
    z: 49.2,
    h: 1.6,
    mat: "chrome",
    tone: "hi",
    bevel: 0.18,
    steps: 3,
    extra: k.dotsSvg([m.at([-29.0, -3.5, 50.8]), m.at([-29.0, 2.2, 50.8])], {
      size: 0.45,
      tone: "mid"
    })
  });

  [16.0, 24.0, 32.0].forEach((pz, idx) => {
    m.slab({
      name: `gpu.io.port.${idx}`,
      plan: { x: -29.1, y: -3.8, w: 0.9, d: 4.2, r: 0.25 },
      z: pz,
      h: 5.2,
      mat: "steel",
      tone: "mid",
      bevel: 0.12,
      steps: 2
    });
  });

  const fingerTicks = Array.from({ length: 18 }, (_, i) => {
    const lx = -21.0 + i * 2.2;
    return k.segment(m.world([lx, 0.4, 9.0]), m.world([lx, 0.4, 12.2]), P);
  }).join("");
  m.slab({
    name: "gpu.fingers",
    plan: { x: -23.0, y: -2.0, w: 42.4, d: 2.4, r: 0.4 },
    z: 9.0,
    h: 3.2,
    mat: "pcb",
    tone: "hi",
    bevel: 0.15,
    steps: 2,
    inner: k.lineSvg(fingerTicks, { tone: "hi" })
  });

  m.slab({
    name: "gpu.backplate",
    plan: { x: -26.4, y: -6.8, w: 50.2, d: 1.6, r: 0.4 },
    z: 12.2,
    h: 35.0,
    mat: "steel",
    tone: "mid",
    bevel: 0.22,
    steps: 2
  });

  m.slab({
    name: "gpu.pcb",
    plan: { x: -26.4, y: -5.2, w: 50.4, d: 1.6, r: 0.4 },
    z: 12.2,
    h: 35.3,
    mat: "pcb",
    tone: "mid",
    bevel: 0.2,
    steps: 2
  });

  const topFinLines = Array.from({ length: 22 }, (_, i) => {
    const lx = -24.4 + i * 2.15;
    return k.lineOnTop([m.plot.x + lx, m.plot.y - 3.6], [m.plot.x + lx, m.plot.y + 2.6], zBase + 47.5, P);
  }).join("");
  const sideFinSlots = Array.from({ length: 9 }, (_, i) =>
    sideSlot(m, 23.8, -2.8, 1.8, 14.6 + i * 3.4, 16.0 + i * 3.4, 0.45, 3)
  ).join("");
  m.slab({
    name: "gpu.finstack",
    plan: { x: -26.2, y: -3.6, w: 50.0, d: 6.2, r: 0.7 },
    z: 12.2,
    h: 35.3,
    mat: "steel",
    tone: "hi",
    bevel: 0.35,
    steps: 3,
    inner:
      k.lineSvg(topFinLines, { tone: "lo" }) +
      k.lineSvg(sideFinSlots, { tone: "faint" })
  });

  m.slab({
    name: "gpu.pwr.header",
    plan: { x: 17.6, y: -6.8, w: 5.8, d: 5.6, r: 0.6 },
    z: 47.5,
    h: 2.9,
    mat: "gunmetal",
    tone: "mid",
    bevel: 0.22,
    steps: 3,
    extra: m.anim(
      k.dotsSvg([m.at([19.2, -1.2, 49.0]), m.at([21.8, -1.2, 49.0])], { size: 0.42, tone: "hi" }),
      { kind: "blink", speed: 2.8, phase: 1.1 }
    )
  });

  m.slab({
    name: "gpu.shroud.main",
    plan: { x: -26.2, y: 2.6, w: 50.2, d: 2.8, r: 0.7 },
    z: 12.8,
    h: 34.0,
    mat: "gunmetal",
    tone: "mid",
    bevel: 0.42,
    steps: 3
  });

  m.slab({
    name: "gpu.shroud.trimTop",
    plan: { x: -25.0, y: 5.4, w: 47.8, d: 0.9, r: 0.35 },
    z: 44.0,
    h: 2.5,
    mat: "steel",
    tone: "hi",
    bevel: 0.18,
    steps: 2
  });

  m.slab({
    name: "gpu.shroud.trimBot",
    plan: { x: -25.0, y: 5.4, w: 47.8, d: 0.9, r: 0.35 },
    z: 13.1,
    h: 2.5,
    mat: "steel",
    tone: "hi",
    bevel: 0.18,
    steps: 2
  });

  m.slab({
    name: "gpu.shroud.bolsterL",
    plan: { x: -26.2, y: 5.4, w: 2.0, d: 1.0, r: 0.35 },
    z: 16.5,
    h: 26.5,
    mat: "steel",
    tone: "hi",
    bevel: 0.16,
    steps: 2
  });

  m.slab({
    name: "gpu.shroud.bridge0",
    plan: { x: -9.8, y: 5.4, w: 1.6, d: 0.85, r: 0.3 },
    z: 18.0,
    h: 23.5,
    mat: "steel",
    tone: "mid",
    bevel: 0.15,
    steps: 2
  });

  m.slab({
    name: "gpu.shroud.bridge1",
    plan: { x: 6.2, y: 5.4, w: 1.6, d: 0.85, r: 0.3 },
    z: 18.0,
    h: 23.5,
    mat: "steel",
    tone: "mid",
    bevel: 0.15,
    steps: 2
  });

  m.slab({
    name: "gpu.shroud.bolsterR",
    plan: { x: 22.0, y: 5.4, w: 2.0, d: 1.0, r: 0.35 },
    z: 16.5,
    h: 26.5,
    mat: "steel",
    tone: "hi",
    bevel: 0.16,
    steps: 2
  });

  const badgeRules = [11.5, 7.5]
    .map((len, idx) =>
      k.segment(
        m.world([-6.5, 5.6, 47.9 - idx * 0.6]),
        m.world([-6.5 + len, 5.6, 47.9 - idx * 0.6]),
        P
      )
    )
    .join("");
  m.slab({
    name: "gpu.shroud.badge",
    plan: { x: -8.5, y: 2.6, w: 18.0, d: 3.0, r: 0.5 },
    z: 46.8,
    h: 1.7,
    mat: "chrome",
    tone: "hi",
    bevel: 0.2,
    steps: 3,
    inner: k.lineSvg(badgeRules, { tone: "lo", free: true })
  });

  const fanCenters = [-17.0, -1.0, 15.0];
  const fanSpeeds = [6.2, 6.8, 6.4];
  fanCenters.forEach((fcx, idx) => {
    const isCenter = idx === 1;
    const F = m.localFrame([fcx, 5.4, 29.8], [0, 1, 0], [0, 0, 1]);
    const fanRings = k.lineSvg(G.circleOf(F, 1.3, 6.4, P) + G.circleOf(F, 1.3, 2.2, P), {
      tone: "lo"
    });
    const fanBlades = m.anim(
      k.lineSvg(G.spokesOf(F, 1.3, 2.2, 6.4, 9, P, { sweep: 0.44, phase: idx * 0.28 }), {
        tone: isCenter ? "hi" : "mid"
      }),
      { kind: "spin", frame: F, s: 1.3, speed: fanSpeeds[idx], phase: idx * 0.7 }
    );
    const fanInner = (isCenter ? m.anim(fanRings, { kind: "pulse", speed: 2.4, phase: 0.2 }) : fanRings) + fanBlades;
    m.lathe({
      name: `gpu.fan.${idx}.rotor`,
      frame: F,
      profile: [
        [0.0, 7.1],
        [1.3, 7.1]
      ],
      mat: isCenter ? "chrome" : "gunmetal",
      tone: isCenter ? "hi" : "mid",
      lit: isCenter,
      inner: fanInner
    });

    const hubRing = k.lineSvg(G.circleOf(F, 2.2, 0.85, P), { tone: "lo" });
    m.lathe({
      name: `gpu.fan.${idx}.hub`,
      frame: F,
      profile: [
        [1.3, 2.2],
        [1.95, 2.2],
        [2.2, 1.55]
      ],
      mat: "chrome",
      tone: "hi",
      lit: isCenter,
      inner: isCenter ? m.anim(hubRing, { kind: "pulse", speed: 2.4, phase: 0.9 }) : hubRing
    });
  });

  const heatpipes = [
    { x0: -11.5, x1: -0.5, zTop: 54.4, mat: "copper", flangeMat: "chrome", anim: { kind: "pulse", speed: 1.9, phase: 0.0 } },
    { x0: -16.0, x1: 4.0, zTop: 57.8, mat: "chrome", flangeMat: "copper", anim: null },
    { x0: -20.5, x1: 8.5, zTop: 61.2, mat: "copper", flangeMat: "chrome", anim: { kind: "pulse", speed: 1.9, phase: 1.1 } }
  ];
  heatpipes.forEach((hp, idx) => {
    m.tube({
      name: `gpu.heatpipe.${idx}`,
      waypoints: [
        [hp.x0, -0.8, 47.5],
        [hp.x0, -0.8, hp.zTop],
        [hp.x1, -0.8, hp.zTop],
        [hp.x1, -0.8, 47.5]
      ],
      r: 0.78,
      bend: 2.5,
      flangeR: 1.25,
      flangeL: 0.75,
      mat: hp.mat,
      flangeMat: hp.flangeMat,
      tone: "hi",
      ...(hp.anim ? { anim: hp.anim } : {})
    });
  });

  m.tube({
    name: "gpu.pcie.power",
    waypoints: [
      [20.5, -4.6, 50.4],
      [20.5, -4.6, 57.6],
      [27.5, -4.6, 57.6],
      [27.5, -4.6, 11.5]
    ],
    r: 1.0,
    bend: 2.8,
    flangeR: 1.55,
    flangeL: 0.9,
    mat: "gunmetal",
    flangeMat: "chrome",
    tone: "hi",
    rings: { pitch: 1.9, twist: 1.25, cross: true },
    anim: { kind: "flow", speed: 2.4, phase: 0.4 }
  });

  return m.finalize({ audit });
}

function buildTrustDistrict(P, { audit = false } = {}) {
  return [buildIdentity(P, audit), buildNotary(P, audit), buildSeal(P, audit)];
}

export { buildIdentity, buildNotary, buildSeal, buildTrustDistrict };

if (resolve(fileURLToPath(import.meta.url)) === resolve(process.argv[1] ?? "")) {
  if (process.argv.includes("--audit")) {
    const built = auditDistrictStandalone([buildIdentity, buildNotary, buildSeal]);
    console.log(
      "trust summary:",
      built.map((b) => `${b.id}=${b.partCount}p`).join(", ")
    );
  }
}
