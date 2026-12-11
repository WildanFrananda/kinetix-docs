import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import {
  A,
  G,
  auditDistrictStandalone,
  createMonumentBuilder,
  k
} from "./city_kit.mjs";

function closedSlotOnFront(m, x0, z0, x1, z1, y, r = 0.5, steps = 4) {
  const ring = k.roundedPlan({ x: x0, y: z0, w: x1 - x0, d: z1 - z0, r }, steps);
  return k.pathOf(ring.map(([ux, uz]) => m.at([ux, y, uz])), true);
}

function closedSlotOnRight(m, y0, z0, y1, z1, x, r = 0.5, steps = 4) {
  const ring = k.roundedPlan({ x: y0, y: z0, w: y1 - y0, d: z1 - z0, r }, steps);
  return k.pathOf(ring.map(([uy, uz]) => m.at([x, uy, uz])), true);
}

function buildCommunication(P, audit = false) {
  const m = createMonumentBuilder("communication", P);

  const basePlan = { x: -29, y: -25, w: 57, d: 43, r: 2.4 };
  const baseWorldPlan = { x: m.plot.x + basePlan.x, y: m.plot.y + basePlan.y, w: basePlan.w, d: basePlan.d, r: basePlan.r };
  const baseTopZ = m.world([0, 0, 3.4])[2];
  const baseCorners = k.corners(baseWorldPlan, 3.6);
  const baseExtra =
    k.lineSvg(k.planOutline(k.insetPlan(baseWorldPlan, 2.0), baseTopZ, P, 5), { tone: "faint" }) +
    k.lineSvg(baseCorners.map(([cx, cy]) => k.ring(cx, cy, 1.1, baseTopZ, P, 12)).join(""), { tone: "lo" }) +
    k.dotsSvg(baseCorners.map(([cx, cy]) => k.iso([cx, cy, baseTopZ], P)), { size: 0.45, tone: "mid" });

  m.slab({
    name: "comm.chassis-deck",
    plan: basePlan,
    z: 0,
    h: 3.4,
    mat: "gunmetal",
    tone: "lo",
    bevel: 0.5,
    extra: baseExtra
  });

  const rulerPlan = { x: -23, y: 12.6, w: 45, d: 3.8, r: 0.7 };
  const rulerWorldX0 = m.plot.x + rulerPlan.x + 2.5;
  const rulerWorldX1 = m.plot.x + rulerPlan.x + rulerPlan.w - 2.5;
  const rulerEdgeY = m.plot.y + rulerPlan.y + 0.3;
  const rulerTopWorldZ = m.world([0, 0, 4.1])[2];
  const rulerTicks = k.topTicks(rulerWorldX0, rulerWorldX1, 2.5, 4, rulerEdgeY, rulerTopWorldZ, [1.5, 2.6], P);
  m.slab({
    name: "comm.jack-scale",
    plan: rulerPlan,
    z: 3.4,
    h: 0.7,
    mat: "steel",
    tone: "mid",
    bevel: 0.15,
    steps: 3,
    extra:
      k.lineSvg(rulerTicks.minor, { tone: "lo" }) +
      k.lineSvg(rulerTicks.major, { tone: "mid" })
  });

  const rearStagePlan = { x: -27.5, y: -23.5, w: 54.0, d: 19.5, r: 1.8 };
  const rearStageWorld = { x: m.plot.x + rearStagePlan.x, y: m.plot.y + rearStagePlan.y, w: rearStagePlan.w, d: rearStagePlan.d, r: rearStagePlan.r };
  const stageTopWorldZ = m.world([0, 0, 17.4])[2];
  const stageTraceExtra =
    k.lineSvg(k.planOutline(k.insetPlan(rearStageWorld, 1.8), stageTopWorldZ, P, 4), { tone: "faint" }) +
    k.dotsSvg(
      [-24, -4, 2, 23].map((lx) => m.at([lx, -6.2, 17.4])),
      { size: 0.45, tone: "mid" }
    );

  m.slab({
    name: "comm.amp-mezzanine",
    plan: rearStagePlan,
    z: 3.4,
    h: 14.0,
    mat: "pcb",
    tone: "mid",
    bevel: 0.45,
    seamZ: 10.4,
    extra: stageTraceExtra
  });

  for (const [idx, sy] of [-20.8, -6.8].entries()) {
    m.disc({
      name: `comm.sma-clock-turret-${idx}`,
      cx: -25.0,
      cy: sy,
      z0: 17.4,
      z1: 21.4,
      r: 1.15,
      mat: "gold",
      tone: "hi",
      bevel: 0.15
    });
  }

  m.disc({
    name: "comm.toroid-seat",
    cx: -14.0,
    cy: -13.8,
    z0: 17.4,
    z1: 19.0,
    r: 10.0,
    mat: "rubber",
    tone: "lo",
    bevel: 0.2
  });

  const toroidX = m.plot.x - 14.0;
  const toroidY = m.plot.y - 13.8;
  const toroidF = G.frameOf([toroidX, toroidY, 0], [0, 0, 1], [1, 0, 0], [0, 1, 0]);
  const tz0 = m.world([0, 0, 19.0])[2];
  const tz1 = m.world([0, 0, 27.6])[2];
  const rIn = 3.8;
  const rOut = 9.6;
  const toroidMeridian = [
    [tz0, rIn],
    [tz0, rOut],
    [tz1, rOut],
    [tz1, rIn],
    [tz0, rIn]
  ];
  const toroidPaths = G.lathe(toroidMeridian, toroidF, P, { steps: 72 });
  const toroidSpokes = G.spokesOf(toroidF, tz1, rIn, rOut, 24, P);
  const toroidOuterRibs = G.ribsOf(toroidF, tz0, tz1, rOut, 24, P, { fade: [0.08, 0.5] });
  const toroidInnerTop = G.circleOf(toroidF, tz1, rIn, P, 48);
  const toroidSpokesAnim = m.anim(k.lineSvg(toroidSpokes, { tone: "lo" }), {
    kind: "pulse",
    speed: 2.4,
    phase: 0.8
  });
  const toroidSvg =
    k.solidSvg(toroidPaths, {
      tone: "hi",
      inner: k.fadedSvg(toroidOuterRibs, { tone: "lo" })
    }) +
    k.lineSvg(toroidInnerTop, { tone: "mid" }) +
    toroidSpokesAnim;

  m.put({
    name: "comm.toroid-coil",
    at: [-14.0, -13.8, 23.3],
    mat: "copper",
    svg: toroidSvg,
    shapes: [A.ring(toroidF, tz0, tz1, rIn, rOut)]
  });

  m.disc({
    name: "comm.toroid-core-post",
    cx: -14.0,
    cy: -13.8,
    z0: 19.0,
    z1: 24.4,
    r: 1.9,
    mat: "steel",
    tone: "mid",
    bevel: 0.15
  });

  for (const [idx, cy] of [-18.4, -9.2].entries()) {
    const capTopZ = m.world([0, 0, 29.8])[2];
    const capWx = m.plot.x - 1.0;
    const capWy = m.plot.y + cy;
    const capCross =
      k.lineOnTop([capWx - 1.9, capWy], [capWx + 1.9, capWy], capTopZ, P) +
      k.lineOnTop([capWx, capWy - 1.9], [capWx, capWy + 1.9], capTopZ, P);
    m.disc({
      name: `comm.filter-cap-${idx}`,
      cx: -1.0,
      cy,
      z0: 17.4,
      z1: 29.8,
      r: 2.3,
      mat: "gunmetal",
      tone: "hi",
      bevel: 0.25,
      extra:
        k.lineSvg(k.ring(capWx, capWy, 1.9, capTopZ, P, 20), { tone: "lo" }) +
        k.lineSvg(capCross, { tone: "lo" })
    });
  }

  m.slab({
    name: "comm.heatsink-base",
    plan: { x: 2.8, y: -22.2, w: 22.4, d: 15.6, r: 1.0 },
    z: 17.4,
    h: 3.0,
    mat: "steel",
    tone: "mid",
    bevel: 0.35
  });

  for (const [idx, mx] of [6.4, 16.4].entries()) {
    m.slab({
      name: `comm.mosfet-pack-${idx}`,
      plan: { x: mx, y: -6.6, w: 4.4, d: 1.4, r: 0.3 },
      z: 17.4,
      h: 3.8,
      mat: "gunmetal",
      tone: "hi",
      bevel: 0.15,
      steps: 2
    });
  }

  for (let i = 0; i < 7; i++) {
    const fx = 3.6 + i * 3.1;
    m.slab({
      name: `comm.heatsink-fin-${i}`,
      plan: { x: fx, y: -21.6, w: 1.5, d: 14.4, r: 0.3 },
      z: 20.4,
      h: 18.6,
      mat: "chrome",
      tone: "hi",
      bevel: 0.18,
      steps: 2
    });
  }

  m.slab({
    name: "comm.bus-bridge",
    plan: { x: -16.0, y: -4.0, w: 31.0, d: 7.2, r: 0.8 },
    z: 3.4,
    h: 8.4,
    mat: "gunmetal",
    tone: "lo",
    bevel: 0.3
  });

  m.slab({
    name: "comm.patch-cheek-left",
    plan: { x: -27.5, y: 2.2, w: 3.8, d: 9.2, r: 0.9 },
    z: 3.4,
    h: 24.4,
    mat: "gunmetal",
    tone: "mid",
    bevel: 0.35,
    extra: k.dotsSvg([m.at([-25.6, 11.4, 7.5]), m.at([-25.6, 11.4, 24.0])], { size: 0.5, tone: "mid" })
  });

  m.slab({
    name: "comm.patch-cheek-right",
    plan: { x: 22.7, y: 2.2, w: 3.8, d: 9.2, r: 0.9 },
    z: 3.4,
    h: 24.4,
    mat: "gunmetal",
    tone: "mid",
    bevel: 0.35,
    extra: k.dotsSvg([m.at([24.6, 11.4, 7.5]), m.at([24.6, 11.4, 24.0])], { size: 0.5, tone: "mid" })
  });

  for (const [tag, hx] of [
    ["left", -26.4],
    ["right", 23.8]
  ]) {
    m.slab({
      name: `comm.rack-handle-${tag}`,
      plan: { x: hx, y: 11.4, w: 1.6, d: 2.4, r: 0.35 },
      z: 10.2,
      h: 10.0,
      mat: "chrome",
      tone: "hi",
      bevel: 0.16,
      steps: 2
    });
  }

  const jackXs = [-19.8, -14.3, -8.8, -3.3, 2.2, 7.7, 13.2, 18.7];
  const faceY = 10.6;
  const flushRings = [];
  const flushPins = [];

  for (const jx of jackXs) {
    const wMid = m.world([jx, faceY, 15.6]);
    flushRings.push(k.sideRing(wMid, 1.25, "y", P));
    flushPins.push(m.at([jx, faceY, 15.6]));
  }

  const upperBarrelSet = new Set([0, 2, 5, 7]);
  const lowerBarrelSet = new Set([0, 1, 4, 5]);
  const upperPatchSet = new Set([1, 4]);
  const lowerPatchSet = new Set([3, 7]);

  for (let idx = 0; idx < jackXs.length; idx++) {
    const jx = jackXs[idx];
    if (!upperBarrelSet.has(idx) && !upperPatchSet.has(idx)) {
      flushRings.push(k.sideRing(m.world([jx, faceY, 21.4]), 1.3, "y", P));
      flushPins.push(m.at([jx, faceY, 21.4]));
    }
    if (!lowerBarrelSet.has(idx) && !lowerPatchSet.has(idx)) {
      flushRings.push(k.sideRing(m.world([jx, faceY, 9.2]), 1.3, "y", P));
      flushPins.push(m.at([jx, faceY, 9.2]));
    }
  }

  const stripRulesUpper = [-19.5, -6.5, 6.5]
    .map((sx) => k.segment(m.world([sx, faceY, 25.3]), m.world([sx + 8.5, faceY, 25.3]), P))
    .join("");
  const stripRulesMid = [-19.5, -6.5, 6.5]
    .map((sx) => k.segment(m.world([sx, faceY, 12.6]), m.world([sx + 7.5, faceY, 12.6]), P))
    .join("");

  const bulkheadExtra =
    k.lineSvg(closedSlotOnFront(m, -21.8, 24.4, 20.8, 26.2, faceY, 0.4), { tone: "lo" }) +
    k.lineSvg(closedSlotOnFront(m, -21.8, 11.8, 20.8, 13.4, faceY, 0.4), { tone: "lo" }) +
    k.lineSvg(stripRulesUpper + stripRulesMid, { tone: "lo", free: true }) +
    k.lineSvg(flushRings.join(""), { tone: "lo" }) +
    k.dotsSvg(flushPins, { size: 0.42, tone: "mid" });

  m.slab({
    name: "comm.patch-bulkhead",
    plan: { x: -23.7, y: 3.2, w: 46.4, d: 7.4, r: 0.7 },
    z: 3.4,
    h: 23.8,
    mat: "steel",
    tone: "hi",
    bevel: 0.35,
    seamZ: 18.4,
    extra: bulkheadExtra
  });

  function addBncBarrel(tag, lx, lz, isLit = false) {
    const frame = m.localFrame([lx, faceY, lz], [0, 1, 0]);
    const tipPin = m.at([lx, faceY + 3.4, lz]);
    const tipRing = G.circleOf(frame, 3.4, 0.72, P, 18);
    m.lathe({
      name: `comm.bnc-${tag}`,
      frame,
      profile: [
        [0, 1.65],
        [1.0, 1.65],
        [1.0, 1.12],
        [3.4, 1.12]
      ],
      mat: "chrome",
      tone: "hi",
      lit: isLit,
      extra:
        k.lineSvg(tipRing, { tone: "lo" }) +
        k.dotsSvg([tipPin], { size: 0.4, tone: isLit ? "hi" : "mid" })
    });
  }

  for (const idx of upperBarrelSet) {
    addBncBarrel(`hi-${idx}`, jackXs[idx], 21.4, false);
  }
  for (const idx of lowerBarrelSet) {
    addBncBarrel(`lo-${idx}`, jackXs[idx], 9.2, false);
  }

  function addPatchBoss(tag, lx, lz, isLit = false) {
    const frame = m.localFrame([lx, faceY, lz], [0, 1, 0]);
    m.lathe({
      name: `comm.coupler-${tag}`,
      frame,
      profile: [
        [0, 1.95],
        [1.6, 1.95]
      ],
      mat: isLit ? "brass" : "chrome",
      tone: "hi",
      lit: isLit,
      anim: isLit ? { kind: "pulse", speed: 2.4, phase: 0 } : undefined
    });
  }

  addPatchBoss("outbox-a", jackXs[1], 21.4, false);
  addPatchBoss("fanout-a", jackXs[3], 9.2, false);
  addPatchBoss("outbox-active", jackXs[4], 21.4, true);
  addPatchBoss("fanout-active", jackXs[7], 9.2, false);

  m.tube({
    name: "comm.patch-cord-a",
    waypoints: [
      [jackXs[1], faceY + 1.6, 21.4],
      [jackXs[1], faceY + 7.2, 21.4],
      [jackXs[3], faceY + 7.8, 9.2],
      [jackXs[3], faceY + 1.6, 9.2]
    ],
    r: 0.88,
    bend: 2.7,
    flangeR: 1.48,
    flangeL: 0.9,
    mat: "gunmetal",
    flangeMat: "chrome",
    rings: { pitch: 1.9, twist: 0.9, cross: true },
    anim: { kind: "flow", speed: 2.6, phase: 0 }
  });

  m.tube({
    name: "comm.patch-cord-b",
    waypoints: [
      [jackXs[4], faceY + 1.6, 21.4],
      [jackXs[4], faceY + 8.0, 21.4],
      [jackXs[7], faceY + 8.4, 9.2],
      [jackXs[7], faceY + 1.6, 9.2]
    ],
    r: 0.88,
    bend: 2.7,
    flangeR: 1.48,
    flangeL: 0.9,
    mat: "copper",
    flangeMat: "chrome",
    rings: { pitch: 1.9, twist: 0.9, cross: true },
    anim: { kind: "flow", speed: 2.6, phase: 1.5 }
  });

  return m.finalize({ audit });
}

