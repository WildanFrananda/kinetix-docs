import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import {
  CITY_HEIGHT,
  CITY_WIDTH,
  PLOTS,
  buildCityBase,
  createCityProjection,
  k
} from "./city/city_kit.mjs";
import { buildCommerceDistrict } from "./city/district_commerce.mjs";
import { buildEdgeDistrict } from "./city/district_edge.mjs";
import { buildEndpointsDistrict } from "./city/district_endpoints.mjs";
import { buildFulfilmentDistrict } from "./city/district_fulfilment.mjs";
import { buildTrustDistrict } from "./city/district_trust.mjs";

const HERE = dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = resolve(HERE, "..");
const BUNDLE_OUT = resolve(
  REPO_ROOT,
  "src",
  "components",
  "landing",
  "anatomy",
  "hardware_city_bundle.ts"
);

function stripInlineStyle(svgText) {
  return String(svgText).replace(/\sstyle="[^"]*"/g, "");
}

function unwrapInnerSvg(svgText) {
  const trimmed = String(svgText).trim();

  if (trimmed.startsWith("<svg") && trimmed.endsWith("</svg>")) {
    const openEnd = trimmed.indexOf(">");

    if (openEnd > 0) {
      return trimmed.slice(openEnd + 1, -6);
    }
  }

  return trimmed;
}

function normalizeBusesSvg(baseResult) {
  const candidate =
    baseResult.busesSvg ??
    baseResult.busTracesSvg ??
    baseResult.busSvg ??
    baseResult.busTraces ??
    "";

  if (typeof candidate === "string") {
    return unwrapInnerSvg(stripInlineStyle(candidate));
  }

  if (Array.isArray(candidate)) {
    return candidate
      .map((entry) => {
        if (typeof entry === "string") {
          return stripInlineStyle(entry);
        }

        if (entry && typeof entry === "object" && "id" in entry && "svg" in entry) {
          const inner = stripInlineStyle(entry.svg);

          if (inner.includes(`data-bus="${entry.id}"`)) {
            return inner;
          }

          return `<g data-bus="${entry.id}">${inner}</g>`;
        }

        return "";
      })
      .join("");
  }

  if (candidate && typeof candidate === "object") {
    return Object.entries(candidate)
      .map(([id, rawSvg]) => {
        const inner = stripInlineStyle(rawSvg);

        if (inner.includes(`data-bus="${id}"`)) {
          return inner;
        }

        return `<g data-bus="${id}">${inner}</g>`;
      })
      .join("");
  }

  return "";
}

function roundTwo(value) {
  return Math.round(Number(value) * 100) / 100;
}

function takeFlagValue(flag) {
  const index = process.argv.indexOf(flag);

  if (index < 0 || index + 1 >= process.argv.length) {
    return null;
  }

  return process.argv[index + 1];
}

const audit = process.argv.includes("--audit");
const htmlDir = takeFlagValue("--html-dir");

const P = createCityProjection();
const baseResult = buildCityBase(P, { audit });
const rawBaseSvg = baseResult.baseSvg ?? baseResult.svg ?? "";
const cleanBaseSvg = unwrapInnerSvg(stripInlineStyle(rawBaseSvg));
const cleanBusesSvg = normalizeBusesSvg(baseResult);
const basePartCount = Number(baseResult.partCount ?? 0);

const rawMonuments = [
  ...buildEdgeDistrict(P, { audit }),
  ...buildTrustDistrict(P, { audit }),
  ...buildCommerceDistrict(P, { audit }),
  ...buildFulfilmentDistrict(P, { audit }),
  ...buildEndpointsDistrict(P, { audit })
];

const expectedIds = Object.keys(PLOTS);

if (rawMonuments.length !== expectedIds.length) {
  throw new Error(
    `Expected ${expectedIds.length} monuments, received ${rawMonuments.length}`
  );
}

for (const id of expectedIds) {
  const count = rawMonuments.filter((entry) => entry.id === id).length;

  if (count !== 1) {
    throw new Error(`Expected monument "${id}" once, found ${count}`);
  }
}

const sortedMonuments = [...rawMonuments].sort(
  (left, right) => left.depthKey - right.depthKey || left.order - right.order
);

