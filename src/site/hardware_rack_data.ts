import { architectureEdges } from "../diagrams/architecture/architecture_edges";
import { architectureNodes } from "../diagrams/architecture/architecture_nodes";
import { catalogueFor } from "../diagrams/engine/catalogue_for";
import type { Locale } from "../diagrams/types/locale.type";
import { contractsRelease } from "./contracts_release";
import { gatewayRoutes } from "./gateway_routes";
import { localePath } from "./landing_data";
import { logos } from "./logos";
import { notaryVerifier } from "./notary_verifier";
import { restEndpoints } from "./rest/rest_endpoints";
import { restReleases } from "./rest/rest_releases";
import { restSockets } from "./rest/rest_sockets";
import type { HardwareBayId } from "./types/hardware_bay_id.type";
import type { HardwareBayTab } from "./types/hardware_bay_tab.type";
import type { HardwareRackLabels } from "./types/hardware_rack_labels.type";
import type { HardwareRackSlot } from "./types/hardware_rack_slot.type";
import type { HardwareSlotBlueprint } from "./types/hardware_slot_blueprint.type";

const githubBase = "https://github.com/WildanFrananda";

const bayOrder: readonly HardwareBayId[] = [
  "all",
  "boundary",
  "trust",
  "commerce",
  "fulfilment",
  "endpoints"
];

const bayCodes: Readonly<Record<HardwareBayId, string>> = {
  all: "ALL",
  boundary: "A",
  trust: "B",
  commerce: "C",
  fulfilment: "D",
  endpoints: "E"
};