function buildWarehouse(P, audit = false) {
  const m = createMonumentBuilder("warehouse", P);

  const deckPlan = { x: -29.0, y: -25.0, w: 58.0, d: 48.0, r: 2.4 };
  const deckWorld = { x: m.plot.x + deckPlan.x, y: m.plot.y + deckPlan.y, w: deckPlan.w, d: deckPlan.d, r: deckPlan.r };
  const deckTopZ = m.world([0, 0, 2.4])[2];
  const deckBolts = k.corners(deckWorld, 3.4);

  m.slab({
    name: "wh.floor-deck",
    plan: deckPlan,
    z: 0,
    h: 2.4,
    mat: "steel",
    tone: "lo",
    bevel: 0.45,
    extra:
      k.lineSvg(k.planOutline(k.insetPlan(deckWorld, 1.8), deckTopZ, P, 5), { tone: "faint" }) +
      k.dotsSvg(deckBolts.map(([bx, by]) => k.iso([bx, by, deckTopZ], P)), { size: 0.45, tone: "mid" })
  });

  const scalePlan = { x: -21.0, y: 18.0, w: 42.0, d: 3.6, r: 0.6 };
  const scaleTicks = k.topTicks(
    m.plot.x + scalePlan.x + 2.0,
    m.plot.x + scalePlan.x + scalePlan.w - 2.0,
    2.5,
    4,
    m.plot.y + scalePlan.y + 0.25,
    m.world([0, 0, 3.0])[2],
    [1.4, 2.5],
    P
  );

  m.slab({
    name: "wh.x-ruler-strip",
    plan: scalePlan,
    z: 2.4,
    h: 0.6,
    mat: "steel",
    tone: "mid",
    bevel: 0.12,
    steps: 3,
    extra:
      k.lineSvg(scaleTicks.minor, { tone: "lo" }) +
      k.lineSvg(scaleTicks.major, { tone: "mid" })
  });

  const siloPlan = { x: -27.0, y: -24.0, w: 54.0, d: 13.5, r: 1.8 };
  const siloRightX = 27.0;
  const siloRightSlots = [14, 19, 24, 29, 34, 39, 44]
    .map((sz) => closedSlotOnRight(m, -21.2, sz, -13.2, sz + 2.2, siloRightX, 0.5))
    .join("");

  m.slab({
    name: "wh.silo-library-wall",
    plan: siloPlan,
    z: 2.4,
    h: 56.6,
    mat: "gunmetal",
    tone: "mid",
    bevel: 0.5,
    seamZ: 31.0,
    extra:
      k.lineSvg(siloRightSlots, { tone: "faint" }) +
      k.dotsSvg([m.at([siloRightX, -17.2, 51.0]), m.at([siloRightX, -17.2, 54.0])], { size: 0.55, tone: "hi" })
  });

  for (const [idx, fanX] of [-13.5, 13.5].entries()) {
    const fanF = G.frameOf([m.plot.x + fanX, m.plot.y - 17.2, 0], [0, 0, 1], [1, 0, 0], [0, 1, 0]);
    const fanTopZ = m.world([0, 0, 61.2])[2];
    const blades = G.spokesOf(fanF, fanTopZ, 1.7, 4.3, 8, P, { sweep: 0.28 });
    const bladesAnim = m.anim(k.lineSvg(blades, { tone: "lo" }), {
      kind: "spin",
      frame: fanF,
      s: fanTopZ,
      speed: idx === 0 ? 4.8 : -4.5,
      phase: idx * 1.1
    });
    const innerRing = G.circleOf(fanF, fanTopZ, 4.3, P, 36);
    m.disc({
      name: `wh.roof-fan-shroud-${idx}`,
      cx: fanX,
      cy: -17.2,
      z0: 59.0,
      z1: 61.2,
      r: 5.1,
      mat: "steel",
      tone: "mid",
      bevel: 0.22,
      extra:
        k.lineSvg(innerRing, { tone: "lo" }) +
        bladesAnim
    });
    m.disc({
      name: `wh.roof-fan-hub-${idx}`,
      cx: fanX,
      cy: -17.2,
      z0: 61.2,
      z1: 62.0,
      r: 1.7,
      mat: "chrome",
      tone: "hi",
      bevel: 0.15
    });
  }

  const shelfZs = [8.2, 23.2, 38.2];
  for (let rIdx = 0; rIdx < shelfZs.length; rIdx++) {
    m.slab({
      name: `wh.shelf-ledge-${rIdx}`,
      plan: { x: -25.8, y: -10.5, w: 51.6, d: 2.0, r: 0.4 },
      z: shelfZs[rIdx],
      h: 1.4,
      mat: "steel",
      tone: "lo",
      bevel: 0.2,
      steps: 3
    });
  }

  m.slab({
    name: "wh.silo-cornice",
    plan: { x: -26.2, y: -10.5, w: 52.4, d: 2.8, r: 0.6 },
    z: 53.6,
    h: 2.6,
    mat: "steel",
    tone: "mid",
    bevel: 0.25,
    steps: 3
  });

  const colXs = [-23.4, -10.8, 1.8, 14.4];
  const binW = 9.0;
  const binH = 10.6;

  for (let row = 0; row < 3; row++) {
    const bz = shelfZs[row] + 1.4;
    for (let col = 0; col < 4; col++) {
      const bx = colXs[col];
      const isLockedTarget = row === 1 && col === 1;
      const bd = isLockedTarget ? 7.9 : 5.4;
      const frontFaceY = -10.5 + bd;
      const handlePocket = closedSlotOnFront(m, bx + 2.0, bz + 3.0, bx + binW - 2.0, bz + 5.4, frontFaceY, 0.5);
      const barcodeRules =
        k.segment(m.world([bx + 1.8, frontFaceY, bz + 8.2]), m.world([bx + 6.8, frontFaceY, bz + 8.2]), P) +
        k.segment(m.world([bx + 1.8, frontFaceY, bz + 7.1]), m.world([bx + 5.4, frontFaceY, bz + 7.1]), P);

      m.slab({
        name: `wh.bin-r${row + 1}-c${col + 1}`,
        plan: { x: bx, y: -10.5, w: binW, d: bd, r: 0.7 },
        z: bz,
        h: binH,
        mat: isLockedTarget ? "brass" : "steel",
        tone: "hi",
        bevel: 0.28,
        steps: 3,
        anim: isLockedTarget
          ? { kind: "slide", delta: [0, 2.5, 0], speed: 1.15, phase: 1.57, mode: "pingpong" }
          : undefined,
        extra:
          k.lineSvg(handlePocket, { tone: "lo" }) +
          k.lineSvg(barcodeRules, { tone: "lo", free: true }) +
          k.dotsSvg([m.at([bx + binW - 1.5, frontFaceY, bz + 8.0])], {
            size: 0.42,
            tone: isLockedTarget ? "hi" : "mid"
          })
      });
    }
  }

  const postSpecs = [
    ["bl", -24.6, 1.5],
    ["br", 24.6, 1.5],
    ["fl", -24.6, 15.5],
    ["fr", 24.6, 15.5]
  ];

  for (const [tag, px, py] of postSpecs) {
    m.slab({
      name: `wh.post-base-${tag}`,
      plan: { x: px - 2.3, y: py - 2.3, w: 4.6, d: 4.6, r: 0.8 },
      z: 2.4,
      h: 2.8,
      mat: "gunmetal",
      tone: "mid",
      bevel: 0.25,
      steps: 3
    });

    const postF = G.frameOf([m.plot.x + px, m.plot.y + py, 0], [0, 0, 1], [1, 0, 0], [0, 1, 0]);
    const postSeams =
      G.arcOf(postF, m.world([0, 0, 19.0])[2], 1.55, P) +
      G.arcOf(postF, m.world([0, 0, 42.0])[2], 1.55, P);

    m.disc({
      name: `wh.post-col-${tag}`,
      cx: px,
      cy: py,
      z0: 5.2,
      z1: 55.2,
      r: 1.55,
      mat: "chrome",
      tone: "hi",
      bevel: 0.18,
      inner: k.lineSvg(postSeams, { tone: "faint" })
    });
  }

  m.slab({
    name: "wh.top-ybeam-left",
    plan: { x: -26.8, y: -0.8, w: 4.4, d: 18.6, r: 0.9 },
    z: 55.2,
    h: 3.2,
    mat: "gunmetal",
    tone: "mid",
    bevel: 0.3,
    steps: 3
  });

  m.slab({
    name: "wh.top-ybeam-right",
    plan: { x: 22.4, y: -0.8, w: 4.4, d: 18.6, r: 0.9 },
    z: 55.2,
    h: 3.2,
    mat: "gunmetal",
    tone: "mid",
    bevel: 0.3,
    steps: 3
  });

  m.slab({
    name: "wh.top-xbridge",
    plan: { x: -22.4, y: 6.2, w: 44.8, d: 4.6, r: 0.8 },
    z: 55.5,
    h: 3.2,
    mat: "steel",
    tone: "hi",
    bevel: 0.3,
    steps: 3
  });

  const motorF = G.frameOf([m.plot.x + 24.6, m.plot.y + 15.5, 0], [0, 0, 1], [1, 0, 0], [0, 1, 0]);
  const motorRibs = G.ribsOf(motorF, m.world([0, 0, 58.4])[2], m.world([0, 0, 64.0])[2], 2.3, 14, P, {
    fade: [0.1, 0.55]
  });
  m.disc({
    name: "wh.gantry-servo-motor",
    cx: 24.6,
    cy: 15.5,
    z0: 58.4,
    z1: 64.0,
    r: 2.3,
    mat: "gunmetal",
    tone: "hi",
    bevel: 0.2,
    inner: k.fadedSvg(motorRibs, { tone: "lo" })
  });

  m.slab({
    name: "wh.y-truck-left",
    plan: { x: -26.5, y: 3.05, w: 3.8, d: 10.9, r: 0.7 },
    z: 27.4,
    h: 5.6,
    mat: "gunmetal",
    tone: "mid",
    bevel: 0.25,
    steps: 3
  });

  m.slab({
    name: "wh.y-truck-right",
    plan: { x: 22.7, y: 3.05, w: 3.8, d: 10.9, r: 0.7 },
    z: 27.4,
    h: 5.6,
    mat: "gunmetal",
    tone: "mid",
    bevel: 0.25,
    steps: 3
  });

  m.slab({
    name: "wh.x-rail-left",
    plan: { x: -22.7, y: 6.7, w: 11.7, d: 3.6, r: 0.6 },
    z: 28.4,
    h: 3.6,
    mat: "chrome",
    tone: "hi",
    bevel: 0.22,
    steps: 3
  });

  m.slab({
    name: "wh.x-rail-right",
    plan: { x: -1.6, y: 6.7, w: 24.3, d: 3.6, r: 0.6 },
    z: 28.4,
    h: 3.6,
    mat: "chrome",
    tone: "hi",
    bevel: 0.22,
    steps: 3
  });

  m.slab({
    name: "wh.rail-cable-junction",
    plan: { x: 22.8, y: 6.4, w: 3.6, d: 4.4, r: 0.5 },
    z: 33.0,
    h: 2.2,
    mat: "gunmetal",
    tone: "mid",
    bevel: 0.2,
    steps: 3
  });

  const pickerSlide = {
    kind: "slide",
    delta: [10, 0, 0],
    speed: 1.15,
    phase: 0,
    mode: "pingpong"
  };

  const carriageFrontY = 13.0;
  const carriageWindow = closedSlotOnFront(m, -9.4, 28.2, -3.2, 32.2, carriageFrontY, 0.5);
  const carriageRules =
    k.segment(m.world([-8.6, carriageFrontY, 30.8]), m.world([-4.0, carriageFrontY, 30.8]), P) +
    k.segment(m.world([-8.6, carriageFrontY, 29.5]), m.world([-5.2, carriageFrontY, 29.5]), P);

  m.slab({
    name: "wh.picker-carriage",
    plan: { x: -11.0, y: 4.0, w: 9.4, d: 9.0, r: 1.2 },
    z: 26.0,
    h: 8.6,
    mat: "steel",
    tone: "hi",
    lit: true,
    bevel: 0.4,
    steps: 4,
    anim: pickerSlide,
    extra:
      k.lineSvg(carriageWindow, { tone: "lo" }) +
      k.lineSvg(carriageRules, { tone: "lo", free: true })
  });

  m.disc({
    name: "wh.picker-lidar-turret",
    cx: -6.3,
    cy: 8.5,
    z0: 34.6,
    z1: 37.2,
    r: 2.1,
    mat: "chrome",
    tone: "hi",
    lit: true,
    bevel: 0.2,
    anim: pickerSlide
  });

  m.slab({
    name: "wh.picker-wrist-yoke",
    plan: { x: -12.3, y: 0.6, w: 12.0, d: 3.4, r: 0.6 },
    z: 28.0,
    h: 4.6,
    mat: "gunmetal",
    tone: "hi",
    lit: true,
    bevel: 0.25,
    steps: 3,
    anim: pickerSlide
  });

  m.slab({
    name: "wh.gripper-jaw-left",
    plan: { x: -12.3, y: -4.2, w: 1.5, d: 4.8, r: 0.35 },
    z: 28.5,
    h: 3.6,
    mat: "chrome",
    tone: "hi",
    lit: true,
    bevel: 0.18,
    steps: 2,
    anim: pickerSlide
  });

  m.slab({
    name: "wh.gripper-jaw-right",
    plan: { x: -1.8, y: -4.2, w: 1.5, d: 4.8, r: 0.35 },
    z: 28.5,
    h: 3.6,
    mat: "chrome",
    tone: "hi",
    lit: true,
    bevel: 0.18,
    steps: 2,
    anim: pickerSlide
  });

  m.tube({
    name: "wh.gantry-umbilical",
    waypoints: [
      [14.5, 8.6, 55.5],
      [14.5, 8.6, 44.8],
      [24.6, 8.6, 44.8],
      [24.6, 8.6, 35.2]
    ],
    r: 0.85,
    bend: 4.0,
    flangeR: 1.35,
    flangeL: 0.9,
    mat: "gunmetal",
    flangeMat: "chrome",
    rings: { pitch: 1.8 },
    anim: { kind: "flow", speed: 2.2, phase: 0.4 }
  });

  return m.finalize({ audit });
}

