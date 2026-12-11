import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { G, auditDistrictStandalone, createMonumentBuilder, k } from "./city_kit.mjs";

function closedRectOnFront(x0, z0, x1, z1) {
  return `M${x0.toFixed(1)} ${(-z0).toFixed(1)}L${x1.toFixed(1)} ${(-z0).toFixed(1)}L${x1.toFixed(1)} ${(-z1).toFixed(1)}L${x0.toFixed(1)} ${(-z1).toFixed(1)}Z`;
}

function rj45JackPath(cx, zBottom, w = 2.3, h = 2.6) {
  const hw = w / 2;
  const tw = w * 0.24;
  const th = h * 0.24;
  const zTop = zBottom + h;
  const zShoulder = zTop - th;
  const pts = [
    [cx - hw, -zBottom],
    [cx + hw, -zBottom],
    [cx + hw, -zShoulder],
    [cx + tw, -zShoulder],
    [cx + tw, -zTop],
    [cx - tw, -zTop],
    [cx - tw, -zShoulder],
    [cx - hw, -zShoulder]
  ];
  return pts.map(([px, py], idx) => `${idx ? "L" : "M"}${px.toFixed(2)} ${py.toFixed(2)}`).join("") + "Z";
}

function buildApiGateway(P, audit = false) {
  const m = createMonumentBuilder("api-gateway", P);
  const { plot } = m;

  const footSpecs = [
    ["gw.foot.l", -29.5],
    ["gw.foot.r", 18.5]
  ];
  for (const [name, fx] of footSpecs) {
    const fPlan = { x: fx, y: -15, w: 11, d: 25, r: 1.4 };
    const wPlan = { x: plot.x + fx, y: plot.y - 15, w: 11, d: 25, r: 1.4 };
    const bolts = k.corners(wPlan, 2.4);
    const rings = bolts.map(([bx, by]) => k.ring(bx, by, 1.1, m.world([0, 0, 2.6])[2], P, 12)).join("");
    const dots = k.dotsSvg(
      bolts.map(([bx, by]) => k.iso([bx, by, m.world([0, 0, 2.6])[2]], P)),
      { size: 0.42, tone: "mid" }
    );
    m.slab({
      name,
      plan: fPlan,
      z: 0,
      h: 2.6,
      mat: "gunmetal",
      tone: "mid",
      steps: 4,
      ground: true,
      inner: k.lineSvg(rings, { tone: "lo" }),
      extra: dots
    });
  }

  const gussets = [
    ["gw.gusset.rl", -26.5, -13.0, 7.0, 7.4],
    ["gw.gusset.fl", -26.5, 1.0, 6.5, 5.4],
    ["gw.gusset.rr", 21.5, -13.0, 7.0, 7.4],
    ["gw.gusset.fr", 21.5, 1.0, 6.5, 5.4]
  ];
  for (const [name, gx, gy, gd, gh] of gussets) {
    m.slab({
      name,
      plan: { x: gx, y: gy, w: 5.0, d: gd, r: 0.7 },
      z: 2.6,
      h: gh,
      mat: "steel",
      tone: "mid",
      steps: 3
    });
  }

  const postSpecs = [
    ["gw.post.l", -27.0],
    ["gw.post.r", 21.0]
  ];
  for (const [name, px] of postSpecs) {
    const xA = px + 1.4;
    const xB = px + 4.6;
    const rails =
      k.segment(m.world([xA, 1.0, 2.6]), m.world([xA, 1.0, 58.0]), P) +
      k.segment(m.world([xB, 1.0, 2.6]), m.world([xB, 1.0, 58.0]), P);
    const rungs = [];
    for (let uz = 7.0; uz <= 55.0; uz += 3.5) {
      rungs.push(k.segment(m.world([xA, 1.0, uz]), m.world([xB, 1.0, uz]), P));
    }
    m.slab({
      name,
      plan: { x: px, y: -6.0, w: 6.0, d: 7.0, r: 0.8 },
      z: 2.6,
      h: 55.4,
      mat: "steel",
      tone: "hi",
      steps: 4,
      extra: k.lineSvg(rails, { tone: "lo" }) + k.lineSvg(rungs.join(""), { tone: "mid" })
    });
  }

  const pduMeter = k.pathOf(
    [
      m.at([-4.5, 2.2, 9.5]),
      m.at([6.5, 2.2, 9.5]),
      m.at([6.5, 2.2, 13.0]),
      m.at([-4.5, 2.2, 13.0])
    ],
    true
  );
  const pduLeds = [-2.5, -0.3, 1.9, 4.1]
    .map((lx, idx) =>
      m.anim(k.dotsSvg([m.at([lx, 2.2, 11.25])], { size: 0.48, tone: "hi", pulse: true }), {
        kind: "blink",
        speed: 1.9 + idx * 0.35,
        phase: idx * 0.7
      })
    )
    .join("");
  m.slab({
    name: "gw.pdu.body",
    plan: { x: -21.0, y: -15.0, w: 42.0, d: 17.2, r: 1.0 },
    z: 7.5,
    h: 7.5,
    mat: "steel",
    tone: "mid",
    steps: 4,
    extra: k.lineSvg(pduMeter, { tone: "lo" }) + pduLeds
  });

  for (const [eName, ex] of [
    ["gw.pdu.ear.l", -26.4],
    ["gw.pdu.ear.r", 21.0]
  ]) {
    const cx = ex + 2.7;
    m.slab({
      name: eName,
      plan: { x: ex, y: 1.0, w: 5.4, d: 1.2, r: 0.3 },
      z: 8.0,
      h: 6.5,
      mat: "chrome",
      tone: "mid",
      steps: 3,
      extra: k.dotsSvg([m.at([cx, 2.2, 9.6]), m.at([cx, 2.2, 12.9])], { size: 0.4, tone: "mid" })
    });
  }

  for (const [sName, sx] of [
    ["gw.pdu.sw.0", -17.5],
    ["gw.pdu.sw.1", -11.8]
  ]) {
    m.slab({
      name: sName,
      plan: { x: sx, y: 2.2, w: 3.8, d: 1.6, r: 0.4 },
      z: 9.4,
      h: 3.8,
      mat: "gunmetal",
      tone: "hi",
      steps: 3
    });
  }

  const dialF0 = m.localFrame([13.2, 2.2, 11.25], [0, 1, 0]);
  m.lathe({
    name: "gw.pdu.dial.collar",
    frame: dialF0,
    profile: [
      [0, 2.9],
      [1.0, 2.9]
    ],
    mat: "chrome",
    tone: "mid",
    smooth: false
  });

  const dialF1 = m.localFrame([13.2, 3.2, 11.25], [0, 1, 0]);
  const dialRibs = k.fadedSvg(G.ribsOf(dialF1, 0, 2.4, 2.2, 16, P, { fade: [0.1, 0.55], seams: true }), {
    tone: "lo"
  });
  const dialRing = G.circleOf(dialF1, 2.4, 1.5, P);
  const dialPointer = k.segment(m.world([13.2, 5.6, 11.25]), m.world([14.2, 5.6, 12.35]), P);
  m.lathe({
    name: "gw.pdu.dial.knob",
    frame: dialF1,
    profile: [
      [0, 2.2],
      [2.4, 2.2]
    ],
    mat: "brass",
    tone: "hi",
    smooth: false,
    inner: dialRibs + k.lineSvg(dialRing, { tone: "lo" }),
    extra: k.lineSvg(dialPointer, { tone: "hi" }) + k.dotsSvg([m.at([13.2, 5.6, 11.25])], { size: 0.45, tone: "hi" })
  });

  const routerVents = k.dotGrid(plot.x - 16.5, plot.y - 22.0, 14, 5, 2.4, m.world([0, 0, 34.5])[2], P);
  const routerLid = k.planOutline(
    { x: plot.x - 18.5, y: plot.y - 23.5, w: 37.0, d: 14.5, r: 1.0 },
    m.world([0, 0, 34.5])[2],
    P,
    4
  );
  const routerBezelLine = k.pathOf(
    [
      m.at([-19.2, 2.2, 20.5]),
      m.at([19.2, 2.2, 20.5]),
      m.at([19.2, 2.2, 32.5]),
      m.at([-19.2, 2.2, 32.5])
    ],
    true
  );
  const routerLeds = [-17.5, -15.8, -14.1, -12.4]
    .map((lx, idx) =>
      m.anim(k.dotsSvg([m.at([lx, 2.2, 30.6])], { size: 0.48, tone: "hi", pulse: true }), {
        kind: "blink",
        speed: 2.3 + idx * 0.4,
        phase: idx * 0.65
      })
    )
    .join("");
  const routerSideSlots = [];
  for (let sy = -22.5; sy <= -14.5; sy += 2.6) {
    routerSideSlots.push(
      k.pathOf(
        [
          m.at([21.0, sy, 21.5]),
          m.at([21.0, sy + 1.4, 21.5]),
          m.at([21.0, sy + 1.4, 31.5]),
          m.at([21.0, sy, 31.5])
        ],
        true
      )
    );
  }
  m.slab({
    name: "gw.router.body",
    plan: { x: -21.0, y: -25.0, w: 42.0, d: 27.2, r: 1.2 },
    z: 18.5,
    h: 16.0,
    mat: "gunmetal",
    tone: "hi",
    steps: 5,
    seamZ: 26.5,
    inner: k.lineSvg(routerLid, { tone: "faint" }),
    extra:
      k.dotsSvg(routerVents, { size: 0.42, tone: "lo" }) +
      k.lineSvg(routerBezelLine + routerSideSlots.join(""), { tone: "faint" }) +
      routerLeds
  });

  for (const [eName, ex, hx] of [
    ["gw.router.ear.l", -26.4, -25.0],
    ["gw.router.ear.r", 21.0, 23.2]
  ]) {
    m.slab({
      name: eName,
      plan: { x: ex, y: 1.0, w: 5.4, d: 1.2, r: 0.3 },
      z: 19.2,
      h: 14.6,
      mat: "steel",
      tone: "mid",
      steps: 3
    });
    m.slab({
      name: `${eName}.handle`,
      plan: { x: hx, y: 2.2, w: 1.8, d: 2.3, r: 0.5 },
      z: 21.5,
      h: 10.0,
      mat: "chrome",
      tone: "hi",
      steps: 3
    });
  }

  for (const [pName, px] of [
    ["gw.router.psu.0", -18.5],
    ["gw.router.psu.1", 3.5]
  ]) {
    m.slab({
      name: pName,
      plan: { x: px, y: -27.0, w: 15.0, d: 2.0, r: 0.6 },
      z: 20.0,
      h: 12.5,
      mat: "steel",
      tone: "mid",
      steps: 3
    });
  }

  m.slab({
    name: "gw.sfp.uplink",
    plan: { x: -15.8, y: 2.2, w: 4.6, d: 4.8, r: 0.5 },
    z: 23.4,
    h: 4.4,
    mat: "chrome",
    tone: "hi",
    lit: true,
    steps: 3
  });
  m.slab({
    name: "gw.sfp.uplink.bail",
    plan: { x: -15.2, y: 7.0, w: 3.4, d: 1.4, r: 0.4 },
    z: 24.1,
    h: 3.0,
    mat: "chrome",
    tone: "hi",
    lit: true,
    steps: 3
  });

  const patchLanes = [-2.2, 7.5, 17.0];
  patchLanes.forEach((cx, idx) => {
    m.slab({
      name: `gw.sfp.mod.${idx}`,
      plan: { x: cx - 2.2, y: 2.2, w: 4.4, d: 4.0, r: 0.5 },
      z: 23.5,
      h: 4.2,
      mat: "chrome",
      tone: "hi",
      steps: 3
    });
    m.slab({
      name: `gw.sfp.bail.${idx}`,
      plan: { x: cx - 1.8, y: 4.2, w: 3.6, d: 1.8, r: 0.35 },
      z: 27.7,
      h: 1.2,
      mat: "steel",
      tone: "mid",
      steps: 3
    });
  });

  const spareBay = k.pathOf(
    [
      m.at([-18.5, 2.2, 41.2]),
      m.at([-6.5, 2.2, 41.2]),
      m.at([-6.5, 2.2, 44.8]),
      m.at([-18.5, 2.2, 44.8])
    ],
    true
  );
  const spareDividers = [-15.5, -12.5, -9.5]
    .map((sx) => k.segment(m.world([sx, 2.2, 41.2]), m.world([sx, 2.2, 44.8]), P))
    .join("");
  const patchDots = [];
  for (const pz of [42.2, 43.8]) {
    for (let px = -17.3; px <= -7.5; px += 1.6) {
      patchDots.push(m.at([px, 2.2, pz]));
    }
  }
  m.slab({
    name: "gw.patch.body",
    plan: { x: -21.0, y: -12.5, w: 42.0, d: 14.7, r: 0.9 },
    z: 39.5,
    h: 7.0,
    mat: "steel",
    tone: "hi",
    steps: 4,
    extra: k.lineSvg(spareBay + spareDividers, { tone: "mid" }) + k.dotsSvg(patchDots, { size: 0.36, tone: "mid" })
  });

  for (const [eName, ex] of [
    ["gw.patch.ear.l", -26.4],
    ["gw.patch.ear.r", 21.0]
  ]) {
    const cx = ex + 2.7;
    m.slab({
      name: eName,
      plan: { x: ex, y: 1.0, w: 5.4, d: 1.2, r: 0.3 },
      z: 40.0,
      h: 6.0,
      mat: "chrome",
      tone: "mid",
      steps: 3,
      extra: k.dotsSvg([m.at([cx, 2.2, 41.4]), m.at([cx, 2.2, 44.6])], { size: 0.4, tone: "mid" })
    });
  }

  patchLanes.forEach((cx, idx) => {
    m.slab({
      name: `gw.patch.coupler.${idx}`,
      plan: { x: cx - 2.1, y: 2.2, w: 4.2, d: 3.2, r: 0.5 },
      z: 41.0,
      h: 4.0,
      mat: "chrome",
      tone: "hi",
      steps: 3
    });

    m.tube({
      name: `gw.fiber.${idx}`,
      waypoints: [
        [cx, 5.4, 43.0],
        [cx, 12.2, 43.0],
        [cx, 12.2, 25.6],
        [cx, 6.2, 25.6]
      ],
      r: 0.55,
      bend: 2.8,
      flanges: [true, true],
      flangeR: 1.12,
      flangeL: 0.9,
      mat: "gold",
      flangeMat: "chrome",
      tone: "hi",
      rings: { pitch: 2.0, twist: 0.85, cross: true, fade: [0.1, 0.55] },
      anim: { kind: "flow", speed: 1.8 + idx * 0.25, phase: idx * 0.8 }
    });
  });

  const crossbarGroove = k.planOutline(
    { x: plot.x - 19.0, y: plot.y - 14.0, w: 38.0, d: 13.5, r: 1.0 },
    m.world([0, 0, 57.5])[2],
    P,
    4
  );
  m.slab({
    name: "gw.top.crossbar",
    plan: { x: -21.0, y: -15.5, w: 42.0, d: 16.5, r: 1.2 },
    z: 53.0,
    h: 4.5,
    mat: "gunmetal",
    tone: "hi",
    steps: 4,
    inner: k.lineSvg(crossbarGroove, { tone: "faint" })
  });

  for (const [cName, cx] of [
    ["gw.post.cap.l", -27.4],
    ["gw.post.cap.r", 20.6]
  ]) {
    m.slab({
      name: cName,
      plan: { x: cx, y: -6.4, w: 6.8, d: 7.8, r: 0.9 },
      z: 58.0,
      h: 2.0,
      mat: "chrome",
      tone: "hi",
      steps: 3
    });
  }

  [-10.2, 10.2].forEach((fx, idx) => {
    const fy = -7.2;
    const fanF = m.localFrame([fx, fy, 0], [0, 0, 1]);
    const boreRing = G.circleOf(fanF, 59.5, 5.8, P);
    const hubRing = G.circleOf(fanF, 59.5, 2.2, P);
    const blades = G.spokesOf(fanF, 59.5, 2.2, 5.8, 9, P, { sweep: 0.42 });
    const fanBolts = [
      [-5.1, -5.1],
      [5.1, -5.1],
      [-5.1, 5.1],
      [5.1, 5.1]
    ].map(([dx, dy]) => m.at([fx + dx, fy + dy, 59.5]));
    const spinningBlades = m.anim(k.lineSvg(blades, { tone: "mid" }), {
      kind: "spin",
      frame: fanF,
      s: 59.5,
      speed: idx === 0 ? 5.2 : -4.8,
      phase: idx * 1.1
    });
    m.disc({
      name: `gw.fan.shroud.${idx}`,
      cx: fx,
      cy: fy,
      z0: 57.5,
      z1: 59.5,
      r: 7.2,
      mat: "steel",
      tone: "hi",
      bevel: 0.24,
      inner: k.lineSvg(boreRing + hubRing, { tone: "lo" }) + spinningBlades,
      extra: k.dotsSvg(fanBolts, { size: 0.4, tone: "mid" })
    });
    m.disc({
      name: `gw.fan.hub.${idx}`,
      cx: fx,
      cy: fy,
      z0: 59.5,
      z1: 60.6,
      r: 2.1,
      mat: "chrome",
      tone: "hi",
      bevel: 0.14
    });
  });

  return m.finalize({ audit });
}