const slotBlueprints: readonly HardwareSlotBlueprint[] = [
  {
    id: "api-gateway",
    plotOrder: 1,
    gridCoord: "A1",
    slotUnit: "U42",
    modelCode: "GW-4U2P",
    name: "api-gateway",
    repoSlug: "kinetix-api-gateway",
    bay: "boundary",
    ownsKey: "stack.edge.gateway.summary",
    titleKey: "landing.rack.hw.api-gateway.title",
    mechKey: "landing.rack.hw.api-gateway.mech",
    languageName: "Apple Pkl",
    frameworkName: "Envoy Proxy",
    fallbackRelease: restReleases.gateway.tag,
    restService: "gateway",
    mapNodeId: "gateway",
    docPath: "/architecture/gateway/"
  },
  {
    id: "edge",
    plotOrder: 2,
    gridCoord: "A2",
    slotUnit: "U41",
    modelCode: "EDG-BFF",
    name: "edge",
    repoSlug: "kinetix-edge-service",
    bay: "boundary",
    ownsKey: "service.edge.owns",
    titleKey: "landing.rack.hw.edge.title",
    mechKey: "landing.rack.hw.edge.mech",
    languageName: "Teal",
    frameworkName: "OpenResty",
    fallbackRelease: restReleases.edge.tag,
    restService: "edge",
    mapNodeId: "edge",
    docPath: "/services/edge/"
  },
  {
    id: "contracts",
    plotOrder: 3,
    gridCoord: "A3",
    slotUnit: "U40",
    modelCode: "CPU-ZIF",
    name: "contracts",
    repoSlug: "kinetix-contracts",
    bay: "boundary",
    ownsKey: "stack.edge.contracts.summary",
    titleKey: "landing.rack.hw.contracts.title",
    mechKey: "landing.rack.hw.contracts.mech",
    languageName: "Protobuf",
    frameworkName: "Buf v2",
    fallbackRelease: `v${contractsRelease.version}`,
    docPath: "/apis/grpc/"
  },
  {
    id: "identity",
    plotOrder: 4,
    gridCoord: "A4",
    slotUnit: "U39",
    modelCode: "IDN-HSM",
    name: "identity",
    repoSlug: "kinetix-identity-service",
    bay: "trust",
    ownsKey: "service.identity.owns",
    titleKey: "landing.rack.hw.identity.title",
    mechKey: "landing.rack.hw.identity.mech",
    languageName: "TypeScript",
    languageLogo: "typescript",
    frameworkName: "NestJS",
    frameworkLogo: "nestjs",
    fallbackRelease: restReleases.identity.tag,
    restService: "identity",
    mapNodeId: "identity",
    docPath: "/services/identity/"
  },
  {
    id: "notary",
    plotOrder: 5,
    gridCoord: "A5",
    slotUnit: "U38",
    modelCode: "NTR-TAPE",
    name: "notary",
    repoSlug: "kinetix-notary-service",
    bay: "trust",
    ownsKey: "service.notary.owns",
    titleKey: "landing.rack.hw.notary.title",
    mechKey: "landing.rack.hw.notary.mech",
    languageName: "Go + Solidity",
    languageLogo: "go",
    frameworkName: "go-ethereum",
    frameworkLogo: "solidity",
    fallbackRelease: restReleases.notary.tag,
    restService: "notary",
    mapNodeId: "notary",
    docPath: "/services/notary/"
  },
  {
    id: "catalog",
    plotOrder: 6,
    gridCoord: "B1",
    slotUnit: "U36",
    modelCode: "CAT-HDD3",
    name: "catalog",
    repoSlug: "kinetix-catalog-service",
    bay: "commerce",
    ownsKey: "service.catalog.owns",
    titleKey: "landing.rack.hw.catalog.title",
    mechKey: "landing.rack.hw.catalog.mech",
    languageName: "Python",
    languageLogo: "python",
    frameworkName: "Django",
    frameworkLogo: "django",
    fallbackRelease: restReleases.catalog.tag,
    restService: "catalog",
    mapNodeId: "catalog",
    docPath: "/services/catalog/"
  },
  {
    id: "pricing",
    plotOrder: 7,
    gridCoord: "B2",
    slotUnit: "U35",
    modelCode: "PRC-TWIN",
    name: "pricing",
    repoSlug: "kinetix-pricing-service",
    bay: "commerce",
    ownsKey: "service.pricing.owns",
    titleKey: "landing.rack.hw.pricing.title",
    mechKey: "landing.rack.hw.pricing.mech",
    languageName: "Rust",
    languageLogo: "rust",
    frameworkName: "Rocket · Tonic",
    fallbackRelease: restReleases.pricing.tag,
    restService: "pricing",
    mapNodeId: "pricing",
    docPath: "/services/pricing/"
  },
  {
    id: "order",
    plotOrder: 8,
    gridCoord: "B3",
    slotUnit: "U34",
    modelCode: "ORD-NAS4",
    name: "order",
    repoSlug: "kinetix-order-service",
    bay: "commerce",
    ownsKey: "service.order.owns",
    titleKey: "landing.rack.hw.order.title",
    mechKey: "landing.rack.hw.order.mech",
    languageName: "C#",
    languageLogo: "csharp",
    frameworkName: "ASP.NET Core",
    frameworkLogo: "dotnetcore",
    fallbackRelease: restReleases.order.tag,
    restService: "order",
    mapNodeId: "order",
    docPath: "/services/order/"
  },
  {
    id: "payment",
    plotOrder: 9,
    gridCoord: "B4",
    slotUnit: "U33",
    modelCode: "PAY-POS",
    name: "payment",
    repoSlug: "kinetix-payment-service",
    bay: "commerce",
    ownsKey: "service.payment.owns",
    titleKey: "landing.rack.hw.payment.title",
    mechKey: "landing.rack.hw.payment.mech",
    languageName: "Java",
    languageLogo: "java",
    frameworkName: "Spring Boot",
    frameworkLogo: "spring",
    fallbackRelease: restReleases.payment.tag,
    restService: "payment",
    mapNodeId: "payment",
    docPath: "/services/payment/"
  },
  {
    id: "seal",
    plotOrder: 10,
    gridCoord: "B5",
    slotUnit: "U37",
    modelCode: "ZK-GPU3",
    name: "seal",
    repoSlug: "kinetix-seal-service",
    bay: "trust",
    ownsKey: "service.seal.owns",
    titleKey: "landing.rack.hw.seal.title",
    mechKey: "landing.rack.hw.seal.mech",
    languageName: "TS + Compact",
    languageLogo: "typescript",
    frameworkName: "Fastify · Midnight",
    fallbackRelease: restReleases.seal.tag,
    restService: "seal",
    mapNodeId: "seal",
    docPath: "/services/seal/"
  },
  {
    id: "backoffice",
    plotOrder: 11,
    gridCoord: "C1",
    slotUnit: "U25",
    modelCode: "BO-WRK",
    name: "backoffice",
    repoSlug: "kinetix-backoffice",
    bay: "endpoints",
    ownsKey: "stack.edge.backoffice.summary",
    titleKey: "landing.rack.hw.backoffice.title",
    mechKey: "landing.rack.hw.backoffice.mech",
    languageName: "TypeScript",
    languageLogo: "typescript",
    frameworkName: "TanStack · React",
    frameworkLogo: "react",
    fallbackRelease: "React 19.3",
    docPath: "/apis/rest/backoffice/fleet-and-dispatch/"
  },
  {
    id: "search",
    plotOrder: 12,
    gridCoord: "C2",
    slotUnit: "U32",
    modelCode: "SRC-DDR5",
    name: "search",
    repoSlug: "kinetix-search-service",
    bay: "commerce",
    ownsKey: "service.search.owns",
    titleKey: "landing.rack.hw.search.title",
    mechKey: "landing.rack.hw.search.mech",
    languageName: "Go",
    languageLogo: "go",
    frameworkName: "chi · Typesense",
    fallbackRelease: restReleases.search.tag,
    restService: "search",
    mapNodeId: "search",
    docPath: "/services/search/"
  },
  {
    id: "review",
    plotOrder: 13,
    gridCoord: "C3",
    slotUnit: "U31",
    modelCode: "REV-BLD4",
    name: "review",
    repoSlug: "kinetix-review-service",
    bay: "commerce",
    ownsKey: "service.review.owns",
    titleKey: "landing.rack.hw.review.title",
    mechKey: "landing.rack.hw.review.mech",
    languageName: "PHP + Go",
    languageLogo: "php",
    frameworkName: "Laravel · RoadRunner",
    frameworkLogo: "laravel",
    fallbackRelease: restReleases.review.tag,
    restService: "review",
    mapNodeId: "review",
    docPath: "/services/review/"
  },
  {
    id: "communication",
    plotOrder: 14,
    gridCoord: "C4",
    slotUnit: "U27",
    modelCode: "COM-BNC",
    name: "communication",
    repoSlug: "kinetix-communication-service",
    bay: "fulfilment",
    ownsKey: "service.communication.owns",
    titleKey: "landing.rack.hw.communication.title",
    mechKey: "landing.rack.hw.communication.mech",
    languageName: "C++23",
    languageLogo: "cplusplus",
    frameworkName: "Drogon · EMQX",
    fallbackRelease: restReleases.communication.tag,
    restService: "communication",
    mapNodeId: "communication",
    docPath: "/services/communication/"
  },
  {
    id: "warehouse",
    plotOrder: 15,
    gridCoord: "C5",
    slotUnit: "U30",
    modelCode: "WHS-XY12",
    name: "warehouse",
    repoSlug: "kinetix-warehouse-service",
    bay: "fulfilment",
    ownsKey: "service.warehouse.owns",
    titleKey: "landing.rack.hw.warehouse.title",
    mechKey: "landing.rack.hw.warehouse.mech",
    languageName: "Ruby",
    languageLogo: "ruby",
    frameworkName: "Rails · Sorbet",
    frameworkLogo: "rails",
    fallbackRelease: restReleases.warehouse.tag,
    restService: "warehouse",
    mapNodeId: "warehouse",
    docPath: "/services/warehouse/"
  },
  {
    id: "kinetix-docs",
    plotOrder: 16,
    gridCoord: "D1",
    slotUnit: "U24",
    modelCode: "DOC-CRT",
    name: "kinetix-docs",
    repoSlug: "kinetix-docs",
    bay: "endpoints",
    ownsKey: "stack.docs.summary",
    titleKey: "landing.rack.hw.kinetix-docs.title",
    mechKey: "landing.rack.hw.kinetix-docs.mech",
    languageName: "Astro + Svelte",
    languageLogo: "astro",
    frameworkName: "Starlight · WASM",
    frameworkLogo: "svelte",
    fallbackRelease: `verifier ${notaryVerifier.release}`,
    docPath: "/verify/proof-of-liabilities/"
  },
  {
    id: "courier-mobile",
    plotOrder: 17,
    gridCoord: "D2",
    slotUnit: "U26",
    modelCode: "MOB-PDA",
    name: "courier-mobile",
    repoSlug: "kinetix-courier-mobile",
    bay: "endpoints",
    ownsKey: "stack.edge.courier.summary",
    titleKey: "landing.rack.hw.courier-mobile.title",
    mechKey: "landing.rack.hw.courier-mobile.mech",
    languageName: "Dart",
    languageLogo: "dart",
    frameworkName: "Flutter · Hive",
    frameworkLogo: "flutter",
    fallbackRelease: "Flutter 3.44",
    mapNodeId: "courier",
    docPath: "/apis/rest/courier-app/deliver/"
  },
  {
    id: "notification",
    plotOrder: 18,
    gridCoord: "D3",
    slotUnit: "U28",
    modelCode: "NTF-VU3",
    name: "notification",
    repoSlug: "kinetix-notification-service",
    bay: "fulfilment",
    ownsKey: "service.notification.owns",
    titleKey: "landing.rack.hw.notification.title",
    mechKey: "landing.rack.hw.notification.mech",
    languageName: "Scala 3",
    languageLogo: "scala",
    frameworkName: "http4s · fs2",
    fallbackRelease: restReleases.notification.tag,
    restService: "notification",
    mapNodeId: "notification",
    docPath: "/services/notification/"
  },
  {
    id: "matching",
    plotOrder: 19,
    gridCoord: "D4",
    slotUnit: "U29",
    modelCode: "MAT-DISH",
    name: "matching",
    repoSlug: "kinetix-matching-service",
    bay: "fulfilment",
    ownsKey: "service.matching.owns",
    titleKey: "landing.rack.hw.matching.title",
    mechKey: "landing.rack.hw.matching.mech",
    languageName: "Elixir",
    languageLogo: "elixir",
    frameworkName: "Phoenix · OTP",
    frameworkLogo: "phoenix",
    fallbackRelease: restReleases.matching.tag,
    restService: "matching",
    mapNodeId: "matching",
    docPath: "/services/matching/"
  }
];