function buildNotification(P, audit = false) {
  const m = createMonumentBuilder("notification", P);

  m.slab({
    name: "notif.rack-plinth",
    plan: { x: -28.5, y: -20.5, w: 58.5, d: 36.5, r: 2.2 },
    z: 0,
    h: 3.0,
    mat: "steel",
    tone: "lo",
    bevel: 0.45
  });

  m.slab({
    name: "notif.tx-chassis",
    plan: { x: -27.0, y: -15.0, w: 39.5, d: 26.5, r: 1.6 },
    z: 3.0,
    h: 46.5,
    mat: "gunmetal",
    tone: "mid",
    bevel: 0.45,
    seamZ: 22.0
  });

  for (let i = 0; i < 6; i++) {
    const fx = -24.5 + i * 5.8;
    m.slab({
      name: `notif.rear-heatsink-${i}`,
      plan: { x: fx, y: -21.2, w: 2.3, d: 6.2, r: 0.4 },
      z: 5.0,
      h: 42.0,
      mat: "steel",
      tone: "mid",
      bevel: 0.2,
      steps: 2
    });
  }

  m.slab({
    name: "notif.hv-deck-cover",
    plan: { x: -24.5, y: -12.0, w: 15.5, d: 19.0, r: 1.2 },
    z: 49.5,
    h: 3.0,
    mat: "steel",
    tone: "mid",
    bevel: 0.3,
    steps: 4
  });

  const blowerF = G.frameOf([m.plot.x - 2.0, m.plot.y - 3.5, 0], [0, 0, 1], [1, 0, 0], [0, 1, 0]);
  const blowerTopZ = m.world([0, 0, 52.6])[2];
  const blowerVanes = G.spokesOf(blowerF, blowerTopZ, 1.7, 4.1, 10, P, { sweep: 0.32 });
  const blowerVanesAnim = m.anim(k.lineSvg(blowerVanes, { tone: "lo" }), {
    kind: "spin",
    frame: blowerF,
    s: blowerTopZ,
    speed: 5.2,
    phase: 0.5
  });
  const blowerRing = G.circleOf(blowerF, blowerTopZ, 4.1, P, 36);

  m.disc({
    name: "notif.tx-blower-shroud",
    cx: -2.0,
    cy: -3.5,
    z0: 49.5,
    z1: 52.6,
    r: 4.8,
    mat: "gunmetal",
    tone: "mid",
    bevel: 0.22,
    extra:
      k.lineSvg(blowerRing, { tone: "lo" }) +
      blowerVanesAnim
  });

  m.disc({
    name: "notif.tx-blower-hub",
    cx: -2.0,
    cy: -3.5,
    z0: 52.6,
    z1: 53.5,
    r: 1.7,
    mat: "chrome",
    tone: "hi",
    bevel: 0.15
  });

  m.slab({
    name: "notif.tx-port-block-a",
    plan: { x: 6.4, y: -1.4, w: 4.4, d: 4.4, r: 0.6 },
    z: 49.5,
    h: 2.0,
    mat: "steel",
    tone: "hi",
    bevel: 0.18,
    steps: 3
  });

  m.slab({
    name: "notif.tx-port-block-b",
    plan: { x: 6.4, y: 5.6, w: 4.4, d: 4.4, r: 0.6 },
    z: 49.5,
    h: 2.0,
    mat: "steel",
    tone: "hi",
    bevel: 0.18,
    steps: 3
  });

  const faceY = 14.2;
  const meterDepth = 2.0;
  const meterBackY = faceY - meterDepth;
  const meterSpecs = [
    ["vu1", -23.5, -13.5, -0.18, false, 2.6, 0.0],
    ["vu2", -11.5, -1.5, 0.14, true, 3.3, 1.4],
    ["vu3", 0.5, 10.5, 0.22, false, 2.9, 2.7]
  ];

  const vuWindowsSvg = meterSpecs
    .map(([tag, x0, x1, angle, hot, oscSpeed, oscPhase]) => {
      const cx = (x0 + x1) / 2;
      const pivotZ = 36.2;
      const needleLen = 6.6;
      const tipX = cx + Math.sin(angle) * needleLen;
      const tipZ = pivotZ + Math.cos(angle) * needleLen;
      const scaleBand = closedSlotOnFront(m, x0 + 1.4, 41.8, x1 - 1.4, 43.2, meterBackY, 0.4);
      const needlePath = k.segment(m.world([cx, meterBackY, pivotZ]), m.world([tipX, meterBackY, tipZ]), P);
      const needleAnim = m.anim(
        k.lineSvg(needlePath, { tone: hot ? "lit" : "hi", free: "end" }),
        {
          kind: "osc",
          origin: [cx, meterBackY, pivotZ],
          axis: [0, 1, 0],
          up: [0, 0, 1],
          amp: 0.42,
          speed: oscSpeed,
          phase: oscPhase
        }
      );
      const insideSvg =
        k.lineSvg(scaleBand, { tone: "lo" }) +
        k.dotsSvg([m.at([cx, meterBackY, pivotZ])], { size: 0.65, tone: "mid" }) +
        needleAnim;
      return m.recess({
        clipId: `notif-${tag}`,
        x0,
        x1,
        z0: 34.8,
        z1: 45.4,
        r: 1.4,
        depth: meterDepth,
        faceY,
        insideSvg
      });
    })
    .join("");

  const earBolts = [];
  for (const ez of [7.5, 19.5, 33.5, 45.5]) {
    earBolts.push(m.at([-26.8, faceY, ez]), m.at([12.3, faceY, ez]));
  }

  m.slab({
    name: "notif.front-faceplate",
    plan: { x: -28.2, y: 11.5, w: 42.0, d: 2.7, r: 0.8 },
    z: 3.0,
    h: 47.2,
    mat: "steel",
    tone: "hi",
    bevel: 0.35,
    seamZ: 18.0,
    extra: vuWindowsSvg + k.dotsSvg(earBolts, { size: 0.48, tone: "mid" })
  });

  for (const [tag, hx] of [
    ["left", -26.4],
    ["right", 11.0]
  ]) {
    m.slab({
      name: `notif.rack-handle-${tag}`,
      plan: { x: hx, y: faceY, w: 1.6, d: 2.6, r: 0.4 },
      z: 9.0,
      h: 9.5,
      mat: "chrome",
      tone: "hi",
      bevel: 0.18,
      steps: 2
    });
  }

  const knobAngles = [Math.PI * 0.28, Math.PI * 0.55, Math.PI * 0.78];
  for (let i = 0; i < 3; i++) {
    const kx = -18.5 + i * 12.0;
    const kz = 24.8;
    const kFrame = m.localFrame([kx, faceY, kz], [0, 1, 0], [0, 0, 1]);
    m.lathe({
      name: `notif.knob-skirt-${i}`,
      frame: kFrame,
      profile: [
        [0, 3.6],
        [0.9, 3.6]
      ],
      mat: "gunmetal",
      tone: "mid"
    });

    const knurlRibs = G.ribsOf(kFrame, 0.9, 3.5, 2.6, 18, P, { fade: [0.1, 0.55] });
    const ptrAngle = knobAngles[i];
    const ptrTip = G.pointOf(kFrame, 3.5, 2.55, ptrAngle);
    const ptrCenter = G.pointOf(kFrame, 3.5, 0, 0);
    const ptrLine = k.segment(ptrCenter, ptrTip, P);

    m.lathe({
      name: `notif.gain-knob-${i}`,
      frame: kFrame,
      profile: [
        [0.9, 2.6],
        [3.5, 2.6]
      ],
      mat: "chrome",
      tone: "hi",
      inner: k.fadedSvg(knurlRibs, { tone: "lo" }),
      extra:
        k.dotsSvg([k.iso(ptrCenter, P)], { size: 0.45, tone: "mid" }) +
        k.lineSvg(ptrLine, { tone: "hi" })
    });
  }

  m.slab({
    name: "notif.breaker-subpanel",
    plan: { x: -22.5, y: faceY, w: 31.0, d: 1.1, r: 0.5 },
    z: 6.8,
    h: 8.6,
    mat: "gunmetal",
    tone: "mid",
    bevel: 0.2,
    steps: 3,
    extra: k.dotsSvg(
      [-19.0, -11.5, -4.0, 3.5].map((bx) => m.at([bx + 1.3, faceY + 1.1, 13.6])),
      { size: 0.48, tone: "hi" }
    )
  });

  for (let i = 0; i < 4; i++) {
    const bx = -19.0 + i * 7.5;
    m.slab({
      name: `notif.breaker-toggle-${i}`,
      plan: { x: bx, y: faceY + 1.1, w: 2.6, d: 1.5, r: 0.35 },
      z: 8.2,
      h: 3.6,
      mat: "chrome",
      tone: "hi",
      bevel: 0.15,
      steps: 2
    });
  }

  m.slab({
    name: "notif.combiner-manifold",
    plan: { x: 16.0, y: -17.5, w: 14.0, d: 30.0, r: 1.6 },
    z: 3.0,
    h: 24.0,
    mat: "gunmetal",
    tone: "hi",
    bevel: 0.4,
    seamZ: 15.0
  });

  m.slab({
    name: "notif.combiner-port-a",
    plan: { x: 25.2, y: -16.8, w: 4.2, d: 4.2, r: 0.6 },
    z: 27.0,
    h: 2.0,
    mat: "steel",
    tone: "hi",
    bevel: 0.18,
    steps: 3
  });

  m.slab({
    name: "notif.combiner-port-b",
    plan: { x: 25.2, y: -11.4, w: 4.2, d: 4.2, r: 0.6 },
    z: 27.0,
    h: 2.0,
    mat: "steel",
    tone: "hi",
    bevel: 0.18,
    steps: 3
  });

  m.disc({
    name: "notif.cavity-filter-a",
    cx: 19.2,
    cy: -9.2,
    z0: 27.0,
    z1: 40.5,
    r: 2.1,
    mat: "chrome",
    tone: "hi",
    bevel: 0.2
  });

  m.disc({
    name: "notif.cavity-filter-b",
    cx: 19.2,
    cy: -1.2,
    z0: 27.0,
    z1: 43.0,
    r: 2.1,
    mat: "chrome",
    tone: "hi",
    bevel: 0.2
  });

  const activeCavityF = G.frameOf([m.plot.x + 19.8, m.plot.y + 7.2, 0], [0, 0, 1], [1, 0, 0], [0, 1, 0]);
  const activeSeams =
    G.arcOf(activeCavityF, m.world([0, 0, 34.0])[2], 2.6, P) +
    G.arcOf(activeCavityF, m.world([0, 0, 41.0])[2], 2.6, P);

  m.disc({
    name: "notif.combiner-active-turret",
    cx: 19.8,
    cy: 7.2,
    z0: 27.0,
    z1: 47.5,
    r: 2.6,
    mat: "brass",
    tone: "hi",
    lit: true,
    bevel: 0.25,
    inner: k.lineSvg(activeSeams, { tone: "faint" }),
    anim: { kind: "pulse", speed: 2.5, phase: 0.3 }
  });

  m.disc({
    name: "notif.combiner-output-spire",
    cx: 19.8,
    cy: 7.2,
    z0: 47.5,
    z1: 54.0,
    r: 0.95,
    mat: "chrome",
    tone: "hi",
    lit: true,
    bevel: 0.15
  });

  m.tube({
    name: "notif.coax-jumper-rear",
    waypoints: [
      [8.6, 0.8, 51.5],
      [8.6, 0.8, 59.8],
      [27.3, -14.7, 59.8],
      [27.3, -14.7, 29.0]
    ],
    r: 0.86,
    bend: 4.4,
    flangeR: 1.4,
    flangeL: 0.9,
    mat: "gunmetal",
    flangeMat: "chrome",
    rings: { pitch: 1.9, twist: 0.9, cross: true },
    anim: { kind: "flow", speed: 2.2, phase: 0 }
  });

  m.tube({
    name: "notif.coax-jumper-front",
    waypoints: [
      [8.6, 7.8, 51.5],
      [8.6, 7.8, 62.2],
      [27.3, -9.3, 62.2],
      [27.3, -9.3, 29.0]
    ],
    r: 0.86,
    bend: 4.4,
    flangeR: 1.4,
    flangeL: 0.9,
    mat: "copper",
    flangeMat: "chrome",
    rings: { pitch: 1.9, twist: 0.9, cross: true },
    anim: { kind: "flow", speed: 2.5, phase: 1.1 }
  });

  return m.finalize({ audit });
}