function buildEdge(P, audit = false) {
  const m = createMonumentBuilder("edge", P);
  const { plot } = m;

  const feet = [
    [-24.2, -14.2],
    [8.2, -14.2],
    [-24.2, 14.2],
    [8.2, 14.2]
  ];
  feet.forEach(([fx, fy], idx) => {
    m.disc({
      name: `edge.foot.${idx}`,
      cx: fx,
      cy: fy,
      z0: 0,
      z1: 2.4,
      r: 3.0,
      mat: "rubber",
      tone: "lo",
      bevel: 0.14,
      ground: true
    });
  });

  m.slab({
    name: "edge.skirt",
    plan: { x: -28.0, y: -18.0, w: 40.0, d: 34.0, r: 2.0 },
    z: 2.4,
    h: 4.2,
    mat: "gunmetal",
    tone: "mid",
    steps: 5
  });

  const sideVents = [];
  for (let vy = -13.0; vy <= 7.0; vy += 3.2) {
    sideVents.push(
      k.pathOf(
        [
          m.at([12.0, vy, 11.0]),
          m.at([12.0, vy + 1.6, 11.0]),
          m.at([12.0, vy + 1.6, 23.0]),
          m.at([12.0, vy, 23.0])
        ],
        true
      )
    );
  }
  m.slab({
    name: "edge.body",
    plan: { x: -28.0, y: -18.0, w: 40.0, d: 31.0, r: 1.8 },
    z: 6.6,
    h: 21.4,
    mat: "steel",
    tone: "hi",
    steps: 5,
    seamZ: 17.3,
    extra: k.lineSvg(sideVents.join(""), { tone: "lo" })
  });

  const oledBars = [
    [-20.6, 13.0, -19.2, 17.8, "hi"],
    [-18.4, 13.0, -17.0, 21.2, "lit"],
    [-16.2, 13.0, -14.8, 19.4, "lit"],
    [-14.0, 13.0, -12.6, 16.5, "hi"],
    [-11.8, 13.0, -10.4, 20.6, "lit"],
    [-9.6, 13.0, -8.4, 18.2, "hi"]
  ]
    .map(([x0, z0, x1, z1, tone], idx) =>
      m.anim(
        `<path class="iso-line" data-tone="${tone}" d="${closedRectOnFront(x0, z0, x1, z1)}"/>`,
        { kind: "pulse", speed: 2.1 + idx * 0.28, phase: idx * 0.65 }
      )
    )
    .join("");
  const oledBaseline = `<path class="iso-line" data-tone="lo" d="M-22.2 -13.0L-7.8 -13.0"/>`;
  const oledRecess = m.recess({
    clipId: "kx-edge-oled",
    x0: -22.2,
    x1: -7.8,
    z0: 11.4,
    z1: 23.2,
    r: 1.3,
    depth: 2.2,
    faceY: 18.5,
    face: "front",
    backSvg: oledBaseline + oledBars
  });

  const rj45Jacks = [];
  for (const rz of [12.3, 16.8]) {
    for (const rx of [-4.0, -1.1, 1.8, 4.7]) {
      rj45Jacks.push(rj45JackPath(rx, rz, 2.2, 2.8));
    }
  }
  const rj45Svg = `<path class="iso-line" data-tone="hi" d="${rj45Jacks.join("")}"/>`;
  const rj45Recess = m.recess({
    clipId: "kx-edge-rj45",
    x0: -5.8,
    x1: 6.5,
    z0: 11.4,
    z1: 21.0,
    r: 1.0,
    depth: 2.0,
    faceY: 18.5,
    face: "front",
    backSvg: rj45Svg
  });

  const statusLeds = [-4.2, -1.4, 1.4, 4.2]
    .map((lx, idx) =>
      m.anim(k.dotsSvg([m.at([lx, 18.5, 23.0])], { size: 0.5, tone: "hi", pulse: true }), {
        kind: "blink",
        speed: 2.4 + idx * 0.45,
        phase: idx * 0.85
      })
    )
    .join("");
  m.slab({
    name: "edge.bezel.center",
    plan: { x: -24.5, y: 13.0, w: 33.0, d: 5.5, r: 1.0 },
    z: 6.6,
    h: 19.4,
    mat: "gunmetal",
    tone: "hi",
    steps: 4,
    extra: oledRecess + rj45Recess + statusLeds
  });

  m.slab({
    name: "edge.console.port",
    plan: { x: -21.5, y: 18.5, w: 4.6, d: 1.1, r: 0.35 },
    z: 8.0,
    h: 2.1,
    mat: "chrome",
    tone: "mid",
    steps: 3
  });

  m.extrude({
    name: "edge.bezel.l",
    points: [
      [-28.0, 13.0],
      [-24.5, 13.0],
      [-24.5, 18.5],
      [-28.0, 16.0]
    ],
    z: 6.6,
    h: 21.4,
    mat: "gunmetal",
    tone: "mid",
    bevel: 0.3
  });

  m.extrude({
    name: "edge.bezel.r",
    points: [
      [8.5, 13.0],
      [12.0, 13.0],
      [12.0, 16.0],
      [8.5, 18.5]
    ],
    z: 6.6,
    h: 21.4,
    mat: "gunmetal",
    tone: "mid",
    bevel: 0.3
  });

  m.slab({
    name: "edge.bezel.brow",
    plan: { x: -24.5, y: 13.0, w: 33.0, d: 6.0, r: 1.0 },
    z: 26.0,
    h: 2.2,
    mat: "gunmetal",
    tone: "hi",
    steps: 4
  });

  m.slab({
    name: "edge.heatsink.base",
    plan: { x: -24.5, y: -14.5, w: 33.0, d: 24.5, r: 1.4 },
    z: 28.0,
    h: 2.0,
    mat: "gunmetal",
    tone: "mid",
    steps: 4
  });

  for (let idx = 0; idx < 7; idx++) {
    const fx = -22.6 + idx * 4.8;
    m.slab({
      name: `edge.fin.${idx}`,
      plan: { x: fx, y: -13.2, w: 2.2, d: 21.8, r: 0.5 },
      z: 30.0,
      h: 3.4,
      mat: "steel",
      tone: "hi",
      steps: 3
    });
  }

  [-19.5, 1.5].forEach((ax, idx) => {
    const ay = -20.5;
    m.slab({
      name: `edge.ant.mount.${idx}`,
      plan: { x: ax - 2.8, y: -23.2, w: 5.6, d: 5.2, r: 1.2 },
      z: 16.0,
      h: 5.5,
      mat: "gunmetal",
      tone: "mid",
      steps: 4
    });

    m.disc({
      name: `edge.ant.sma.${idx}`,
      cx: ax,
      cy: ay,
      z0: 21.5,
      z1: 24.2,
      r: 2.3,
      mat: "gold",
      tone: "hi",
      bevel: 0.16
    });

    const knuckleF = m.localFrame([ax, ay, 24.2], [0, 0, 1]);
    const knuckleSeam = G.arcOf(knuckleF, 4.6, 2.6, P);
    m.lathe({
      name: `edge.ant.knuckle.${idx}`,
      frame: knuckleF,
      profile: [
        [0, 2.0],
        [2.2, 2.0],
        [2.8, 2.6],
        [6.4, 2.6],
        [7.0, 1.9],
        [9.8, 1.8]
      ],
      mat: "steel",
      tone: "hi",
      smooth: false,
      inner: k.lineSvg(knuckleSeam, { tone: "faint" })
    });

    const paddleSlot = k.pathOf(
      [
        m.at([ax - 1.1, ay + 1.1, 37.5]),
        m.at([ax + 1.1, ay + 1.1, 37.5]),
        m.at([ax + 1.1, ay + 1.1, 61.5]),
        m.at([ax - 1.1, ay + 1.1, 61.5])
      ],
      true
    );
    m.slab({
      name: `edge.ant.paddle.${idx}`,
      plan: { x: ax - 2.4, y: ay - 1.1, w: 4.8, d: 2.2, r: 0.8 },
      z: 34.0,
      h: 31.0,
      mat: "gunmetal",
      tone: "hi",
      steps: 3,
      seamZ: 49.5,
      extra: k.lineSvg(paddleSlot, { tone: "lo" })
    });

    m.slab({
      name: `edge.ant.tip.${idx}`,
      plan: { x: ax - 1.8, y: ay - 0.9, w: 3.6, d: 1.8, r: 0.7 },
      z: 65.0,
      h: 5.5,
      mat: "chrome",
      tone: "hi",
      steps: 3
    });
  });

  const riserGroove = k.planOutline(
    { x: plot.x + 13.5, y: plot.y - 13.5, w: 15.0, d: 29.0, r: 1.2 },
    m.world([0, 0, 5.2])[2],
    P,
    4
  );
  m.slab({
    name: "edge.riser.base",
    plan: { x: 12.0, y: -15.0, w: 18.0, d: 32.0, r: 1.6 },
    z: 0,
    h: 5.2,
    mat: "pcb",
    tone: "mid",
    steps: 4,
    ground: true,
    inner: k.lineSvg(riserGroove, { tone: "faint" })
  });

  m.slab({
    name: "edge.riser.bridge",
    plan: { x: 12.0, y: -5.5, w: 3.4, d: 11.0, r: 0.8 },
    z: 5.2,
    h: 6.4,
    mat: "chrome",
    tone: "hi",
    steps: 3
  });

  [18.2, 24.8].forEach((dx, idx) => {
    m.slab({
      name: `edge.dimm.slot.${idx}`,
      plan: { x: dx - 1.7, y: -10.5, w: 3.4, d: 23.0, r: 0.5 },
      z: 5.2,
      h: 3.8,
      mat: "gunmetal",
      tone: "mid",
      steps: 3
    });

    m.slab({
      name: `edge.dimm.latch.r.${idx}`,
      plan: { x: dx - 1.9, y: -12.8, w: 3.8, d: 2.3, r: 0.5 },
      z: 5.2,
      h: 8.2,
      mat: "chrome",
      tone: "hi",
      steps: 3
    });

    m.slab({
      name: `edge.dimm.latch.f.${idx}`,
      plan: { x: dx - 1.9, y: 12.5, w: 3.8, d: 2.3, r: 0.5 },
      z: 5.2,
      h: 8.2,
      mat: "chrome",
      tone: "hi",
      steps: 3
    });

    const pcbChips = [-8.2, -3.4, 1.4, 6.2].map((cy) => m.at([dx + 0.8, cy, 11.8]));
    m.slab({
      name: `edge.dimm.pcb.${idx}`,
      plan: { x: dx - 0.8, y: -10.4, w: 1.6, d: 22.8, r: 0.3 },
      z: 9.0,
      h: 5.2,
      mat: "pcb",
      tone: "mid",
      steps: 2,
      extra: k.dotsSvg(pcbChips, { size: 0.44, tone: "hi" })
    });

    const hsSlots = [-6.2, -1.2, 3.8]
      .map((sy) =>
        k.pathOf(
          [
            m.at([dx + 1.25, sy, 16.4]),
            m.at([dx + 1.25, sy + 3.0, 16.4]),
            m.at([dx + 1.25, sy + 3.0, 26.2]),
            m.at([dx + 1.25, sy, 26.2])
          ],
          true
        )
      )
      .join("");
    m.slab({
      name: `edge.dimm.hs.${idx}`,
      plan: { x: dx - 1.25, y: -9.0, w: 2.5, d: 20.0, r: 0.5 },
      z: 14.2,
      h: 14.0,
      mat: "chrome",
      tone: "hi",
      steps: 3,
      seamZ: 21.2,
      extra: k.lineSvg(hsSlots, { tone: "lo" })
    });

    m.slab({
      name: `edge.dimm.lit.${idx}`,
      plan: { x: dx - 1.05, y: -7.6, w: 2.1, d: 17.2, r: 0.5 },
      z: 28.2,
      h: 3.4,
      mat: "chrome",
      tone: "hi",
      lit: true,
      steps: 3,
      anim: { kind: "pulse", speed: 1.75, phase: idx * 1.4 }
    });
  });

  return m.finalize({ audit });
}

