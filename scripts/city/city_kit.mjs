import { mkdirSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";

const kitFlagIndex = process.argv.indexOf("--kit");
const kitDir =
  (kitFlagIndex >= 0 ? process.argv[kitFlagIndex + 1] : undefined) ??
  process.env.ANATOMY_KIT_DIR ??
  join(homedir(), ".gemini", "config", "skills", "anatomy", "kit");

const k = await import(pathToFileURL(join(kitDir, "iso-kit.mjs")).href);
const G = await import(pathToFileURL(join(kitDir, "lathe.mjs")).href);
const T = await import(pathToFileURL(join(kitDir, "tube.mjs")).href);
const A = await import(pathToFileURL(join(kitDir, "audit.mjs")).href);

const CITY_WIDTH = 1080;
const CITY_HEIGHT = 700;
const CITY_CAM = { azimuth: 43, elevation: 30 };

const BOARD = { x: -256, y: -206, w: 512, d: 412, r: 12 };
const BOARD_Z0 = 0;
const BOARD_Z = 6.0;
const PAD_Z = 8.5;
const FOOT_H = 5.0;

const PLOT_CENTERS = [
  ["api-gateway", -184, -148, 1],
  ["edge", -92, -148, 2],
  ["contracts", 0, -148, 3],
  ["identity", 92, -148, 4],
  ["notary", 184, -148, 5],
  ["catalog", -184, -52, 6],
  ["pricing", -92, -52, 7],
  ["order", 0, -52, 8],
  ["payment", 92, -52, 9],
  ["seal", 184, -52, 10],
  ["backoffice", -184, 44, 11],
  ["search", -92, 44, 12],
  ["review", 0, 44, 13],
  ["communication", 92, 44, 14],
  ["warehouse", 184, 44, 15],
  ["kinetix-docs", -184, 140, 16],
  ["courier-mobile", -92, 140, 17],
  ["notification", 46, 140, 18],
  ["matching", 172, 140, 19]
];

const PLOTS = Object.fromEntries(
  PLOT_CENTERS.map(([id, x, y, order]) => [
    id,
    { id, x, y, w: 68, d: 60, z: PAD_Z, order }
  ])
);

const BUS_ROUTES_2D = {
  "api-gateway": [[-158, -118], [-158, -110], [-142, -94], [-142, -5.5]],
  "edge": [[-66, -118], [-66, -110], [-50, -94], [-50, -5.5]],
  "contracts": [[26, -118], [26, -110], [42, -94], [42, -5.5]],
  "identity": [[118, -118], [118, -110], [134, -94], [134, -5.5]],
  "notary": [[210, -118], [210, -110], [223.5, -96.5], [223.5, -13], [216, -5.5]],
  "catalog": [[-184, -22], [-184, -15], [-180, -11], [-180, -5.5]],
  "pricing": [[-92, -22], [-92, -15], [-88, -11], [-88, -5.5]],
  "order": [[0, -22], [0, -5.5]],
  "payment": [[92, -22], [92, -15], [88, -11], [88, -5.5]],
  "seal": [[184, -22], [184, -15], [180, -11], [180, -5.5]],
  "backoffice": [[-184, 14], [-184, 8], [-180, 4], [-180, -1.5]],
  "search": [[-92, 14], [-92, 8], [-88, 4], [-88, -1.5]],
  "review": [[0, 14], [0, -1.5]],
  "communication": [[92, 14], [92, 8], [88, 4], [88, -1.5]],
  "warehouse": [[184, 14], [184, 8], [180, 4], [180, -1.5]],
  "kinetix-docs": [[-158, 110], [-158, 102], [-138, 82], [-138, -1.5]],
  "courier-mobile": [[-66, 110], [-66, 102], [-46, 82], [-46, -1.5]],
  "notification": [[46, 110], [46, -1.5]],
  "matching": [[150, 110], [150, 98], [138, 86], [138, -1.5]]
};

const STANDALONE_CITY_CSS = `<style>
.kx-city-well{fill:var(--anatomy-shade-0)}
.kx-city-screen{fill:var(--anatomy-shade-0)}
.kx-city-bezel{fill:var(--anatomy-top)}
.kx-city-bus-group .kx-city-bus-main{stroke-width:.85px}
.kx-city-bus-group .kx-city-bus-pair{stroke-width:.55px}
.kx-city-bus-group .kx-city-bus-flow{stroke-width:1.35px;stroke-dasharray:4 14;opacity:0}
.kx-city-bus-group[data-lit] .iso-line{stroke:#f0742f}
.iso[data-theme="light"] .kx-city-bus-group[data-lit] .iso-line{stroke:#c2410c}
.kx-city-bus-group[data-lit] .kx-city-bus-flow{opacity:.95;stroke:#f0742f}
.iso[data-theme="light"] .kx-city-bus-group[data-lit] .kx-city-bus-flow{opacity:.95;stroke:#c2410c}
.kx-city-bus-group[data-lit] .iso-dots circle{fill:#f0742f;opacity:.95}
.iso[data-theme="light"] .kx-city-bus-group[data-lit] .iso-dots circle{fill:#c2410c;opacity:.95}
@media (prefers-reduced-motion:reduce){.kx-city-bus-group .kx-city-bus-flow{animation:none}}
[data-mat="pcb"]{--anatomy-paper:#16211d;--anatomy-face:#1b2823;--anatomy-top:#22332c;--anatomy-shade-0:#0f1714;--anatomy-shade-1:#131c18;--anatomy-shade-2:#16211d;--anatomy-shade-3:#1b2823;--anatomy-lit-top:#2c4239;--anatomy-lit-shade:#1e2d27;--anatomy-hi:#a3bdb3;--anatomy-mid:#536c62;--anatomy-lo:#33453e;--anatomy-faint:#24312c;--anatomy-dot:#b5cec4;--anatomy-lit:#f0742f;--mat-body:#192621;--mat-shine:#3b554b;--mat-shade:#0d1412;--mat-edge:#a3bdb3}
.iso[data-theme="light"] [data-mat="pcb"],:root[data-theme="light"] .iso:not([data-theme]) [data-mat="pcb"]{--anatomy-paper:#4a6359;--anatomy-face:#577368;--anatomy-top:#68877b;--anatomy-shade-0:#33463f;--anatomy-shade-1:#3e544c;--anatomy-shade-2:#4a6359;--anatomy-shade-3:#577368;--anatomy-lit-top:#78998c;--anatomy-lit-shade:#526d62;--anatomy-hi:#0f1a16;--anatomy-mid:#1f302a;--anatomy-lo:#2b3f38;--anatomy-faint:#364c44;--anatomy-dot:#d6e6df;--anatomy-lit:#c2410c;--mat-body:#455d53;--mat-shine:#7b9c8f;--mat-shade:#293933;--mat-edge:#0f1a16}
[data-mat="gold"]{--anatomy-paper:#3f3521;--anatomy-face:#4b3f28;--anatomy-top:#5a4c31;--anatomy-shade-0:#2b2416;--anatomy-shade-1:#352c1b;--anatomy-shade-2:#3f3521;--anatomy-shade-3:#4b3f28;--anatomy-lit-top:#6a5a3b;--anatomy-lit-shade:#4f4329;--anatomy-hi:#e6d2a3;--anatomy-mid:#8a7550;--anatomy-lo:#5e4e33;--anatomy-faint:#463a26;--anatomy-dot:#e6d2a3;--anatomy-lit:#f0742f;--mat-body:#4a3e27;--mat-shine:#8c7853;--mat-shade:#251f13;--mat-edge:#e6d2a3}
.iso[data-theme="light"] [data-mat="gold"],:root[data-theme="light"] .iso:not([data-theme]) [data-mat="gold"]{--anatomy-paper:#d3bb88;--anatomy-face:#e4d2a8;--anatomy-top:#f1e5c6;--anatomy-shade-0:#a1844f;--anatomy-shade-1:#bc9f69;--anatomy-shade-2:#d3bb88;--anatomy-shade-3:#e4d2a8;--anatomy-lit-top:#f8efd8;--anatomy-lit-shade:#dfcb9c;--anatomy-hi:#4b3920;--anatomy-mid:#86693f;--anatomy-lo:#a98c5b;--anatomy-faint:#c1a676;--anatomy-dot:#4a381f;--anatomy-lit:#c2410c;--mat-body:#cdb07a;--mat-shine:#f3e8cc;--mat-shade:#8e7044;--mat-edge:#4b3920}
[data-mat="chrome"]{--anatomy-paper:#2a2e32;--anatomy-face:#4a5056;--anatomy-top:#6e757c;--anatomy-shade-0:#2e3236;--anatomy-shade-1:#24272b;--anatomy-shade-2:#1a1d20;--anatomy-shade-3:#4a5056;--anatomy-lit-top:#848b92;--anatomy-lit-shade:#3a3f44;--anatomy-hi:#dfe3e7;--anatomy-mid:#7c838a;--anatomy-lo:#4d5359;--anatomy-faint:#363b40;--anatomy-dot:#e4e7ea;--anatomy-lit:#f0742f;--mat-body:#34393e;--mat-shine:#9aa1a8;--mat-shade:#16191b;--mat-edge:#dfe3e7}
.iso[data-theme="light"] [data-mat="chrome"],:root[data-theme="light"] .iso:not([data-theme]) [data-mat="chrome"]{--anatomy-paper:#8e959c;--anatomy-face:#c3c8cd;--anatomy-top:#f7f8f9;--anatomy-shade-0:#a2a9b0;--anatomy-shade-1:#6f767d;--anatomy-shade-2:#454b52;--anatomy-shade-3:#cacfd4;--anatomy-lit-top:#ffffff;--anatomy-lit-shade:#bcc2c8;--anatomy-hi:#202428;--anatomy-mid:#585e65;--anatomy-lo:#878d94;--anatomy-faint:#a9afb5;--anatomy-dot:#2a2e33;--anatomy-lit:#c2410c;--mat-body:#8b9299;--mat-shine:#fbfcfd;--mat-shade:#3c4248;--mat-edge:#202428}
[data-mat="steel"]{--anatomy-paper:#2c3034;--anatomy-face:#34393d;--anatomy-top:#3e4348;--anatomy-shade-0:#1f2225;--anatomy-shade-1:#25292c;--anatomy-shade-2:#2c3034;--anatomy-shade-3:#34393d;--anatomy-lit-top:#4a5056;--anatomy-lit-shade:#33383c;--anatomy-hi:#d0d4d8;--anatomy-mid:#727980;--anatomy-lo:#4a5056;--anatomy-faint:#33383d;--anatomy-dot:#d8dce0;--anatomy-lit:#f0742f;--mat-body:#30353a;--mat-shine:#5c6369;--mat-shade:#1a1d20;--mat-edge:#d0d4d8}
.iso[data-theme="light"] [data-mat="steel"],:root[data-theme="light"] .iso:not([data-theme]) [data-mat="steel"]{--anatomy-paper:#b8bdc1;--anatomy-face:#cdd1d4;--anatomy-top:#e5e8ea;--anatomy-shade-0:#8f959b;--anatomy-shade-1:#a4aaaf;--anatomy-shade-2:#b8bdc1;--anatomy-shade-3:#cdd1d4;--anatomy-lit-top:#f1f3f4;--anatomy-lit-shade:#c6cacd;--anatomy-hi:#2b2f33;--anatomy-mid:#6b7177;--anatomy-lo:#959ba1;--anatomy-faint:#aeb3b8;--anatomy-dot:#33373b;--anatomy-lit:#c2410c;--mat-body:#b3b8bd;--mat-shine:#eef0f2;--mat-shade:#7d8389;--mat-edge:#2b2f33}
[data-mat="gunmetal"]{--anatomy-paper:#1d2125;--anatomy-face:#22272b;--anatomy-top:#2a2f34;--anatomy-shade-0:#15181b;--anatomy-shade-1:#191c20;--anatomy-shade-2:#1d2125;--anatomy-shade-3:#22272b;--anatomy-lit-top:#323840;--anatomy-lit-shade:#20252a;--anatomy-hi:#a9b0b7;--anatomy-mid:#5c636a;--anatomy-lo:#3a4046;--anatomy-faint:#2a2f34;--anatomy-dot:#b8bec4;--anatomy-lit:#f0742f;--mat-body:#1f2327;--mat-shine:#3a4046;--mat-shade:#111316;--mat-edge:#a9b0b7}
.iso[data-theme="light"] [data-mat="gunmetal"],:root[data-theme="light"] .iso:not([data-theme]) [data-mat="gunmetal"]{--anatomy-paper:#444a51;--anatomy-face:#50575e;--anatomy-top:#5f666e;--anatomy-shade-0:#2f3439;--anatomy-shade-1:#393f45;--anatomy-shade-2:#444a51;--anatomy-shade-3:#50575e;--anatomy-lit-top:#6d757d;--anatomy-lit-shade:#4b5258;--anatomy-hi:#0f1113;--anatomy-mid:#1d2125;--anatomy-lo:#272b30;--anatomy-faint:#30353a;--anatomy-dot:#b0b5ba;--anatomy-lit:#c2410c;--mat-body:#3d4349;--mat-shine:#6e757c;--mat-shade:#24282c;--mat-edge:#0f1113}
[data-mat="rubber"]{--anatomy-paper:#121213;--anatomy-face:#161618;--anatomy-top:#1c1c1f;--anatomy-shade-0:#0c0c0d;--anatomy-shade-1:#0f0f10;--anatomy-shade-2:#121213;--anatomy-shade-3:#161618;--anatomy-lit-top:#232327;--anatomy-lit-shade:#141416;--anatomy-hi:#8c8e92;--anatomy-mid:#4a4c50;--anatomy-lo:#2c2d30;--anatomy-faint:#1f2023;--anatomy-dot:#9a9ca0;--anatomy-lit:#f0742f;--mat-body:#131315;--mat-shine:#2b2c30;--mat-shade:#0a0a0b;--mat-edge:#8c8e92}
.iso[data-theme="light"] [data-mat="rubber"],:root[data-theme="light"] .iso:not([data-theme]) [data-mat="rubber"]{--anatomy-paper:#2a2b2e;--anatomy-face:#34363a;--anatomy-top:#46484d;--anatomy-shade-0:#1b1c1e;--anatomy-shade-1:#222326;--anatomy-shade-2:#2a2b2e;--anatomy-shade-3:#34363a;--anatomy-lit-top:#55575c;--anatomy-lit-shade:#2f3134;--anatomy-hi:#070708;--anatomy-mid:#111214;--anatomy-lo:#18191b;--anatomy-faint:#1f2023;--anatomy-dot:#6a6c70;--anatomy-lit:#c2410c;--mat-body:#27282b;--mat-shine:#5b5d62;--mat-shade:#121314;--mat-edge:#050506}
[data-mat="brass"]{--anatomy-paper:#3d3017;--anatomy-face:#49391c;--anatomy-top:#574523;--anatomy-shade-0:#2a210f;--anatomy-shade-1:#332813;--anatomy-shade-2:#3d3017;--anatomy-shade-3:#49391c;--anatomy-lit-top:#66522b;--anatomy-lit-shade:#45371b;--anatomy-hi:#e9cf8a;--anatomy-mid:#8e7438;--anatomy-lo:#5e4c25;--anatomy-faint:#44371c;--anatomy-dot:#e9cf8a;--anatomy-lit:#f0742f;--mat-body:#433419;--mat-shine:#8a6f36;--mat-shade:#21190b;--mat-edge:#e9cf8a}
.iso[data-theme="light"] [data-mat="brass"],:root[data-theme="light"] .iso:not([data-theme]) [data-mat="brass"]{--anatomy-paper:#bd9646;--anatomy-face:#d2ad5b;--anatomy-top:#e6c87e;--anatomy-shade-0:#8a6a2c;--anatomy-shade-1:#a47f38;--anatomy-shade-2:#bd9646;--anatomy-shade-3:#d2ad5b;--anatomy-lit-top:#f0d796;--anatomy-lit-shade:#c8a252;--anatomy-hi:#3f2e0e;--anatomy-mid:#765a24;--anatomy-lo:#9a7a3c;--anatomy-faint:#b08c46;--anatomy-dot:#3a2a0c;--anatomy-lit:#c2410c;--mat-body:#b8913f;--mat-shine:#efd795;--mat-shade:#7d5f26;--mat-edge:#3f2e0e}
[data-mat="copper"]{--anatomy-paper:#3d1f13;--anatomy-face:#492617;--anatomy-top:#582e1c;--anatomy-shade-0:#2a160d;--anatomy-shade-1:#331a10;--anatomy-shade-2:#3d1f13;--anatomy-shade-3:#492617;--anatomy-lit-top:#673722;--anatomy-lit-shade:#432215;--anatomy-hi:#eaa985;--anatomy-mid:#8f5236;--anatomy-lo:#5f3624;--anatomy-faint:#45271a;--anatomy-dot:#eaa985;--anatomy-lit:#f0742f;--mat-body:#42221a;--mat-shine:#8a4c31;--mat-shade:#1f0f08;--mat-edge:#eaa985}
.iso[data-theme="light"] [data-mat="copper"],:root[data-theme="light"] .iso:not([data-theme]) [data-mat="copper"]{--anatomy-paper:#b3633e;--anatomy-face:#c9784f;--anatomy-top:#df9670;--anatomy-shade-0:#7c4128;--anatomy-shade-1:#9a5132;--anatomy-shade-2:#b3633e;--anatomy-shade-3:#c9784f;--anatomy-lit-top:#eaa985;--anatomy-lit-shade:#be6d46;--anatomy-hi:#3a1a0c;--anatomy-mid:#6e3820;--anatomy-lo:#925037;--anatomy-faint:#a65d3f;--anatomy-dot:#3a1a0c;--anatomy-lit:#c2410c;--mat-body:#ad5f3b;--mat-shine:#f0b896;--mat-shade:#6e3720;--mat-edge:#3a1a0c}
[data-mat] .tb-body{fill:var(--mat-body)}
[data-mat] .tb-shine{fill:var(--mat-shine)}
[data-mat] .tb-shade{fill:var(--mat-shade)}
[data-mat] .tb-edge{stroke:var(--mat-edge)}
.iso-solid[data-lit]>.iso-edge{stroke:#f0742f;stroke-width:.95px}
.iso[data-theme="light"] .iso-solid[data-lit]>.iso-edge{stroke:#c2410c;stroke-width:.95px}
</style>`;

function stripInlineStyle(svg) {
  if (!svg) {
    return "";
  }
  return String(svg).replace(/ style="[^"]*"/g, "");
}

function round3(value) {
  const rounded = Math.round(value * 1000) / 1000;
  return rounded === 0 ? 0 : rounded;
}

function round4(value) {
  const rounded = Math.round(value * 10000) / 10000;
  return rounded === 0 ? 0 : rounded;
}

function animBasisOf(F, P) {
  const [cx, cy] = k.iso(F.o, P);
  const pu = k.iso(G.add3(F.o, F.u), P);
  const pv = k.iso(G.add3(F.o, F.v), P);
  const ux = round4(pu[0] - cx);
  const uy = round4(pu[1] - cy);
  const vx = round4(pv[0] - cx);
  const vy = round4(pv[1] - cy);
  return {
    cx: round3(cx),
    cy: round3(cy),
    ux,
    uy,
    vx,
    vy,
    basis: `${ux},${uy},${vx},${vy}`
  };
}

function animVectorOf(delta3, P) {
  const origin = k.iso([0, 0, 0], P);
  const moved = k.iso(delta3, P);
  return [round3(moved[0] - origin[0]), round3(moved[1] - origin[1])];
}

function normalizeInner(inner) {
  if (!inner) {
    return "";
  }
  const trimmed = String(inner).trim();
  if (!trimmed) {
    return "";
  }
  if (trimmed.startsWith("<")) {
    return trimmed;
  }
  return k.lineSvg(trimmed, { tone: "faint" });
}

function vertFrame(x, y) {
  return G.frameOf([x, y, 0], [0, 0, 1], [1, 0, 0], [0, 1, 0]);
}

function createCityProjection() {
  return k.fitProjection(
    k.boxCorners(BOARD, -FOOT_H, 118),
    CITY_WIDTH,
    CITY_HEIGHT,
    {
      pad: 20,
      headroom: 10,
      azimuth: CITY_CAM.azimuth,
      elevation: CITY_CAM.elevation
    }
  );
}

function registerShapes(R, shapes, itemId, explicitOwner) {
  return (shapes ?? []).map((shape, idx) => {
    if (!shape.name) {
      shape.name = shapes.length > 1 ? `${itemId}.${idx}` : itemId;
    }
    if (!shape.owner) {
      shape.owner = explicitOwner ?? itemId;
    }
    if (shape.kind !== "tube" && !R.solids.includes(shape)) {
      R.solid(shape);
    }
    return shape;
  });
}

function createMonumentBuilder(id, givenP) {
  const plot = PLOTS[id];
  if (!plot) {
    throw new Error(`Unknown HardwareRepoId plot: ${id}`);
  }

  const P = givenP ?? createCityProjection();
  const R = A.recorder(P);
  let recessSeq = 0;

  function world([lx, ly, lz = 0]) {
    return [plot.x + lx, plot.y + ly, PAD_Z + lz];
  }

  function at(localPt) {
    return k.iso(world(localPt), P);
  }

  function localFrame(origin, axis, up) {
    const o = world(origin);
    const a = G.unit3(axis);
    if (up) {
      const crossed = G.cross3(up, a);
      if (G.len3(crossed) > 1e-6) {
        const u = G.unit3(crossed);
        const v = G.unit3(G.cross3(a, u));
        return G.frameOf(o, a, u, v);
      }
    }
    return G.frameAlong(o, a);
  }

  function anim(svg, spec) {
    const cleaned = stripInlineStyle(svg);
    if (!spec || !cleaned) {
      return cleaned;
    }
    const kind = spec.kind;
    if (kind === "spin" || kind === "osc") {
      const baseFrame =
        spec.frame ??
        localFrame(
          spec.origin ?? [0, 0, 0],
          spec.axis ?? [0, 0, 1],
          spec.up
        );
      const shift = spec.s ?? 0;
      const F =
        shift !== 0
          ? { ...baseFrame, o: G.add3(baseFrame.o, G.mul3(baseFrame.a, shift)) }
          : baseFrame;
      const { cx, cy, basis } = animBasisOf(F, P);
      const speed = spec.speed ?? 2.4;
      const phase = spec.phase ?? 0;
      const ampAttr = kind === "osc" ? ` data-amp="${spec.amp ?? 0.45}"` : "";
      return `<g class="kx-city-anim" data-anim="${kind}" data-cx="${cx}" data-cy="${cy}" data-basis="${basis}" data-speed="${speed}"${ampAttr} data-phase="${phase}">${cleaned}</g>`;
    }
    if (kind === "slide") {
      const [sdx, sdy] = animVectorOf(spec.delta ?? [0, 0, 0], P);
      const speed = spec.speed ?? 1.0;
      const phase = spec.phase ?? 0;
      const mode = spec.mode ?? "pingpong";
      return `<g class="kx-city-anim" data-anim="slide" data-dx="${sdx}" data-dy="${sdy}" data-speed="${speed}" data-phase="${phase}" data-mode="${mode}">${cleaned}</g>`;
    }
    if (kind === "pulse" || kind === "blink") {
      const speed = spec.speed ?? 1.6;
      const phase = spec.phase ?? 0;
      return `<g class="kx-city-anim" data-anim="${kind}" data-speed="${speed}" data-phase="${phase}">${cleaned}</g>`;
    }
    if (kind === "flow") {
      const speed = spec.speed ?? 1.6;
      const phase = spec.phase ?? 0;
      return `<g class="kx-city-anim kx-city-flow" data-anim="flow" data-flow="" data-speed="${speed}" data-phase="${phase}">${cleaned}</g>`;
    }
    return cleaned;
  }

  function putWorld({
    name,
    worldAt,
    mat,
    svg,
    shapes = [],
    bias = 0,
    route,
    chunk,
    owner,
    anim: animSpec
  }) {
    const itemId = R.nameFor(name);
    const cleaned = stripInlineStyle(svg);
    const wrapped = mat ? `<g data-mat="${mat}">${cleaned}</g>` : cleaned;
    const finalSvg = animSpec ? anim(wrapped, animSpec) : wrapped;
    const tagged = registerShapes(R, shapes, itemId, owner);

    R.put({
      name: itemId,
      at: worldAt,
      bias,
      svg: finalSvg,
      shapes: tagged,
      route,
      chunk
    });

    return itemId;
  }

  function put({
    name,
    at: localAt,
    mat,
    svg,
    shapes = [],
    bias = 0,
    route,
    chunk,
    owner,
    anim: animSpec
  }) {
    const worldAt = localAt ? world(localAt) : [plot.x, plot.y, PAD_Z];
    return putWorld({
      name,
      worldAt,
      mat,
      svg,
      shapes,
      bias,
      route,
      chunk,
      owner,
      anim: animSpec
    });
  }

  const padPlan = {
    x: plot.x - 34,
    y: plot.y - 30,
    w: 68,
    d: 60,
    r: 3.5
  };
  const padPaths = k.slabOf(padPlan, BOARD_Z, PAD_Z - BOARD_Z, P, 6, 0.45);
  const padSeam = k.lineSvg(k.sideSeam(padPlan, BOARD_Z + 1.15, P, 6), {
    tone: "faint"
  });
  const padGoldEdge = `<g data-mat="gold">${k.lineSvg(
    k.planOutline(k.insetPlan(padPlan, 2.0), PAD_Z, P, 5),
    { tone: "mid" }
  )}</g>`;
  const padScrews = k.corners(padPlan, 3.8);
  const padScrewRings = k.lineSvg(
    padScrews.map(([sx, sy]) => k.ring(sx, sy, 1.35, PAD_Z, P, 16)).join(""),
    { tone: "lo" }
  );
  const padScrewDots = k.dotsSvg(
    padScrews.map(([sx, sy]) => k.iso([sx, sy, PAD_Z], P)),
    { size: 0.45, tone: "mid" }
  );

  putWorld({
    name: `${id}.socket-pad`,
    worldAt: [plot.x, plot.y, (BOARD_Z + PAD_Z) / 2],
    mat: "pcb",
    svg:
      k.solidSvg(padPaths, {
        tone: "mid",
        inner: padSeam + padGoldEdge + padScrewRings
      }) + padScrewDots,
    shapes: [
      A.slab(
        padPlan,
        BOARD_Z,
        PAD_Z - BOARD_Z,
        {
          name: `${id}.socket-pad`,
          owner: `${id}.socket-pad`,
          ground: true
        },
        6
      )
    ]
  });

  function slab({
    name,
    plan,
    z,
    h,
    mat = "steel",
    tone = "hi",
    crease = "faint",
    lit = false,
    bevel = 0.4,
    steps = 5,
    seamZ,
    inner = "",
    extra = "",
    bias = 0,
    ground = false,
    owner,
    anim: animSpec
  }) {
    const worldPlan = {
      x: plot.x + plan.x,
      y: plot.y + plan.y,
      w: plan.w,
      d: plan.d,
      r: plan.r ?? 1.5
    };
    const wz = PAD_Z + z;
    const paths = k.slabOf(worldPlan, wz, h, P, steps, bevel);
    const seamMarkup =
      seamZ !== undefined && seamZ !== null
        ? k.lineSvg(k.sideSeam(worldPlan, PAD_Z + seamZ, P, steps), {
            tone: "faint"
          })
        : "";
    const svg =
      k.solidSvg(paths, {
        tone,
        crease,
        lit,
        inner: seamMarkup + normalizeInner(inner)
      }) + extra;

    return putWorld({
      name,
      worldAt: [
        worldPlan.x + worldPlan.w / 2,
        worldPlan.y + worldPlan.d / 2,
        wz + h / 2
      ],
      mat,
      bias,
      owner,
      anim: animSpec,
      svg,
      shapes: [
        A.slab(
          worldPlan,
          wz,
          h,
          {
            ground,
            owner
          },
          steps
        )
      ]
    });
  }

  function extrude({
    name,
    points,
    z,
    h,
    mat = "steel",
    tone = "hi",
    crease = "faint",
    lit = false,
    bevel = 0.35,
    convex = true,
    seamZ,
    inner = "",
    extra = "",
    bias = 0,
    ground = false,
    owner,
    anim: animSpec
  }) {
    const worldRing = points.map(([lx, ly]) => [plot.x + lx, plot.y + ly]);
    const wz = PAD_Z + z;
    const paths = k.extrude(worldRing, wz, h, P, { convex, bevel });
    const seamMarkup =
      seamZ !== undefined && seamZ !== null
        ? k.lineSvg(k.ringSeam(worldRing, PAD_Z + seamZ, P), { tone: "faint" })
        : "";
    const xs = worldRing.map(([wx]) => wx);
    const ys = worldRing.map(([, wy]) => wy);
    const cx = (Math.min(...xs) + Math.max(...xs)) / 2;
    const cy = (Math.min(...ys) + Math.max(...ys)) / 2;
    const svg =
      k.solidSvg(paths, {
        tone,
        crease,
        lit,
        inner: seamMarkup + normalizeInner(inner)
      }) + extra;

    return putWorld({
      name,
      worldAt: [cx, cy, wz + h / 2],
      mat,
      bias,
      owner,
      anim: animSpec,
      svg,
      shapes: [
        A.extruded(worldRing, wz, h, {
          ground,
          owner
        })
      ]
    });
  }

  function disc({
    name,
    cx,
    cy,
    z0,
    z1,
    z,
    h,
    r,
    mat = "steel",
    tone = "hi",
    crease = "faint",
    lit = false,
    bevel = 0.22,
    steps,
    inner = "",
    extra = "",
    bias = 0,
    ground = false,
    owner,
    anim: animSpec
  }) {
    const rawZ0 = z0 !== undefined ? z0 : z;
    const rawZ1 = z1 !== undefined ? z1 : rawZ0 + h;
    const loZ = Math.min(rawZ0, rawZ1);
    const hiZ = Math.max(rawZ0, rawZ1);
    const wx = plot.x + cx;
    const wy = plot.y + cy;
    const wz0 = PAD_Z + loZ;
    const wz1 = PAD_Z + hiZ;
    const F = vertFrame(wx, wy);
    const discOpts = steps !== undefined ? { bevel, steps } : { bevel };
    const paths = G.disc(wz0, wz1, r, F, P, discOpts);
    const svg =
      k.solidSvg(paths, {
        tone,
        crease,
        lit,
        inner: normalizeInner(inner)
      }) + extra;

    return putWorld({
      name,
      worldAt: [wx, wy, (wz0 + wz1) / 2],
      mat,
      bias,
      owner,
      anim: animSpec,
      svg,
      shapes: [
        A.disc(F, wz0, wz1, r, {
          ground,
          owner
        })
      ]
    });
  }

  function lathe({
    name,
    frame,
    profile,
    mat = "steel",
    tone = "hi",
    crease = "faint",
    lit = false,
    bevel = 0,
    steps,
    smooth,
    rims,
    hole,
    fill,
    closed = true,
    inner = "",
    extra = "",
    bias = 0,
    ground = false,
    owner,
    anim: animSpec
  }) {
    const opts = { bevel };
    if (steps !== undefined) {
      opts.steps = steps;
    }
    if (smooth !== undefined) {
      opts.smooth = smooth;
    }
    if (rims !== undefined) {
      opts.rims = rims;
    }
    if (hole !== undefined) {
      opts.hole = hole;
    }
    if (fill !== undefined) {
      opts.fill = fill;
    }

    const paths = closed
      ? G.solidOf(profile, frame, P, opts)
      : G.lathe(profile, frame, P, opts);

    const hasSmoothVertex = profile.some((pt) => Boolean(pt[2]));
    const isSmooth =
      smooth === undefined || smooth === "auto"
        ? hasSmoothVertex
        : Boolean(smooth);
    const hasSlope =
      typeof smooth === "object" && smooth !== null && Boolean(smooth.slope);
    const radiusFn =
      typeof smooth === "object" && smooth !== null && smooth.radius
        ? smooth.radius
        : undefined;
    const curve = isSmooth && !hasSlope ? profile : undefined;

    const shapeMeta = {
      ground,
      owner,
      ...(radiusFn ? { radius: radiusFn } : {}),
      ...(curve ? { curve } : {})
    };
    const shape = closed
      ? A.solid(frame, profile, shapeMeta)
      : A.lathe(frame, profile, shapeMeta);

    const midS = (profile[0][0] + profile[profile.length - 1][0]) / 2;
    const worldAt = G.add3(frame.o, G.mul3(frame.a, midS));
    const svg =
      k.solidSvg(paths, {
        tone,
        crease,
        lit,
        inner: normalizeInner(inner)
      }) + extra;

    return putWorld({
      name,
      worldAt,
      mat,
      bias,
      owner,
      anim: animSpec,
      svg,
      shapes: [shape]
    });
  }

  function tube({
    name,
    waypoints,
    r = 1.1,
    bend = 2.8,
    flanges = [true, true],
    flangeR = 1.8,
    flangeL = 1.0,
    mat = "gunmetal",
    flangeMat = "chrome",
    tone = "hi",
    rings = null,
    maxLength = 18,
    spacing = 1.3,
    caps = true,
    limp = false,
    ends = [true, true],
    free = [false, false],
    touch,
    bundle,
    owner,
    anim: animSpec
  }) {
    const itemId = R.nameFor(name);
    const routeOwner = owner ?? itemId;
    const [hasF0, hasF1] = Array.isArray(flanges)
      ? [Boolean(flanges[0]), Boolean(flanges[1])]
      : [Boolean(flanges), Boolean(flanges)];
    const moveWithFlanges =
      animSpec &&
      (animSpec.kind === "slide" ||
        animSpec.kind === "spin" ||
        animSpec.kind === "osc")
        ? animSpec
        : undefined;
    const worldPts = waypoints.map((pt) => world(pt));
    const line =
      worldPts.length > 2
        ? G.fillet(worldPts, Math.max(bend, r * 2.4), 9, { P, tube: r })
        : worldPts;
    const total = G.pathLength(line);
    const gaps = [];
    if (hasF0) {
      gaps.push([0, flangeL]);
    }
    if (hasF1) {
      gaps.push([Math.max(0, total - flangeL), total]);
    }
    const rims = [hasF0 ? flangeR : r, hasF1 ? flangeR : r];

    R.route(itemId, line, r, {
      owner: routeOwner,
      touch,
      bundle,
      limp,
      gaps,
      ends,
      rims,
      free
    });

    if (hasF0) {
      const t0 = G.tangentAlong(line, 0);
      const c0 = G.add3(G.pointAlong(line, 0), G.mul3(t0, flangeL / 2));
      const F0 = G.frameAlong(c0, t0);
      putWorld({
        name: `${itemId}.f0`,
        worldAt: c0,
        mat: flangeMat,
        owner: routeOwner,
        anim: moveWithFlanges,
        svg: k.solidSvg(
          G.disc(-flangeL / 2, flangeL / 2, flangeR, F0, P, { bevel: 0.16 }),
          { tone: "mid" }
        ),
        shapes: [
          A.disc(F0, -flangeL / 2, flangeL / 2, flangeR, {
            name: `${itemId}.f0`,
            owner: routeOwner
          })
        ]
      });
    }

    if (hasF1) {
      const t1 = G.tangentAlong(line, total);
      const c1 = G.add3(G.pointAlong(line, total), G.mul3(t1, -flangeL / 2));
      const F1 = G.frameAlong(c1, t1);
      putWorld({
        name: `${itemId}.f1`,
        worldAt: c1,
        mat: flangeMat,
        owner: routeOwner,
        anim: moveWithFlanges,
        svg: k.solidSvg(
          G.disc(-flangeL / 2, flangeL / 2, flangeR, F1, P, { bevel: 0.16 }),
          { tone: "mid" }
        ),
        shapes: [
          A.disc(F1, -flangeL / 2, flangeL / 2, flangeR, {
            name: `${itemId}.f1`,
            owner: routeOwner
          })
        ]
      });
    }

    const pieces = T.tubePieces(line, r, P, {
      gaps,
      maxLength,
      spacing,
      caps,
      ...(rings ? { rings } : {})
    });

    pieces.forEach((pc, idx) => {
      putWorld({
        name: `${itemId}.c.${idx}`,
        worldAt: pc.mid,
        mat,
        route: itemId,
        chunk: idx,
        owner: routeOwner,
        anim: animSpec,
        svg: T.tubeSvg(pc, { tone }),
        shapes: [
          A.tube(pc.points, pc.radii, {
            name: `${itemId}.c.${idx}`,
            owner: routeOwner
          })
        ]
      });
    });

    return itemId;
  }

  function faceMatrix(faceCoord, face = "front") {
    if (face === "right") {
      return k.sideMatrix([plot.x + faceCoord, plot.y], PAD_Z, P, "right");
    }
    return k.sideMatrix([plot.x, plot.y + faceCoord], PAD_Z, P, "left");
  }

  function recess({
    clipId,
    x0,
    x1,
    z0,
    z1,
    r = 2,
    depth = 2.4,
    faceY,
    faceX,
    face = "front",
    backClass = "kx-city-well",
    backSvg = "",
    insideSvg = ""
  }) {
    const rawId = clipId || `recess-${++recessSeq}`;
    const cid = rawId.startsWith(`${id}-`) ? rawId : `${id}-${rawId}`;
    const loU = Math.min(x0, x1);
    const hiU = Math.max(x0, x1);
    const loZ = Math.min(z0, z1);
    const hiZ = Math.max(z0, z1);
    const ring = k.roundedPlan(
      { x: loU, y: loZ, w: hiU - loU, d: hiZ - loZ, r },
      6
    );
    const cu = (loU + hiU) / 2;
    const cz = (loZ + hiZ) / 2;
    const V = G.viewOf(P);
    const isRight = face === "right";
    const coord = isRight ? (faceX ?? faceY ?? 0) : (faceY ?? faceX ?? 0);

    function pointOnWall(u, z, inset) {
      if (isRight) {
        return at([coord - inset, u, z]);
      }
      return at([u, coord - inset, z]);
    }

    const tops = [];
    const sides = [[], [], [], []];

    ring.forEach(([au, az], idx) => {
      const [bu, bz] = ring[(idx + 1) % ring.length];
      const segLen = Math.hypot(bu - au, bz - az) || 1;
      let nu = (bz - az) / segLen;
      let nz = -(bu - au) / segLen;
      if (nu * (cu - (au + bu) / 2) + nz * (cz - (az + bz) / 2) < 0) {
        nu = -nu;
        nz = -nz;
      }
      const normal3 = isRight ? [0, nu, nz] : [nu, 0, nz];
      if (G.dot3(normal3, V) <= -0.04) {
        return;
      }
      const quad = k.pathOf(
        [
          pointOnWall(au, az, 0),
          pointOnWall(bu, bz, 0),
          pointOnWall(bu, bz, depth),
          pointOnWall(au, az, depth)
        ],
        true
      );
      if (nz >= Math.abs(nu) * 0.82) {
        tops.push(quad);
      } else {
        const shade = Math.min(3, Math.max(0, G.toneOf(normal3, P)));
        sides[shade].push(quad);
      }
    });

    const frontOutline = k.pathOf(
      ring.map(([u, z]) => pointOnWall(u, z, 0)),
      true
    );
    const backOutline = k.pathOf(
      ring.map(([u, z]) => pointOnWall(u, z, depth)),
      true
    );
    const backPlaneGroup = backSvg
      ? `<g transform="${faceMatrix(coord - depth, face)}">${backSvg}</g>`
      : "";
    const resolvedInside =
      clipId && cid !== clipId && insideSvg.includes(`url(#${clipId})`)
        ? insideSvg.replaceAll(`url(#${clipId})`, `url(#${cid})`)
        : insideSvg;

    return stripInlineStyle(
      [
        `<clipPath id="${cid}"><path d="${frontOutline}"/></clipPath>`,
        `<g clip-path="url(#${cid})">`,
        tops.length ? `<path class="iso-top" d="${tops.join("")}"/>` : "",
        ...sides.map((d, shade) =>
          d.length
            ? `<path class="iso-shade" data-shade="${shade}" d="${d.join("")}"/>`
            : ""
        ),
        `<path class="${backClass}" d="${backOutline}"/>`,
        backPlaneGroup,
        `<path class="iso-line" data-tone="faint" d="${backOutline}"/>`,
        resolvedInside,
        `</g>`,
        `<path class="iso-line" data-tone="lo" d="${frontOutline}"/>`
      ].join("")
    );
  }

  function finalize({ audit = false, auditOptions = {} } = {}) {
    A.settle(R, P);
    const shouldAudit =
      typeof audit === "object" && audit !== null
        ? Boolean(audit.audit)
        : Boolean(audit);
    if (shouldAudit) {
      console.log(`--- auditing monument ${id} ---`);
      A.auditOrExit(R, P, { argv: ["--audit"], ...auditOptions });
    }

    const padHalo = `<path class="iso-halo" d="${k.haloOf(
      padPlan,
      BOARD_Z,
      PAD_Z - BOARD_Z,
      P
    )}"/>`;
    const sortedItems = R.settled.items
      .slice()
      .sort((a, b) => a.key - b.key)
      .map((item) => item.svg)
      .join("");
    const svg = stripInlineStyle(padHalo + sortedItems);
    const rawFocus = k.iso([plot.x, plot.y, PAD_Z + 26], P);
    const focusScreen = [
      Math.round(rawFocus[0] * 100) / 100,
      Math.round(rawFocus[1] * 100) / 100
    ];
    const depthKey =
      Math.round(k.depthOf([plot.x, plot.y, PAD_Z], P) * 1000) / 1000;

    return {
      id,
      order: plot.order,
      plotCenter: [plot.x, plot.y, PAD_Z],
      focusScreen,
      depthKey,
      partCount: R.items.length,
      svg
    };
  }

  return {
    P,
    R,
    plot,
    world,
    at,
    anim,
    put,
    slab,
    extrude,
    disc,
    localFrame,
    lathe,
    tube,
    faceMatrix,
    recess,
    finalize
  };
}

function offsetPolyline2D(points, offset) {
  if (Math.abs(offset) < 1e-6 || points.length < 2) {
    return points.map(([x, y]) => [x, y]);
  }
  const normals = [];
  for (let i = 0; i < points.length - 1; i++) {
    const dx = points[i + 1][0] - points[i][0];
    const dy = points[i + 1][1] - points[i][1];
    const len = Math.hypot(dx, dy) || 1;
    normals.push([-dy / len, dx / len]);
  }
  return points.map(([x, y], idx) => {
    if (idx === 0) {
      return [x + normals[0][0] * offset, y + normals[0][1] * offset];
    }
    if (idx === points.length - 1) {
      const last = normals[normals.length - 1];
      return [x + last[0] * offset, y + last[1] * offset];
    }
    const n0 = normals[idx - 1];
    const n1 = normals[idx];
    const mx = n0[0] + n1[0];
    const my = n0[1] + n1[1];
    const mLen = Math.hypot(mx, my);
    if (mLen < 1e-6) {
      return [x + n0[0] * offset, y + n0[1] * offset];
    }
    const ux = mx / mLen;
    const uy = my / mLen;
    const denom = Math.max(0.45, ux * n0[0] + uy * n0[1]);
    const scale = offset / denom;
    return [x + ux * scale, y + uy * scale];
  });
}

function buildBusTraces(P) {
  const busZ = BOARD_Z;
  const entries = PLOT_CENTERS.map(([id, , , order]) => {
    const centerPts = BUS_ROUTES_2D[id];
    const leftPts = offsetPolyline2D(centerPts, -1.65);
    const rightPts = offsetPolyline2D(centerPts, 1.65);

    const mainD = k.onTop(centerPts, busZ, P, false);
    const pairD =
      k.onTop(leftPts, busZ, P, false) + k.onTop(rightPts, busZ, P, false);

    const terminalCenter = [
      k.iso([centerPts[0][0], centerPts[0][1], busZ], P),
      k.iso(
        [
          centerPts[centerPts.length - 1][0],
          centerPts[centerPts.length - 1][1],
          busZ
        ],
        P
      )
    ];
    const terminalPairs = [
      k.iso([leftPts[0][0], leftPts[0][1], busZ], P),
      k.iso(
        [leftPts[leftPts.length - 1][0], leftPts[leftPts.length - 1][1], busZ],
        P
      ),
      k.iso([rightPts[0][0], rightPts[0][1], busZ], P),
      k.iso(
        [
          rightPts[rightPts.length - 1][0],
          rightPts[rightPts.length - 1][1],
          busZ
        ],
        P
      )
    ];

    const traceSvg = stripInlineStyle(
      `<g class="kx-city-bus-group" data-bus="${id}" data-mat="gold">` +
        k.lineSvg(pairD, {
          tone: "faint",
          className: "kx-city-bus kx-city-bus-pair"
        }) +
        k.lineSvg(mainD, {
          tone: "mid",
          className: "kx-city-bus kx-city-bus-main"
        }) +
        `<path class="iso-line kx-city-bus-flow" data-tone="lit" data-flow="" d="${mainD}"/>` +
        k.dotsSvg(terminalPairs, { size: 0.62, tone: "mid" }) +
        k.dotsSvg(terminalCenter, { size: 0.82, tone: "hi" }) +
        `</g>`
    );

    return {
      id,
      order,
      d: mainD,
      pairD,
      points: centerPts,
      svg: traceSvg
    };
  });

  return entries;
}

function buildCityBase(givenP, { audit = false, auditOptions = {} } = {}) {
  const P = givenP ?? createCityProjection();
  const R = A.recorder(P);

  function at(pt) {
    return k.iso(pt, P);
  }

  function put({ name, worldAt, mat, svg, shapes = [], bias = 0, owner }) {
    const itemId = R.nameFor(name);
    const cleaned = stripInlineStyle(svg);
    const wrapped = mat ? `<g data-mat="${mat}">${cleaned}</g>` : cleaned;
    const tagged = registerShapes(R, shapes, itemId, owner);

    R.put({
      name: itemId,
      at: worldAt,
      bias,
      svg: wrapped,
      shapes: tagged
    });

    return itemId;
  }

  function baseSlab({
    name,
    plan,
    z,
    h,
    mat = "gunmetal",
    tone = "mid",
    crease = "faint",
    lit = false,
    bevel = 0.4,
    steps = 6,
    seamZ,
    inner = "",
    extra = "",
    bias = 0,
    ground = false,
    owner
  }) {
    const paths = k.slabOf(plan, z, h, P, steps, bevel);
    const seamMarkup =
      seamZ !== undefined && seamZ !== null
        ? k.lineSvg(k.sideSeam(plan, seamZ, P, steps), { tone: "faint" })
        : "";
    const svg =
      k.solidSvg(paths, {
        tone,
        crease,
        lit,
        inner: seamMarkup + normalizeInner(inner)
      }) + extra;

    return put({
      name,
      worldAt: [plan.x + plan.w / 2, plan.y + plan.d / 2, z + h / 2],
      mat,
      bias,
      owner,
      svg,
      shapes: [A.slab(plan, z, h, { ground, owner }, steps)]
    });
  }

  function baseDisc({
    name,
    cx,
    cy,
    z0,
    z1,
    r,
    mat = "steel",
    tone = "mid",
    crease = "faint",
    lit = false,
    bevel = 0.22,
    steps,
    inner = "",
    extra = "",
    bias = 0,
    ground = false,
    owner
  }) {
    const F = vertFrame(cx, cy);
    const opts = steps !== undefined ? { bevel, steps } : { bevel };
    const paths = G.disc(z0, z1, r, F, P, opts);
    const svg =
      k.solidSvg(paths, {
        tone,
        crease,
        lit,
        inner: normalizeInner(inner)
      }) + extra;

    return put({
      name,
      worldAt: [cx, cy, (z0 + z1) / 2],
      mat,
      bias,
      owner,
      svg,
      shapes: [A.disc(F, z0, z1, r, { ground, owner })]
    });
  }

  const footPositions = [
    ...k.corners(BOARD, 20),
    [0, BOARD.y + 18],
    [0, BOARD.y + BOARD.d - 18],
    [BOARD.x + 18, 0],
    [BOARD.x + BOARD.w - 18, 0]
  ];

  footPositions.forEach(([fx, fy], idx) => {
    baseDisc({
      name: `base.foot.pad.${idx}`,
      cx: fx,
      cy: fy,
      z0: -FOOT_H,
      z1: -FOOT_H + 1.8,
      r: 8.6,
      mat: "rubber",
      tone: "lo",
      bevel: 0.25,
      ground: true
    });

    baseDisc({
      name: `base.foot.stem.${idx}`,
      cx: fx,
      cy: fy,
      z0: -FOOT_H + 1.8,
      z1: BOARD_Z0,
      r: 6.0,
      mat: "steel",
      tone: "mid",
      bevel: 0.18,
      ground: true,
      inner: k.lineSvg(k.sideArc(fx, fy, 6.0, -1.6, P, 24), { tone: "faint" })
    });
  });

  const subFramePlan = k.insetPlan(BOARD, 2.4);
  baseSlab({
    name: "base.subframe",
    plan: subFramePlan,
    z: BOARD_Z0,
    h: 3.2,
    mat: "gunmetal",
    tone: "lo",
    bevel: 0.5,
    steps: 8,
    seamZ: 1.6,
    ground: true
  });

  const standoffs = [
    ...k.corners(BOARD, 11),
    [0, -195],
    [0, 195],
    [-122, -195],
    [122, -195],
    [-122, 195],
    [122, 195],
    [-245, 78],
    [245, 78]
  ];
  const standoffOuterRings = standoffs
    .map(([sx, sy]) => k.ring(sx, sy, 2.9, BOARD_Z, P, 18))
    .join("");
  const standoffInnerRings = standoffs
    .map(([sx, sy]) => k.ring(sx, sy, 1.35, BOARD_Z, P, 14))
    .join("");
  const standoffViaDots = [];
  for (const [sx, sy] of standoffs) {
    for (let a = 0; a < 6; a++) {
      const ang = (a / 6) * Math.PI * 2;
      standoffViaDots.push(
        at([sx + Math.cos(ang) * 2.15, sy + Math.sin(ang) * 2.15, BOARD_Z])
      );
    }
  }

  const outerGuardGroove = k.planOutline(
    k.insetPlan(BOARD, 4.4),
    BOARD_Z,
    P,
    8
  );
  const innerBusPerimeter = k.planOutline(
    k.insetPlan(BOARD, 7.6),
    BOARD_Z,
    P,
    8
  );

  const highwayCorridors = [
    { x: -220, y: -108, w: 438, d: 16, r: 2.0 },
    { x: -220, y: -10.5, w: 438, d: 14, r: 2.0 },
    { x: -220, y: 84, w: 438, d: 16, r: 2.0 },
    { x: -146, y: -116, w: 14, d: 224, r: 2.0 },
    { x: -54, y: -116, w: 14, d: 224, r: 2.0 },
    { x: 38, y: -116, w: 14, d: 224, r: 2.0 },
    { x: 130, y: -116, w: 14, d: 224, r: 2.0 }
  ];
  const corridorLines = highwayCorridors
    .map((corridor) => k.planOutline(corridor, BOARD_Z, P, 4))
    .join("");

  const plotFootprints = PLOT_CENTERS.map(([, px, py]) =>
    k.planOutline(
      { x: px - 35.2, y: py - 31.2, w: 70.4, d: 62.4, r: 4.2 },
      BOARD_Z,
      P,
      5
    )
  ).join("");

  baseSlab({
    name: "base.motherboard.deck",
    plan: BOARD,
    z: 3.2,
    h: BOARD_Z - 3.2,
    mat: "pcb",
    tone: "mid",
    bevel: 0.75,
    steps: 8,
    seamZ: 4.6,
    ground: true,
    inner:
      `<g data-mat="gold">${k.lineSvg(outerGuardGroove, { tone: "lo" })}</g>` +
      k.lineSvg(innerBusPerimeter, { tone: "faint" }) +
      k.lineSvg(corridorLines, { tone: "faint" }) +
      k.lineSvg(plotFootprints, { tone: "faint" }) +
      `<g data-mat="brass">${k.lineSvg(standoffOuterRings, { tone: "lo" })}${k.lineSvg(
        standoffInnerRings,
        { tone: "mid" }
      )}</g>`,
    extra: `<g data-mat="gold">${k.dotsSvg(standoffViaDots, {
      size: 0.36,
      tone: "mid"
    })}</g>`
  });

  const southRuler = { x: -218, y: 181, w: 354, d: 7.6, r: 1.2 };
  const southTicks = k.topTicks(
    southRuler.x + 6,
    southRuler.x + southRuler.w - 6,
    6,
    5,
    southRuler.y + 0.6,
    BOARD_Z + 0.75,
    [2.2, 4.4],
    P,
    "x"
  );
  baseSlab({
    name: "base.ruler.south",
    plan: southRuler,
    z: BOARD_Z,
    h: 0.75,
    mat: "steel",
    tone: "lo",
    crease: "none",
    bevel: 0,
    steps: 3,
    inner:
      k.lineSvg(southTicks.minor, { tone: "lo" }) +
      k.lineSvg(southTicks.major, { tone: "mid" })
  });

  const northRuler = { x: -214, y: -195, w: 428, d: 7.0, r: 1.2 };
  const northTicks = k.topTicks(
    northRuler.x + 6,
    northRuler.x + northRuler.w - 6,
    8,
    5,
    northRuler.y + 0.6,
    BOARD_Z + 0.75,
    [2.0, 3.8],
    P,
    "x"
  );
  baseSlab({
    name: "base.ruler.north",
    plan: northRuler,
    z: BOARD_Z,
    h: 0.75,
    mat: "gunmetal",
    tone: "lo",
    crease: "none",
    bevel: 0,
    steps: 3,
    inner:
      k.lineSvg(northTicks.minor, { tone: "lo" }) +
      k.lineSvg(northTicks.major, { tone: "mid" })
  });

  const eastRuler = { x: 234, y: -176, w: 7.6, d: 344, r: 1.2 };
  const eastTicks = k.topTicks(
    eastRuler.y + 6,
    eastRuler.y + eastRuler.d - 6,
    6,
    5,
    eastRuler.x + 0.6,
    BOARD_Z + 0.75,
    [2.2, 4.4],
    P,
    "y"
  );
  baseSlab({
    name: "base.ruler.east",
    plan: eastRuler,
    z: BOARD_Z,
    h: 0.75,
    mat: "steel",
    tone: "lo",
    crease: "none",
    bevel: 0,
    steps: 3,
    inner:
      k.lineSvg(eastTicks.minor, { tone: "lo" }) +
      k.lineSvg(eastTicks.major, { tone: "mid" })
  });

  const westRuler = { x: -244, y: 68, w: 7.0, d: 106, r: 1.2 };
  const westTicks = k.topTicks(
    westRuler.y + 6,
    westRuler.y + westRuler.d - 6,
    6,
    5,
    westRuler.x + 0.6,
    BOARD_Z + 0.75,
    [1.9, 3.6],
    P,
    "y"
  );
  baseSlab({
    name: "base.ruler.west",
    plan: westRuler,
    z: BOARD_Z,
    h: 0.75,
    mat: "gunmetal",
    tone: "lo",
    crease: "none",
    bevel: 0,
    steps: 3,
    inner:
      k.lineSvg(westTicks.minor, { tone: "lo" }) +
      k.lineSvg(westTicks.major, { tone: "mid" })
  });

  const specPlate = { x: 146, y: 179.5, w: 84, d: 11, r: 1.6 };
  const specTop = BOARD_Z + 0.85;
  const specRules = [56, 38, 46]
    .map((len, idx) =>
      k.lineOnTop(
        [specPlate.x + 6, specPlate.y + 2.8 + idx * 2.6],
        [specPlate.x + 6 + len, specPlate.y + 2.8 + idx * 2.6],
        specTop,
        P
      )
    )
    .join("");
  baseSlab({
    name: "base.spec.plate",
    plan: specPlate,
    z: BOARD_Z,
    h: 0.85,
    mat: "chrome",
    tone: "lo",
    crease: "none",
    bevel: 0,
    steps: 4,
    inner:
      k.lineSvg(k.planOutline(k.insetPlan(specPlate, 1.4), specTop, P, 3), {
        tone: "faint"
      }) + k.lineSvg(specRules, { tone: "lo", free: true }),
    extra: k.dotsSvg(
      [
        at([specPlate.x + 3.2, specPlate.y + specPlate.d / 2, specTop]),
        at([
          specPlate.x + specPlate.w - 3.2,
          specPlate.y + specPlate.d / 2,
          specTop
        ])
      ],
      { size: 0.45, tone: "mid" }
    )
  });

  const spinePlan = { x: -216, y: -5.5, w: 432, d: 4.0, r: 1.0 };
  const spineTop = BOARD_Z + 0.65;
  baseSlab({
    name: "base.silicon.spine",
    plan: spinePlan,
    z: BOARD_Z,
    h: 0.65,
    mat: "gunmetal",
    tone: "mid",
    crease: "none",
    bevel: 0,
    steps: 3,
    inner: `<g data-mat="gold">${k.lineSvg(
      k.planOutline(k.insetPlan(spinePlan, 0.9), spineTop, P, 3),
      { tone: "mid" }
    )}</g>`
  });

  baseSlab({
    name: "base.spine.term.west",
    plan: { x: -223.5, y: -7.5, w: 7.5, d: 8.0, r: 1.2 },
    z: BOARD_Z,
    h: 2.6,
    mat: "copper",
    tone: "mid",
    bevel: 0.25,
    steps: 3
  });

  baseSlab({
    name: "base.spine.term.east",
    plan: { x: 216, y: -7.5, w: 5.2, d: 8.0, r: 1.2 },
    z: BOARD_Z,
    h: 2.6,
    mat: "copper",
    tone: "mid",
    bevel: 0.25,
    steps: 3
  });

  const atxPlan = { x: -246, y: -164, w: 17.6, d: 94, r: 1.6 };
  const atxTop = BOARD_Z + 7.6;
  const atxCells = [];
  const atxPins = [];
  for (let row = 0; row < 12; row++) {
    for (let col = 0; col < 2; col++) {
      const cx = atxPlan.x + 2.2 + col * 7.2;
      const cy = atxPlan.y + 3.2 + row * 7.4;
      atxCells.push(
        k.planOutline({ x: cx, y: cy, w: 6.0, d: 6.0, r: 0.8 }, atxTop, P, 3)
      );
      atxPins.push(at([cx + 3.0, cy + 3.0, atxTop]));
    }
  }

  baseSlab({
    name: "base.atx24.shroud",
    plan: atxPlan,
    z: BOARD_Z,
    h: 7.6,
    mat: "gunmetal",
    tone: "hi",
    bevel: 0.35,
    steps: 4,
    seamZ: BOARD_Z + 3.8,
    owner: "base.atx24",
    inner: k.lineSvg(atxCells.join(""), { tone: "lo" }),
    extra: `<g data-mat="gold">${k.dotsSvg(atxPins, {
      size: 0.62,
      tone: "hi"
    })}</g>`
  });

  baseSlab({
    name: "base.atx24.latch",
    plan: { x: -228.4, y: -124, w: 2.8, d: 14, r: 0.7 },
    z: BOARD_Z,
    h: 8.4,
    mat: "steel",
    tone: "mid",
    bevel: 0.2,
    steps: 3,
    owner: "base.atx24"
  });

  const epsPlan = { x: -246, y: -58, w: 17.6, d: 33, r: 1.5 };
  const epsTop = BOARD_Z + 7.2;
  const epsCells = [];
  const epsPins = [];
  for (let row = 0; row < 4; row++) {
    for (let col = 0; col < 2; col++) {
      const cx = epsPlan.x + 2.2 + col * 7.2;
      const cy = epsPlan.y + 3.0 + row * 7.2;
      epsCells.push(
        k.planOutline({ x: cx, y: cy, w: 6.0, d: 5.8, r: 0.8 }, epsTop, P, 3)
      );
      epsPins.push(at([cx + 3.0, cy + 2.9, epsTop]));
    }
  }

  baseSlab({
    name: "base.eps8.shroud",
    plan: epsPlan,
    z: BOARD_Z,
    h: 7.2,
    mat: "gunmetal",
    tone: "mid",
    bevel: 0.32,
    steps: 4,
    seamZ: BOARD_Z + 3.6,
    owner: "base.eps8",
    inner: k.lineSvg(epsCells.join(""), { tone: "lo" }),
    extra: `<g data-mat="gold">${k.dotsSvg(epsPins, {
      size: 0.58,
      tone: "hi"
    })}</g>`
  });

  baseSlab({
    name: "base.eps8.latch",
    plan: { x: -228.4, y: -45.5, w: 2.6, d: 8, r: 0.6 },
    z: BOARD_Z,
    h: 7.9,
    mat: "steel",
    tone: "mid",
    bevel: 0.18,
    steps: 3,
    owner: "base.eps8"
  });

  const postPlan = { x: -245.5, y: 6, w: 16.5, d: 24, r: 1.4 };
  const postTop = BOARD_Z + 3.2;
  const digitA = k.planOutline(
    { x: -242.5, y: 9, w: 10.5, d: 7.5, r: 0.9 },
    postTop,
    P,
    3
  );
  const digitB = k.planOutline(
    { x: -242.5, y: 19.5, w: 10.5, d: 7.5, r: 0.9 },
    postTop,
    P,
    3
  );
  const segLoopA =
    k.planOutline({ x: -240.6, y: 10.6, w: 3.1, d: 4.3, r: 0.4 }, postTop, P, 2) +
    k.planOutline({ x: -237.1, y: 10.6, w: 3.1, d: 4.3, r: 0.4 }, postTop, P, 2);
  const segLoopB =
    k.planOutline({ x: -240.6, y: 21.1, w: 3.1, d: 4.3, r: 0.4 }, postTop, P, 2) +
    k.planOutline({ x: -237.1, y: 21.1, w: 3.1, d: 4.3, r: 0.4 }, postTop, P, 2);
  baseSlab({
    name: "base.post.debug",
    plan: postPlan,
    z: BOARD_Z,
    h: 3.2,
    mat: "gunmetal",
    tone: "mid",
    bevel: 0.25,
    steps: 3,
    inner:
      k.lineSvg(digitA + digitB, { tone: "lo" }) +
      k.lineSvg(segLoopA + segLoopB, { tone: "hi" })
  });

  const pwrBase = { x: -244.5, y: 38, w: 14.5, d: 14.5, r: 2.0 };
  baseSlab({
    name: "base.pwr.housing",
    plan: pwrBase,
    z: BOARD_Z,
    h: 2.2,
    mat: "steel",
    tone: "mid",
    bevel: 0.22,
    steps: 4,
    owner: "base.pwr"
  });

  baseDisc({
    name: "base.pwr.plunger",
    cx: -237.25,
    cy: 45.25,
    z0: BOARD_Z + 2.2,
    z1: BOARD_Z + 4.3,
    r: 4.5,
    mat: "chrome",
    tone: "hi",
    lit: true,
    bevel: 0.22,
    owner: "base.pwr",
    inner: k.lineSvg(k.ring(-237.25, 45.25, 2.3, BOARD_Z + 4.3, P, 18), {
      tone: "mid"
    })
  });

  const cmosX = -24;
  const cmosY = 135;
  baseDisc({
    name: "base.cmos.socket",
    cx: cmosX,
    cy: cmosY,
    z0: BOARD_Z,
    z1: BOARD_Z + 2.3,
    r: 15.0,
    mat: "rubber",
    tone: "mid",
    bevel: 0.35,
    owner: "base.cmos",
    inner: k.lineSvg(k.ring(cmosX, cmosY, 13.1, BOARD_Z + 2.3, P, 36), {
      tone: "lo"
    })
  });

  const cellTop = BOARD_Z + 5.2;
  const plusCross =
    k.lineOnTop([cmosX - 2.6, cmosY], [cmosX + 2.6, cmosY], cellTop, P) +
    k.lineOnTop([cmosX, cmosY - 2.6], [cmosX, cmosY + 2.6], cellTop, P);
  const cellStamp =
    k.lineOnTop([cmosX - 5.5, cmosY + 5.0], [cmosX + 5.5, cmosY + 5.0], cellTop, P) +
    k.lineOnTop([cmosX - 3.8, cmosY - 5.6], [cmosX + 3.8, cmosY - 5.6], cellTop, P);

  baseDisc({
    name: "base.cmos.cr2032",
    cx: cmosX,
    cy: cmosY,
    z0: BOARD_Z + 2.3,
    z1: cellTop,
    r: 12.4,
    mat: "chrome",
    tone: "hi",
    bevel: 0.28,
    owner: "base.cmos",
    inner:
      k.lineSvg(k.ring(cmosX, cmosY, 10.2, cellTop, P, 36), {
        tone: "faint"
      }) + k.lineSvg(plusCross + cellStamp, { tone: "lo", free: true })
  });

  baseSlab({
    name: "base.cmos.lug",
    plan: { x: cmosX + 15.0, y: cmosY - 5.2, w: 4.4, d: 10.4, r: 1.2 },
    z: BOARD_Z,
    h: 6.1,
    mat: "gunmetal",
    tone: "mid",
    bevel: 0.24,
    steps: 3,
    owner: "base.cmos"
  });

  baseSlab({
    name: "base.cmos.clip",
    plan: { x: cmosX + 8.6, y: cmosY - 2.8, w: 7.4, d: 5.6, r: 1.0 },
    z: cellTop,
    h: 0.9,
    mat: "chrome",
    tone: "hi",
    bevel: 0.16,
    steps: 3,
    owner: "base.cmos"
  });

  const xtalX = -34;
  const xtalY = 155;
  baseSlab({
    name: "base.xtal.pad",
    plan: { x: xtalX, y: xtalY, w: 20, d: 9.4, r: 4.7 },
    z: BOARD_Z,
    h: 1.1,
    mat: "rubber",
    tone: "lo",
    bevel: 0.15,
    steps: 8,
    owner: "base.xtal"
  });

  baseSlab({
    name: "base.xtal.flange",
    plan: { x: xtalX + 1.0, y: xtalY + 0.8, w: 18, d: 7.8, r: 3.9 },
    z: BOARD_Z + 1.1,
    h: 0.9,
    mat: "chrome",
    tone: "mid",
    bevel: 0.15,
    steps: 8,
    owner: "base.xtal"
  });

  const xtalCanPlan = {
    x: xtalX + 2.1,
    y: xtalY + 1.5,
    w: 15.8,
    d: 6.4,
    r: 3.2
  };
  const xtalTop = BOARD_Z + 6.4;
  const xtalMark =
    k.lineOnTop(
      [xtalCanPlan.x + 3.4, xtalCanPlan.y + 2.4],
      [xtalCanPlan.x + 12.4, xtalCanPlan.y + 2.4],
      xtalTop,
      P
    ) +
    k.lineOnTop(
      [xtalCanPlan.x + 4.4, xtalCanPlan.y + 4.1],
      [xtalCanPlan.x + 11.0, xtalCanPlan.y + 4.1],
      xtalTop,
      P
    );

  baseSlab({
    name: "base.xtal.can",
    plan: xtalCanPlan,
    z: BOARD_Z + 2.0,
    h: 4.4,
    mat: "chrome",
    tone: "hi",
    bevel: 0.34,
    steps: 8,
    owner: "base.xtal",
    inner:
      k.lineSvg(k.planOutline(k.insetPlan(xtalCanPlan, 1.1), xtalTop, P, 6), {
        tone: "faint"
      }) + k.lineSvg(xtalMark, { tone: "lo", free: true })
  });

  const pchBasePlan = { x: 89, y: 120, w: 40, d: 38, r: 2.2 };
  const pchSubTop = BOARD_Z + 1.5;
  const pchSmdDots = [
    ...k.corners(pchBasePlan, 3.0).map(([sx, sy]) => at([sx, sy, pchSubTop])),
    at([109, 122.4, pchSubTop]),
    at([109, 155.6, pchSubTop])
  ];
  baseSlab({
    name: "base.pch.substrate",
    plan: pchBasePlan,
    z: BOARD_Z,
    h: 1.5,
    mat: "pcb",
    tone: "mid",
    bevel: 0.2,
    steps: 4,
    owner: "base.pch",
    inner: `<g data-mat="gold">${k.lineSvg(
      k.planOutline(k.insetPlan(pchBasePlan, 1.6), pchSubTop, P, 4),
      { tone: "lo" }
    )}</g>`,
    extra: `<g data-mat="gold">${k.dotsSvg(pchSmdDots, {
      size: 0.45,
      tone: "hi"
    })}</g>`
  });

  const pchSinkPlan = { x: 92.5, y: 123.5, w: 33, d: 31, r: 2.0 };
  const pchSinkTop = pchSubTop + 3.0;
  baseSlab({
    name: "base.pch.heatsink",
    plan: pchSinkPlan,
    z: pchSubTop,
    h: 3.0,
    mat: "gunmetal",
    tone: "hi",
    bevel: 0.4,
    steps: 4,
    seamZ: pchSubTop + 1.5,
    owner: "base.pch",
    extra: k.dotsSvg(
      [
        at([95.2, 126.2, pchSinkTop]),
        at([122.8, 151.8, pchSinkTop])
      ],
      { size: 0.55, tone: "hi" }
    )
  });

  for (let fIdx = 0; fIdx < 5; fIdx++) {
    const finY = 125.6 + fIdx * 5.6;
    const isCenterFin = fIdx === 2;
    const finPlan = {
      x: 94.5,
      y: finY,
      w: 29,
      d: isCenterFin ? 4.4 : 3.4,
      r: 0.8
    };
    const finTop = pchSinkTop + (isCenterFin ? 2.4 : 2.0);
    const finRule = isCenterFin
      ? k.lineSvg(
          k.lineOnTop([98.5, finY + 2.2], [119.5, finY + 2.2], finTop, P),
          { tone: "lo", free: true }
        )
      : "";
    baseSlab({
      name: `base.pch.fin.${fIdx}`,
      plan: finPlan,
      z: pchSinkTop,
      h: isCenterFin ? 2.4 : 2.0,
      mat: isCenterFin ? "chrome" : "steel",
      tone: "hi",
      bevel: 0.2,
      steps: 3,
      owner: "base.pch",
      inner: finRule
    });
  }

  const vrmPockets = [-161, -115, -69, -23, 23, 69, 115, 161];
  vrmPockets.forEach((px, idx) => {
    const chokePlan = { x: px - 4.1, y: -18.4, w: 8.2, d: 8.0, r: 1.2 };
    const chokeTop = BOARD_Z + 4.8;
    const chokeMark =
      k.lineOnTop([px - 2.0, -14.8], [px + 2.0, -14.8], chokeTop, P) +
      k.lineOnTop([px - 1.4, -13.4], [px + 1.4, -13.4], chokeTop, P);

    baseSlab({
      name: `base.vrm.choke.${idx}`,
      plan: chokePlan,
      z: BOARD_Z,
      h: 4.8,
      mat: "gunmetal",
      tone: "hi",
      bevel: 0.34,
      steps: 4,
      seamZ: BOARD_Z + 2.4,
      inner:
        k.lineSvg(
          k.planOutline(k.insetPlan(chokePlan, 1.3), chokeTop, P, 3),
          { tone: "faint" }
        ) + k.lineSvg(chokeMark, { tone: "lo", free: true })
    });

    const drmosPlan = { x: px + 4.8, y: -16.8, w: 4.4, d: 4.8, r: 0.6 };
    baseSlab({
      name: `base.vrm.drmos.${idx}`,
      plan: drmosPlan,
      z: BOARD_Z,
      h: 1.6,
      mat: "rubber",
      tone: "mid",
      bevel: 0.15,
      steps: 2,
      extra: k.dotsSvg([at([px + 6.0, -15.6, BOARD_Z + 1.6])], {
        size: 0.38,
        tone: "mid"
      })
    });

    const capX = px;
    const capY = 5.8;
    const capTop = BOARD_Z + 5.2;
    const capVent =
      k.lineOnTop([capX - 1.5, capY], [capX + 1.5, capY], capTop, P) +
      k.lineOnTop([capX, capY - 1.5], [capX, capY + 1.5], capTop, P);

    baseDisc({
      name: `base.vrm.cap.${idx}`,
      cx: capX,
      cy: capY,
      z0: BOARD_Z,
      z1: capTop,
      r: 3.3,
      mat: "chrome",
      tone: "hi",
      bevel: 0.22,
      inner:
        k.lineSvg(k.ring(capX, capY, 2.1, capTop, P, 18), {
          tone: "faint"
        }) + k.lineSvg(capVent, { tone: "lo", free: true })
    });
  });

  A.settle(R, P);
  const shouldAudit =
    typeof audit === "object" && audit !== null
      ? Boolean(audit.audit)
      : Boolean(audit);
  if (shouldAudit) {
    console.log("--- auditing city motherboard baseplate ---");
    A.auditOrExit(R, P, { argv: ["--audit"], ...auditOptions });
  }

  const boardHalo = `<path class="iso-halo" d="${k.haloOf(
    BOARD,
    -FOOT_H,
    BOARD_Z + FOOT_H,
    P
  )}"/>`;
  const sortedSvg = R.settled.items
    .slice()
    .sort((a, b) => a.key - b.key)
    .map((item) => item.svg)
    .join("");
  const svg = stripInlineStyle(boardHalo + sortedSvg);

  const busTraces = buildBusTraces(P);
  const busTracesById = Object.fromEntries(
    busTraces.map((entry) => [entry.id, entry])
  );
  const busTracesSvg = busTraces.map((entry) => entry.svg).join("");

  return {
    svg,
    baseSvg: svg,
    busTraces,
    busTracesById,
    busTracesSvg,
    partCount: R.items.length,
    R
  };
}

function resolveCliOutDir(explicitOutDir) {
  if (explicitOutDir) {
    return resolve(explicitOutDir);
  }
  for (const flag of ["--out", "--html"]) {
    const idx = process.argv.indexOf(flag);
    if (idx >= 0 && process.argv[idx + 1]) {
      return resolve(process.argv[idx + 1]);
    }
  }
  return null;
}

function invokeDistrictBuilder(fn, P) {
  if (fn && typeof fn === "object" && typeof fn.svg === "string") {
    return [fn];
  }
  if (typeof fn !== "function") {
    throw new Error(`Invalid monument builder passed to auditDistrictStandalone`);
  }
  const head = Function.prototype.toString.call(fn).slice(0, 140);
  const expectsDestructuredOpts = /\(\s*[^,)]+,\s*\{/.test(head);
  const built = expectsDestructuredOpts
    ? fn(P, { audit: true })
    : fn(P, true);
  return Array.isArray(built) ? built : [built];
}

function writeStandaloneCityHtml(outPath, { title, theme, fig, readout, caption, svgBody }) {
  const svg = stripInlineStyle(
    k.figureSvg({
      width: CITY_WIDTH,
      height: CITY_HEIGHT,
      label: caption,
      body: svgBody
    })
  );
  const plate = k.plateHtml({
    fig,
    title,
    hint: "E-ATX Hardware Metropolis · Audited 3D Isometric Geometry",
    readout,
    keys: [
      { mark: "raised", label: "Grounded E-ATX motherboard & real hardware solids" },
      { mark: "lit", label: "Active signal orange hardware channel" }
    ],
    caption,
    body: svg
  });
  const html = k.pageHtml({
    title,
    theme,
    width: 1140,
    body: STANDALONE_CITY_CSS + plate
  });
  writeFileSync(outPath, html);
}

function auditDistrictStandalone(builders, outDir) {
  const P = createCityProjection();
  const list = Array.isArray(builders) ? builders : [builders];
  const monuments = list.flatMap((entry) => invokeDistrictBuilder(entry, P));

  if (process.exitCode && process.exitCode !== 0) {
    process.exit(process.exitCode);
  }

  const targetDir = resolveCliOutDir(outDir);
  if (targetDir) {
    mkdirSync(targetDir, { recursive: true });
    const base = buildCityBase(P, { audit: false });
    const sortedMonuments = monuments
      .slice()
      .sort((a, b) => a.depthKey - b.depthKey);

    for (const monument of sortedMonuments) {
      const trace = base.busTracesById[monument.id];
      const traceGroup = trace
        ? trace.svg.replace(
            `data-bus="${monument.id}"`,
            `data-bus="${monument.id}" data-lit=""`
          )
        : "";
      const singleBody =
        `<g class="kx-city-base">${base.svg}</g>` +
        `<g class="kx-city-buses">${traceGroup}</g>` +
        `<g class="kx-city-monument" data-monument="${monument.id}">${monument.svg}</g>`;

      for (const theme of ["dark", "light"]) {
        const suffix = theme === "light" ? "-light" : "";
        writeStandaloneCityHtml(
          join(targetDir, `${monument.id}${suffix}.html`),
          {
            title: `${monument.id} (${theme})`,
            theme,
            fig: `Plot ${String(monument.order).padStart(2, "0")} · ${monument.id}`,
            readout: `${monument.partCount} monument parts · ${theme}`,
            caption: `Audited isometric hardware monument for ${monument.id} seated on the Kinetix E-ATX motherboard floorplate.`,
            svgBody: singleBody
          }
        );
      }
    }

    const activeIds = new Set(sortedMonuments.map((m) => m.id));
    const districtTraces = base.busTraces
      .map((entry) =>
        activeIds.has(entry.id)
          ? entry.svg.replace(
              `data-bus="${entry.id}"`,
              `data-bus="${entry.id}" data-lit=""`
            )
          : entry.svg
      )
      .join("");
    const districtBody =
      `<g class="kx-city-base">${base.svg}</g>` +
      `<g class="kx-city-buses">${districtTraces}</g>` +
      sortedMonuments
        .map(
          (m) =>
            `<g class="kx-city-monument" data-monument="${m.id}">${m.svg}</g>`
        )
        .join("");
    const totalParts = sortedMonuments.reduce(
      (sum, m) => sum + m.partCount,
      base.partCount
    );

    for (const theme of ["dark", "light"]) {
      const suffix = theme === "light" ? "-light" : "";
      writeStandaloneCityHtml(
        join(targetDir, `district${suffix}.html`),
        {
          title: `District Assembly (${theme})`,
          theme,
          fig: `District · ${sortedMonuments.length} Monuments`,
          readout: `${totalParts} total parts · ${theme}`,
          caption: `Audited district assembly (${sortedMonuments
            .map((m) => m.id)
            .join(", ")}) on the Kinetix E-ATX motherboard baseplate.`,
          svgBody: districtBody
        }
      );
    }
  }

  return monuments;
}

export {
  A,
  BOARD,
  BOARD_Z,
  BOARD_Z0,
  CITY_CAM,
  CITY_HEIGHT,
  CITY_WIDTH,
  FOOT_H,
  G,
  PAD_Z,
  PLOTS,
  STANDALONE_CITY_CSS,
  T,
  animBasisOf,
  animVectorOf,
  auditDistrictStandalone,
  buildCityBase,
  createCityProjection,
  createMonumentBuilder,
  k,
  stripInlineStyle
};