function buildMatching(P, audit = false) {
  const m = createMonumentBuilder("matching", P);

  const plinthPlan = { x: -26.5, y: -20.5, w: 51.5, d: 39.0, r: 2.4 };
  const plinthWorld = { x: m.plot.x + plinthPlan.x, y: m.plot.y + plinthPlan.y, w: plinthPlan.w, d: plinthPlan.d, r: plinthPlan.r };
  const plinthTopZ = m.world([0, 0, 3.2])[2];

  m.slab({
    name: "match.base-plinth",
    plan: plinthPlan,
    z: 0,
    h: 3.2,
    mat: "steel",
    tone: "lo",
    bevel: 0.45,
    extra: k.lineSvg(k.planOutline(k.insetPlan(plinthWorld, 1.8), plinthTopZ, P, 5), { tone: "faint" })
  });

  const cabFrontY = 16.5;
  const cabPlan = { x: -24.5, y: -18.5, w: 47.0, d: 35.0, r: 1.8 };
  const cabRackBolts = [];
  for (const bz of [7.0, 14.0, 20.0, 26.5]) {
    cabRackBolts.push(m.at([-22.8, cabFrontY, bz]), m.at([20.8, cabFrontY, bz]));
  }

  m.slab({
    name: "match.rf-cabinet",
    plan: cabPlan,
    z: 3.2,
    h: 26.8,
    mat: "gunmetal",
    tone: "mid",
    bevel: 0.45,
    seamZ: 16.5,
    extra: k.dotsSvg(cabRackBolts, { size: 0.45, tone: "mid" })
  });

  for (const [tag, hx] of [
    ["left", -23.4],
    ["right", 19.8]
  ]) {
    m.slab({
      name: `match.cab-handle-${tag}`,
      plan: { x: hx, y: cabFrontY, w: 1.5, d: 2.3, r: 0.35 },
      z: 10.5,
      h: 11.5,
      mat: "chrome",
      tone: "hi",
      bevel: 0.16,
      steps: 2
    });
  }

  for (let i = 0; i < 5; i++) {
    const fy = -15.0 + i * 5.6;
    m.slab({
      name: `match.side-rf-fin-${i}`,
      plan: { x: 22.5, y: fy, w: 2.5, d: 3.0, r: 0.4 },
      z: 5.2,
      h: 22.4,
      mat: "steel",
      tone: "mid",
      bevel: 0.2,
      steps: 2
    });
  }

  const scopeCx = -10.5;
  const scopeCz = 16.8;
  const scopeFrame = m.localFrame([scopeCx, cabFrontY, scopeCz], [0, 1, 0], [0, 0, 1]);
  const scopeGlassS = 1.9;
  const scopeR = 6.2;
  const scopeInnerR = 5.1;
  const scopeRings =
    G.circleOf(scopeFrame, scopeGlassS, scopeInnerR, P, 48) +
    G.circleOf(scopeFrame, scopeGlassS, 3.3, P, 36) +
    G.circleOf(scopeFrame, scopeGlassS, 1.6, P, 24);
  const scopeCrosshairs = G.spokesOf(scopeFrame, scopeGlassS, 0.7, scopeInnerR, 4, P);
  const sweepOrigin = G.pointOf(scopeFrame, scopeGlassS, 0, 0);
  const sweepTip = G.pointOf(scopeFrame, scopeGlassS, 4.6, 0.85);
  const blipA = G.pointOf(scopeFrame, scopeGlassS, 3.2, 0.82);
  const blipB = G.pointOf(scopeFrame, scopeGlassS, 2.5, -1.9);

  const sweepVectorAnim = m.anim(
    k.lineSvg(k.segment(sweepOrigin, sweepTip, P), { tone: "lit", free: "end" }),
    {
      kind: "spin",
      frame: scopeFrame,
      s: scopeGlassS,
      speed: 2.2,
      phase: 0
    }
  );

  m.lathe({
    name: "match.haversine-radar-bezel",
    frame: scopeFrame,
    profile: [
      [0, scopeR],
      [1.9, scopeR]
    ],
    mat: "chrome",
    tone: "hi",
    extra:
      k.lineSvg(scopeRings, { tone: "lo" }) +
      k.lineSvg(scopeCrosshairs, { tone: "faint" }) +
      k.dotsSvg([k.iso(sweepOrigin, P)], { size: 0.55, tone: "mid" }) +
      sweepVectorAnim +
      k.dotsSvg([k.iso(blipA, P), k.iso(blipB, P)], { size: 0.55, tone: "hi" })
  });

  const otpFaceY = cabFrontY + 1.2;
  const otpLedBanksSvg = [0, 1, 2, 3]
    .map((r) => {
      const rowPts = [0, 1, 2, 3].map((c) => m.at([3.8 + c * 3.0, otpFaceY, 15.2 + r * 2.5]));
      return m.anim(k.dotsSvg(rowPts, { size: 0.52, tone: "hi" }), {
        kind: r % 2 === 0 ? "blink" : "pulse",
        speed: 2.3 + r * 0.45,
        phase: r * 1.15
      });
    })
    .join("");
  const otpFrameBox = closedSlotOnFront(m, 2.4, 13.8, 14.4, 24.2, otpFaceY, 0.6);

  m.slab({
    name: "match.otp-supervisor-panel",
    plan: { x: 1.0, y: cabFrontY, w: 16.4, d: 1.2, r: 0.6 },
    z: 12.2,
    h: 13.8,
    mat: "steel",
    tone: "hi",
    bevel: 0.22,
    steps: 3,
    extra:
      k.lineSvg(otpFrameBox, { tone: "lo" }) +
      otpLedBanksSvg
  });

  for (const [idx, kx] of [5.2, 13.0].entries()) {
    const vf = m.localFrame([kx, cabFrontY, 8.2], [0, 1, 0], [0, 0, 1]);
    const vRibs = G.ribsOf(vf, 0, 2.3, 2.0, 14, P, { fade: [0.1, 0.55] });
    m.lathe({
      name: `match.rf-vernier-knob-${idx}`,
      frame: vf,
      profile: [
        [0, 2.0],
        [2.3, 2.0]
      ],
      mat: "chrome",
      tone: "hi",
      inner: k.fadedSvg(vRibs, { tone: "lo" })
    });
  }

  m.disc({
    name: "match.gnss-timing-pedestal",
    cx: -17.0,
    cy: 9.5,
    z0: 30.0,
    z1: 33.4,
    r: 2.1,
    mat: "steel",
    tone: "mid",
    bevel: 0.15
  });

  m.disc({
    name: "match.gnss-timing-radome",
    cx: -17.0,
    cy: 9.5,
    z0: 33.4,
    z1: 36.2,
    r: 3.6,
    mat: "chrome",
    tone: "hi",
    bevel: 0.55
  });

  const whipSpecs = [
    ["left", -18.5, -12.5, 86.0],
    ["right", 16.5, -12.5, 82.0]
  ];

  for (const [tag, wx, wy, topZ] of whipSpecs) {
    m.disc({
      name: `match.whip-base-${tag}`,
      cx: wx,
      cy: wy,
      z0: 30.0,
      z1: 34.2,
      r: 2.7,
      mat: "steel",
      tone: "mid",
      bevel: 0.2
    });
    const coilF = G.frameOf([m.plot.x + wx, m.plot.y + wy, 0], [0, 0, 1], [1, 0, 0], [0, 1, 0]);
    const coilArcs = [36.0, 37.8, 39.6]
      .map((cz) => G.arcOf(coilF, m.world([0, 0, cz])[2], 1.45, P))
      .join("");
    m.disc({
      name: `match.whip-coil-${tag}`,
      cx: wx,
      cy: wy,
      z0: 34.2,
      z1: 41.2,
      r: 1.45,
      mat: "gunmetal",
      tone: "hi",
      bevel: 0.15,
      inner: k.lineSvg(coilArcs, { tone: "lo" })
    });
    m.disc({
      name: `match.whip-mast-${tag}`,
      cx: wx,
      cy: wy,
      z0: 41.2,
      z1: topZ,
      r: 0.58,
      mat: "chrome",
      tone: "hi",
      bevel: 0.08
    });
    m.disc({
      name: `match.whip-tip-${tag}`,
      cx: wx,
      cy: wy,
      z0: topZ,
      z1: topZ + 1.8,
      r: 0.92,
      mat: "chrome",
      tone: "hi",
      bevel: 0.15
    });
  }

  const mastX = -1.5;
  const mastY = -2.5;
  const mastF = G.frameOf([m.plot.x + mastX, m.plot.y + mastY, 0], [0, 0, 1], [1, 0, 0], [0, 1, 0]);
  const flangeBolts = G.dotsOf(mastF, m.world([0, 0, 33.8])[2], 7.1, 10, P, { all: true });

  m.disc({
    name: "match.mast-turret-flange",
    cx: mastX,
    cy: mastY,
    z0: 30.0,
    z1: 33.8,
    r: 8.5,
    mat: "steel",
    tone: "mid",
    bevel: 0.28,
    extra: k.dotsSvg(flangeBolts, { size: 0.45, tone: "mid" })
  });

  const azRibs = G.ribsOf(mastF, m.world([0, 0, 33.8])[2], m.world([0, 0, 43.5])[2], 5.8, 18, P, {
    fade: [0.1, 0.55]
  });

  m.disc({
    name: "match.mast-azimuth-drive",
    cx: mastX,
    cy: mastY,
    z0: 33.8,
    z1: 43.5,
    r: 5.8,
    mat: "gunmetal",
    tone: "hi",
    bevel: 0.25,
    inner: k.fadedSvg(azRibs, { tone: "lo" })
  });

  m.slab({
    name: "match.roof-diplexer-box",
    plan: { x: 8.2, y: 4.5, w: 6.4, d: 6.4, r: 0.8 },
    z: 30.0,
    h: 5.4,
    mat: "steel",
    tone: "hi",
    bevel: 0.25,
    steps: 3
  });

  m.slab({
    name: "match.roof-tx-bulkhead",
    plan: { x: 15.6, y: -6.2, w: 4.6, d: 4.6, r: 0.6 },
    z: 30.0,
    h: 2.2,
    mat: "gunmetal",
    tone: "mid",
    bevel: 0.2,
    steps: 3
  });

  m.tube({
    name: "match.heliax-feedline",
    waypoints: [
      [17.9, -3.9, 32.2],
      [17.9, -3.9, 44.0],
      [11.4, 7.7, 44.0],
      [11.4, 7.7, 35.4]
    ],
    r: 0.88,
    bend: 4.2,
    flangeR: 1.45,
    flangeL: 0.9,
    mat: "gunmetal",
    flangeMat: "chrome",
    rings: { pitch: 1.8 },
    anim: { kind: "flow", speed: 2.0, phase: 0.2 }
  });

  m.disc({
    name: "match.mast-collar-ring",
    cx: mastX,
    cy: mastY,
    z0: 43.5,
    z1: 45.8,
    r: 4.6,
    mat: "chrome",
    tone: "hi",
    bevel: 0.18
  });

  m.disc({
    name: "match.mast-upper-column",
    cx: mastX,
    cy: mastY,
    z0: 45.8,
    z1: 56.8,
    r: 3.8,
    mat: "steel",
    tone: "hi",
    bevel: 0.2
  });

  const ballLocal = [mastX, mastY, 61.75];
  const ballWorld = m.world(ballLocal);
  const ballR = 5.2;
  m.put({
    name: "match.elevation-gimbal-ball",
    at: ballLocal,
    mat: "gunmetal",
    svg: k.solidSvg(G.sphereOf(ballWorld, ballR, P, { steps: 48 }), { tone: "mid" }),
    shapes: [A.ball(ballWorld, ballR)]
  });

  const dishFrame = m.localFrame(ballLocal, [0.25, 0.72, 0.65], [0, 0, 1]);

  m.lathe({
    name: "match.dish-lna-pod",
    frame: dishFrame,
    profile: [
      [4.95, 3.6],
      [6.1, 3.6]
    ],
    mat: "chrome",
    tone: "hi"
  });

  m.lathe({
    name: "match.dish-rear-yoke",
    frame: dishFrame,
    profile: [
      [6.1, 5.4],
      [7.6, 5.4]
    ],
    mat: "gunmetal",
    tone: "mid"
  });

  const s0 = 7.6;
  const s1 = 15.2;
  const r0 = 5.4;
  const rMax = 18.6;
  const cCoeff = (rMax * rMax - r0 * r0) / (s1 - s0);
  const rOut = (s) => Math.sqrt(Math.max(0.25, r0 * r0 + cCoeff * (s - s0)));
  const dishSlope = (s) => {
    const clamped = Math.max(s0, Math.min(s1, s));
    return cCoeff / (2 * rOut(clamped));
  };
  const wallT = 1.15;
  const sFloor = 8.4;
  const samples = 22;

  const outerCurve = [];
  for (let i = 0; i <= samples; i++) {
    const s = s0 + ((s1 - s0) * i) / samples;
    const isSmooth = i > 0 && i < samples ? 1 : 0;
    outerCurve.push(isSmooth ? [s, rOut(s), 1] : [s, rOut(s)]);
  }

  const innerCurve = [];
  for (let i = 0; i <= samples; i++) {
    const s = s1 - ((s1 - sFloor) * i) / samples;
    const isSmooth = i > 0 && i < samples ? 1 : 0;
    const rVal = rOut(s) - wallT;
    innerCurve.push(isSmooth ? [s, rVal, 1] : [s, rVal]);
  }

  const dishMeridian = [
    [s0, 0],
    ...outerCurve,
    ...innerCurve,
    [sFloor, 0]
  ];

  const innerRibRings =
    G.circleOf(dishFrame, 10.6, rOut(10.6) - wallT, P, 64) +
    G.circleOf(dishFrame, 13.1, rOut(13.1) - wallT, P, 72);

  const radialPanelRibs = [0, Math.PI / 2, Math.PI, (3 * Math.PI) / 2]
    .map((ang) => {
      const pts = [];
      for (let j = 0; j <= 14; j++) {
        const s = sFloor + ((s1 - sFloor) * j) / 14;
        pts.push(k.iso(G.pointOf(dishFrame, s, rOut(s) - wallT, ang), P));
      }
      return k.pathOf(pts);
    })
    .join("");

  m.lathe({
    name: "match.parabolic-dish-bowl",
    frame: dishFrame,
    profile: dishMeridian,
    closed: false,
    smooth: { slope: dishSlope, rows: 7 },
    mat: "steel",
    tone: "hi",
    inner: k.lineSvg(innerRibRings + radialPanelRibs, { tone: "faint" })
  });

  m.lathe({
    name: "match.feedhorn-base-collar",
    frame: dishFrame,
    profile: [
      [sFloor, 3.1],
      [9.6, 3.1],
      [9.6, 1.9],
      [10.4, 1.9]
    ],
    mat: "gunmetal",
    tone: "mid"
  });

  m.lathe({
    name: "match.feedhorn-waveguide-stalk",
    frame: dishFrame,
    profile: [
      [10.4, 1.15],
      [17.8, 1.15]
    ],
    mat: "chrome",
    tone: "hi"
  });

  const lnbTipRing = G.circleOf(dishFrame, 21.4, 1.4, P, 24);
  const lnbBolts = G.dotsOf(dishFrame, 20.4, 2.25, 6, P, { all: true });

  m.lathe({
    name: "match.feedhorn-lnb-head",
    frame: dishFrame,
    profile: [
      [17.8, 1.15],
      [18.7, 2.85],
      [20.4, 2.85],
      [20.4, 1.85],
      [21.4, 1.85]
    ],
    mat: "brass",
    tone: "hi",
    lit: true,
    anim: { kind: "pulse", speed: 2.8, phase: 0.4 },
    extra:
      k.lineSvg(lnbTipRing, { tone: "lo" }) +
      k.dotsSvg(lnbBolts, { size: 0.4, tone: "mid" })
  });

  return m.finalize({ audit });
}

function buildFulfilmentDistrict(P, { audit = false } = {}) {
  return [
    buildCommunication(P, audit),
    buildWarehouse(P, audit),
    buildNotification(P, audit),
    buildMatching(P, audit)
  ];
}

const isMain = Boolean(process.argv[1]) && fileURLToPath(import.meta.url) === resolve(process.argv[1]);
if (isMain) {
  const outIdx = process.argv.indexOf("--html");
  const outDir = outIdx >= 0 ? process.argv[outIdx + 1] : undefined;
  if (process.argv.includes("--audit")) {
    const built = auditDistrictStandalone(
      [buildCommunication, buildWarehouse, buildNotification, buildMatching],
      outDir
    );
    console.log(
      "fulfilment summary:",
      built.map((b) => `${b.id}=${b.partCount}p`).join(", ")
    );
  }
}

export {
  buildCommunication,
  buildWarehouse,
  buildNotification,
  buildMatching,
  buildFulfilmentDistrict
};