function buildContracts(P, audit = false) {
  const m = createMonumentBuilder("contracts", P);
  const { plot } = m;

  m.slab({
    name: "ct.cpu.bolster",
    plan: { x: -25.5, y: -8.5, w: 42.5, d: 33.5, r: 2.2 },
    z: 0,
    h: 2.8,
    mat: "gunmetal",
    tone: "mid",
    steps: 5,
    ground: true
  });

  const bosses = [
    [-22.5, -5.5],
    [14.0, -5.5],
    [-22.5, 22.0],
    [14.0, 22.0]
  ];
  bosses.forEach(([bx, by], idx) => {
    const ring = k.ring(plot.x + bx, plot.y + by, 1.0, m.world([0, 0, 5.0])[2], P, 12);
    m.disc({
      name: `ct.cpu.boss.${idx}`,
      cx: bx,
      cy: by,
      z0: 2.8,
      z1: 5.0,
      r: 2.0,
      mat: "chrome",
      tone: "mid",
      bevel: 0.15,
      inner: k.lineSvg(ring, { tone: "lo" }),
      extra: k.dotsSvg([m.at([bx, by, 5.0])], { size: 0.42, tone: "mid" })
    });
  });

  const pinGrid = k.dotGrid(plot.x - 19.0, plot.y - 3.0, 16, 12, 2.0, m.world([0, 0, 5.6])[2], P);
  m.slab({
    name: "ct.cpu.housing",
    plan: { x: -20.5, y: -4.5, w: 32.5, d: 25.5, r: 1.2 },
    z: 2.8,
    h: 2.8,
    mat: "gold",
    tone: "mid",
    steps: 4,
    extra: m.anim(k.dotsSvg(pinGrid, { size: 0.44, tone: "hi" }), {
      kind: "pulse",
      speed: 1.6,
      phase: 0.4
    })
  });

  const smdDots = [];
  for (let sx = -15.0; sx <= 6.5; sx += 2.7) {
    smdDots.push(m.at([sx, 0.0, 7.4]), m.at([sx, 16.5, 7.4]));
  }
  m.slab({
    name: "ct.cpu.substrate",
    plan: { x: -17.0, y: -1.0, w: 25.5, d: 18.5, r: 0.8 },
    z: 5.6,
    h: 1.8,
    mat: "pcb",
    tone: "mid",
    steps: 3,
    extra: k.dotsSvg(smdDots, { size: 0.38, tone: "hi" })
  });

  m.slab({
    name: "ct.ilm.rear",
    plan: { x: -21.0, y: -7.2, w: 33.5, d: 2.7, r: 0.6 },
    z: 2.8,
    h: 5.4,
    mat: "steel",
    tone: "mid",
    steps: 3
  });

  m.slab({
    name: "ct.ilm.front",
    plan: { x: -21.0, y: 21.0, w: 33.5, d: 2.7, r: 0.6 },
    z: 2.8,
    h: 5.4,
    mat: "steel",
    tone: "mid",
    steps: 3
  });

  m.slab({
    name: "ct.ilm.hook",
    plan: { x: -6.8, y: 23.7, w: 5.0, d: 1.3, r: 0.4 },
    z: 2.8,
    h: 5.8,
    mat: "chrome",
    tone: "hi",
    steps: 3
  });

  m.slab({
    name: "ct.ilm.left",
    plan: { x: -21.2, y: -4.5, w: 3.8, d: 25.5, r: 0.6 },
    z: 5.6,
    h: 3.0,
    mat: "steel",
    tone: "hi",
    steps: 3
  });

  m.slab({
    name: "ct.ilm.right",
    plan: { x: 8.8, y: -4.5, w: 3.8, d: 25.5, r: 0.6 },
    z: 5.6,
    h: 3.0,
    mat: "steel",
    tone: "hi",
    steps: 3
  });

  m.slab({
    name: "ct.ihs.flange",
    plan: { x: -14.8, y: 1.0, w: 21.0, d: 14.5, r: 1.2 },
    z: 7.4,
    h: 1.8,
    mat: "chrome",
    tone: "hi",
    steps: 4
  });

  const ihsPoly = [
    [-11.6, 2.2],
    [3.0, 2.2],
    [4.5, 3.7],
    [4.5, 6.2],
    [3.5, 6.2],
    [3.5, 10.3],
    [4.5, 10.3],
    [4.5, 12.8],
    [3.0, 14.3],
    [-11.1, 14.3],
    [-13.1, 12.3],
    [-13.1, 10.3],
    [-12.1, 10.3],
    [-12.1, 6.2],
    [-13.1, 6.2],
    [-13.1, 3.7]
  ];
  const zLid = m.world([0, 0, 12.4])[2];
  const pin1Mark = k.onTop(
    [
      [plot.x - 11.4, plot.y + 12.6],
      [plot.x - 9.0, plot.y + 12.6],
      [plot.x - 11.4, plot.y + 10.2]
    ],
    zLid,
    P,
    true
  );
  const ihsHole = k.ring(plot.x + 2.0, plot.y + 4.2, 0.55, zLid, P, 12);
  const ihsRules = [
    [-8.6, 5.6, 0.4],
    [-8.6, 7.4, 1.4],
    [-8.6, 9.2, -1.2],
    [-7.0, 11.0, 0.0]
  ]
    .map(([x0, y0, x1]) => k.lineOnTop([plot.x + x0, plot.y + y0], [plot.x + x1, plot.y + y0], zLid, P))
    .join("");
  m.extrude({
    name: "ct.ihs.lid",
    points: ihsPoly,
    z: 9.2,
    h: 3.2,
    mat: "chrome",
    tone: "hi",
    lit: true,
    convex: false,
    bevel: 0.3,
    inner: m.anim(
      k.lineSvg(pin1Mark + ihsHole, { tone: "hi" }) + k.lineSvg(ihsRules, { tone: "lo", free: true }),
      { kind: "pulse", speed: 1.8, phase: 1.1 }
    )
  });

  m.slab({
    name: "ct.zif.hinge",
    plan: { x: 17.0, y: -7.5, w: 5.0, d: 4.5, r: 0.8 },
    z: 0,
    h: 7.2,
    mat: "steel",
    tone: "mid",
    steps: 3,
    ground: true
  });

  m.slab({
    name: "ct.zif.catch",
    plan: { x: 17.0, y: 11.5, w: 2.4, d: 3.2, r: 0.5 },
    z: 0,
    h: 2.8,
    mat: "steel",
    tone: "mid",
    steps: 3,
    ground: true
  });

  m.slab({
    name: "ct.zif.post",
    plan: { x: 23.6, y: 19.2, w: 3.4, d: 3.6, r: 0.7 },
    z: 0,
    h: 10.6,
    mat: "steel",
    tone: "mid",
    steps: 3,
    ground: true
  });

  m.slab({
    name: "ct.zif.handle",
    plan: { x: 18.0, y: 19.2, w: 9.2, d: 3.6, r: 0.8 },
    z: 10.6,
    h: 2.2,
    mat: "chrome",
    tone: "hi",
    steps: 3,
    anim: { kind: "slide", delta: [0, 0, 1.4], speed: 1.4, phase: 0.3, mode: "tap" }
  });

  m.tube({
    name: "ct.zif.arm",
    waypoints: [
      [19.5, -3.0, 4.4],
      [19.5, 21.0, 4.4],
      [19.5, 21.0, 10.6]
    ],
    r: 0.54,
    bend: 2.6,
    flanges: [true, true],
    flangeR: 1.05,
    flangeL: 0.85,
    mat: "chrome",
    flangeMat: "chrome",
    tone: "hi"
  });

  const busLines = [-10.5, -7.5, -4.5, -1.5, 1.5]
    .map((bx) => k.lineOnTop([plot.x + bx, plot.y - 14.0], [plot.x + bx, plot.y - 8.5], m.world([0, 0, 2.2])[2], P))
    .join("");
  m.slab({
    name: "ct.bus.bridge",
    plan: { x: -14.0, y: -14.0, w: 19.0, d: 5.5, r: 0.6 },
    z: 0,
    h: 2.2,
    mat: "pcb",
    tone: "lo",
    steps: 3,
    ground: true,
    extra: k.lineSvg(busLines, { tone: "mid" })
  });

  m.slab({
    name: "ct.pcie.riser",
    plan: { x: -28.5, y: -24.5, w: 56.5, d: 10.5, r: 1.5 },
    z: 0,
    h: 6.0,
    mat: "gunmetal",
    tone: "mid",
    steps: 4,
    ground: true
  });

  m.slab({
    name: "ct.pcie.slot.x1",
    plan: { x: -25.5, y: -22.0, w: 9.5, d: 5.5, r: 0.6 },
    z: 6.0,
    h: 7.0,
    mat: "gunmetal",
    tone: "hi",
    steps: 3
  });

  m.slab({
    name: "ct.pcie.key",
    plan: { x: -16.0, y: -22.2, w: 3.0, d: 5.9, r: 0.5 },
    z: 6.0,
    h: 9.2,
    mat: "chrome",
    tone: "hi",
    steps: 3
  });

  m.slab({
    name: "ct.pcie.slot.x16",
    plan: { x: -13.0, y: -22.0, w: 33.5, d: 5.5, r: 0.6 },
    z: 6.0,
    h: 7.0,
    mat: "gunmetal",
    tone: "hi",
    steps: 3
  });

  m.slab({
    name: "ct.pcie.latch.base",
    plan: { x: 20.5, y: -21.6, w: 3.8, d: 4.7, r: 0.6 },
    z: 6.0,
    h: 7.2,
    mat: "steel",
    tone: "mid",
    steps: 3
  });

  m.slab({
    name: "ct.pcie.latch.wing",
    plan: { x: 22.0, y: -22.2, w: 5.6, d: 5.9, r: 0.8 },
    z: 13.2,
    h: 5.8,
    mat: "chrome",
    tone: "hi",
    steps: 3
  });

  const fingersX1 = [-22.6, -20.6, -18.6]
    .map((fx) => k.segment(m.world([fx, -18.3, 13.0]), m.world([fx, -18.3, 16.2]), P))
    .join("");
  m.slab({
    name: "ct.card.gold.x1",
    plan: { x: -24.5, y: -20.2, w: 8.2, d: 1.9, r: 0.2 },
    z: 13.0,
    h: 3.2,
    mat: "gold",
    tone: "hi",
    steps: 2,
    extra: k.lineSvg(fingersX1, { tone: "lo" })
  });

  const fingersX16 = [];
  for (let fx = -10.5; fx <= 17.5; fx += 2.2) {
    fingersX16.push(k.segment(m.world([fx, -18.3, 13.0]), m.world([fx, -18.3, 16.2]), P));
  }
  m.slab({
    name: "ct.card.gold.x16",
    plan: { x: -12.7, y: -20.2, w: 32.0, d: 1.9, r: 0.2 },
    z: 13.0,
    h: 3.2,
    mat: "gold",
    tone: "hi",
    steps: 2,
    extra: k.lineSvg(fingersX16.join(""), { tone: "lo" })
  });

  const cardBusLoop =
    k.pathOf(
      [
        m.at([-23.0, -18.1, 18.2]),
        m.at([19.5, -18.1, 18.2]),
        m.at([19.5, -18.1, 20.4]),
        m.at([-23.0, -18.1, 20.4])
      ],
      true
    ) +
    k.pathOf(
      [
        m.at([-23.0, -18.1, 41.2]),
        m.at([19.5, -18.1, 41.2]),
        m.at([19.5, -18.1, 43.4]),
        m.at([-23.0, -18.1, 43.4])
      ],
      true
    );
  const cardLeds = [8.8, 11.4, 14.0]
    .map((lx, idx) =>
      m.anim(k.dotsSvg([m.at([lx, -18.1, 36.8])], { size: 0.48, tone: "hi", pulse: true }), {
        kind: "blink",
        speed: 2.3 + idx * 0.45,
        phase: idx * 0.75
      })
    )
    .join("");
  m.slab({
    name: "ct.card.pcb",
    plan: { x: -25.5, y: -20.4, w: 47.5, d: 2.3, r: 0.4 },
    z: 16.2,
    h: 30.3,
    mat: "pcb",
    tone: "hi",
    steps: 3,
    seamZ: 31.0,
    extra: k.lineSvg(cardBusLoop, { tone: "lo" }) + cardLeds
  });

  m.slab({
    name: "ct.card.spine",
    plan: { x: -25.5, y: -20.8, w: 47.5, d: 3.1, r: 0.6 },
    z: 46.5,
    h: 2.5,
    mat: "gunmetal",
    tone: "hi",
    steps: 3
  });

  m.slab({
    name: "ct.card.bracket",
    plan: { x: -28.2, y: -22.5, w: 2.7, d: 6.5, r: 0.5 },
    z: 6.0,
    h: 43.5,
    mat: "chrome",
    tone: "hi",
    steps: 3
  });

  m.slab({
    name: "ct.card.bracket.lip",
    plan: { x: -30.2, y: -22.5, w: 4.7, d: 6.5, r: 0.5 },
    z: 49.5,
    h: 1.8,
    mat: "chrome",
    tone: "hi",
    steps: 3,
    extra: k.dotsSvg([m.at([-29.0, -19.2, 51.3])], { size: 0.45, tone: "mid" })
  });

  m.slab({
    name: "ct.card.asic",
    plan: { x: -10.5, y: -18.1, w: 14.0, d: 2.2, r: 0.5 },
    z: 22.5,
    h: 14.0,
    mat: "copper",
    tone: "hi",
    steps: 3
  });

  for (let idx = 0; idx < 4; idx++) {
    m.slab({
      name: `ct.card.fin.${idx}`,
      plan: { x: -10.0, y: -15.9, w: 13.0, d: 1.5, r: 0.3 },
      z: 23.6 + idx * 3.3,
      h: 1.8,
      mat: "chrome",
      tone: "hi",
      steps: 2
    });
  }

  const romFrame = k.pathOf(
    [
      m.at([8.6, -16.6, 26.8]),
      m.at([15.9, -16.6, 26.8]),
      m.at([15.9, -16.6, 32.7]),
      m.at([8.6, -16.6, 32.7])
    ],
    true
  );
  m.slab({
    name: "ct.card.rom",
    plan: { x: 7.5, y: -18.1, w: 9.5, d: 1.5, r: 0.4 },
    z: 25.5,
    h: 8.5,
    mat: "gunmetal",
    tone: "hi",
    steps: 3,
    extra:
      k.lineSvg(romFrame, { tone: "lo" }) +
      m.anim(k.dotsSvg([m.at([9.4, -16.6, 31.8])], { size: 0.42, tone: "hi", pulse: true }), {
        kind: "blink",
        speed: 2.6,
        phase: 1.9
      })
  });

  [23.0, 29.5, 36.0].forEach((cz, idx) => {
    const capF = m.localFrame([-19.5, -18.1, cz], [0, 1, 0]);
    m.lathe({
      name: `ct.card.cap.${idx}`,
      frame: capF,
      profile: [
        [0, 1.9],
        [2.3, 1.9]
      ],
      mat: "chrome",
      tone: "hi",
      smooth: false
    });
  });

  return m.finalize({ audit });
}

function buildEdgeDistrict(P, { audit = false } = {}) {
  return [buildApiGateway(P, audit), buildEdge(P, audit), buildContracts(P, audit)];
}

const IS_MAIN =
  Boolean(process.argv[1]) &&
  fileURLToPath(import.meta.url) === resolve(process.argv[1]);
if (IS_MAIN && process.argv.includes("--audit")) {
  auditDistrictStandalone([buildApiGateway, buildEdge, buildContracts]);
}

export { buildApiGateway, buildContracts, buildEdge, buildEdgeDistrict };