function countTotalGrpcOperations(): number {
  return architectureNodes.reduce(
    (sum, node) => sum + node.serves.length,
    0
  );
}

function computeSlotMetrics(blueprint: HardwareSlotBlueprint): {
  readonly grpcServed: number;
  readonly outboundCalls: number;
  readonly httpRoutes: number;
  readonly stores: readonly string[];
  readonly deployed: boolean;
} {
  if (blueprint.id === "contracts") {
    return {
      grpcServed: countTotalGrpcOperations(),
      outboundCalls: 0,
      httpRoutes: 0,
      stores: [],
      deployed: true
    };
  }

  const node =
    blueprint.mapNodeId === undefined
      ? undefined
      : architectureNodes.find((candidate) => candidate.id === blueprint.mapNodeId);

  const grpcServed = node === undefined ? 0 : node.serves.length;

  const outboundCalls =
    blueprint.mapNodeId === undefined
      ? 0
      : architectureEdges
          .filter((edge) => edge.from === blueprint.mapNodeId)
          .reduce(
            (sum, edge) => sum + edge.calls.length,
            0
          );

  let httpRoutes = 0;

  if (blueprint.id === "api-gateway") {
    httpRoutes =
      gatewayRoutes().length +
      restEndpoints.filter((endpoint) => endpoint.service === "gateway").length;
  } else if (blueprint.restService !== undefined) {
    httpRoutes =
      restEndpoints.filter((endpoint) => endpoint.service === blueprint.restService).length +
      restSockets.filter((socket) => socket.service === blueprint.restService).length;
  }

  const stores = node === undefined ? [] : node.stores;
  const deployed = node === undefined ? true : node.deployed;

  return {
    grpcServed,
    outboundCalls,
    httpRoutes,
    stores,
    deployed
  };
}