const monumentsGroupSvg = sortedMonuments
  .map(
    (monument) =>
      `<g class="kx-city-monument" data-monument="${monument.id}" data-order="${monument.order}">${unwrapInnerSvg(stripInlineStyle(monument.svg))}</g>`
  )
  .join("");

const baseIncludesBuses = expectedIds.every((id) =>
  cleanBaseSvg.includes(`data-bus="${id}"`)
);

const busesLayerSvg =
  cleanBusesSvg.length > 0
    ? `<g class="kx-city-buses">${cleanBusesSvg}</g>`
    : baseIncludesBuses
      ? `<g class="kx-city-buses"></g>`
      : (() => {
          throw new Error("Missing data-bus traces from buildCityBase output");
        })();

const cityLabel =
  "Isometric Kinetix E-ATX hardware metropolis assembling nineteen physical IT monuments across five datacenter districts";

const cameraGroupSvg =
  `<g class="kx-city-camera" data-city-camera>` +
  `<g class="kx-city-base">${cleanBaseSvg}</g>` +
  busesLayerSvg +
  `<g class="kx-city-monuments">${monumentsGroupSvg}</g>` +
  `</g>`;

const fullSvg = stripInlineStyle(
  k.figureSvg({
    width: CITY_WIDTH,
    height: CITY_HEIGHT,
    className: "kx-city-svg",
    label: cityLabel,
    body: cameraGroupSvg
  })
);

if (fullSvg.includes("style=")) {
  throw new Error("Generated city SVG still contains an inline style= attribute");
}

const monumentsMetadata = sortedMonuments.map((monument) => ({
  id: monument.id,
  order: monument.order,
  plotCenter: [
    roundTwo(monument.plotCenter[0]),
    roundTwo(monument.plotCenter[1]),
    roundTwo(monument.plotCenter[2])
  ],
  focusScreen: [
    roundTwo(monument.focusScreen[0]),
    roundTwo(monument.focusScreen[1])
  ],
  depthKey: roundTwo(monument.depthKey),
  partCount: monument.partCount
}));

const monumentsPartSum = sortedMonuments.reduce(
  (sum, monument) => sum + Number(monument.partCount),
  0
);
const totalPartCount = basePartCount + monumentsPartSum;

const bundlePayload = {
  width: CITY_WIDTH,
  height: CITY_HEIGHT,
  label: cityLabel,
  basePartCount,
  totalPartCount,
  monuments: monumentsMetadata,
  svg: fullSvg
};

const tsSource =
  `import type { HardwareCityBundle } from "../../../site/types/hardware_city_bundle.type";\n\n` +
  `const HARDWARE_CITY_BUNDLE: HardwareCityBundle = ${JSON.stringify(bundlePayload, null, 2)};\n\n` +
  `export { HARDWARE_CITY_BUNDLE };\n`;

writeFileSync(BUNDLE_OUT, tsSource, "utf8");

if (htmlDir !== null) {
  mkdirSync(htmlDir, { recursive: true });
  const rigCss = readFileSync(
    resolve(REPO_ROOT, "src", "components", "landing", "anatomy", "switchboard_rig.css"),
    "utf8"
  );
  const rackCss = readFileSync(
    resolve(REPO_ROOT, "src", "components", "landing", "anatomy", "hardware_rack.css"),
    "utf8"
  );
  const extraStyle = `<style>${rigCss}\n${rackCss}</style>`;

  for (const theme of ["dark", "light"]) {
    const plate = k.plateHtml({
      fig: "Metropolis · 20/20",
      title: "Kinetix 19-Monument Hardware Metropolis",
      hint: "Full E-ATX motherboard panorama",
      readout: `${totalPartCount} parts · 19 monuments`,
      body: `${extraStyle}<div class="kx-city-stage">${fullSvg}</div>`
    });
    const html = k.pageHtml({
      title: `Kinetix Hardware Metropolis (${theme})`,
      theme,
      width: 1160,
      body: plate
    });
    writeFileSync(join(htmlDir, `city-${theme}.html`), html, "utf8");
  }
}

process.stdout.write(
  `Generated hardware_city_bundle.ts: base=${basePartCount} parts, monuments=${monumentsPartSum} parts (${sortedMonuments.length} buildings), total=${totalPartCount} parts\n`
);