function hardwareRackSlots(locale: Locale): readonly HardwareRackSlot[] {
  const catalogue = catalogueFor(locale);

  return slotBlueprints.map((blueprint) => {
    const metrics = computeSlotMetrics(blueprint);
    const languageLogoUrl =
      blueprint.languageLogo === undefined ? undefined : logos[blueprint.languageLogo];
    const frameworkLogoUrl =
      blueprint.frameworkLogo === undefined ? undefined : logos[blueprint.frameworkLogo];

    const releaseTag =
      blueprint.restService !== undefined
        ? restReleases[blueprint.restService].tag
        : blueprint.fallbackRelease;

    return {
      id: blueprint.id,
      plotOrder: blueprint.plotOrder,
      gridCoord: blueprint.gridCoord,
      slotUnit: blueprint.slotUnit,
      modelCode: blueprint.modelCode,
      name: blueprint.name,
      repoSlug: blueprint.repoSlug,
      bay: blueprint.bay,
      bayLabel: catalogue[`landing.rack.bay.${blueprint.bay}`],
      hardwareTitle: catalogue[blueprint.titleKey],
      mechanismNote: catalogue[blueprint.mechKey],
      owns: catalogue[blueprint.ownsKey],
      languageName: blueprint.languageName,
      languageLogoUrl,
      frameworkName: blueprint.frameworkName,
      frameworkLogoUrl,
      releaseTag,
      grpcServed: metrics.grpcServed,
      outboundCalls: metrics.outboundCalls,
      httpRoutes: metrics.httpRoutes,
      stores: metrics.stores,
      deployed: metrics.deployed,
      repository: `${githubBase}/${blueprint.repoSlug}`,
      docHref: localePath(locale, blueprint.docPath)
    };
  });
}

function hardwareBayTabs(
  locale: Locale,
  slots: readonly HardwareRackSlot[]
): readonly HardwareBayTab[] {
  const catalogue = catalogueFor(locale);

  return bayOrder.map((id) => ({
    id,
    code: bayCodes[id],
    label: catalogue[`landing.rack.bay.${id}`],
    count: id === "all" ? slots.length : slots.filter((slot) => slot.bay === id).length
  }));
}

function hardwareRackLabels(locale: Locale): HardwareRackLabels {
  const catalogue = catalogueFor(locale);

  return {
    filterLabel: catalogue["landing.rack.filterLabel"],
    modeScrollTour: catalogue["landing.rack.modeScrollTour"],
    modeFullCity: catalogue["landing.rack.modeFullCity"],
    chapterPrefix: catalogue["landing.rack.chapterPrefix"],
    finaleBadge: catalogue["landing.rack.finaleBadge"],
    finaleTitle: catalogue["landing.rack.finaleTitle"],
    finaleSubtitle: catalogue["landing.rack.finaleSubtitle"],
    rackHeading: catalogue["landing.rack.rackHeading"],
    rackUnitCol: catalogue["landing.rack.rackUnitCol"],
    benchRegion: catalogue["landing.rack.benchRegion"],
    figPrefix: catalogue["landing.rack.figPrefix"],
    hintScroll: catalogue["landing.rack.hintScroll"],
    hintFull: catalogue["landing.rack.hintFull"],
    prevSlot: catalogue["landing.rack.prevSlot"],
    nextSlot: catalogue["landing.rack.nextSlot"],
    jumpFinale: catalogue["landing.rack.jumpFinale"],
    statusLive: catalogue["landing.rack.statusLive"],
    statusStaged: catalogue["landing.rack.statusStaged"],
    stateBuilding: catalogue["landing.rack.stateBuilding"],
    stateSpotlight: catalogue["landing.rack.stateSpotlight"],
    stateMetropolis: catalogue["landing.rack.stateMetropolis"],
    builtCountLabel: catalogue["landing.rack.builtCountLabel"],
    partsCountLabel: catalogue["landing.rack.partsCountLabel"],
    specRelease: catalogue["landing.rack.specRelease"],
    specGrpc: catalogue["landing.rack.specGrpc"],
    specHttp: catalogue["landing.rack.specHttp"],
    specOutbound: catalogue["landing.rack.specOutbound"],
    specStores: catalogue["landing.rack.specStores"],
    specStateless: catalogue["landing.rack.specStateless"],
    legendChassis: catalogue["landing.rack.legendChassis"],
    legendActuator: catalogue["landing.rack.legendActuator"],
    legendBus: catalogue["landing.rack.legendBus"],
    docsLink: catalogue["landing.rack.docsLink"],
    sourceLink: catalogue["landing.rack.sourceLink"]
  };
}

export {
  hardwareBayTabs,
  hardwareRackLabels,
  hardwareRackSlots
};
