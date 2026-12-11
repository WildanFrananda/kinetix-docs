import { describe, expect, test } from "bun:test";
import { existsSync } from "node:fs";
import { join } from "node:path";
import { HARDWARE_CITY_BUNDLE } from "../src/components/landing/anatomy/hardware_city_bundle";
import {
  CITY_FINALE_STEP,
  CITY_MONUMENT_COUNT,
  CITY_SPOTLIGHT_SCALE,
  CITY_TOTAL_STEPS,
  computeCameraTarget,
  computeIsoSpinMatrix,
  computeOscAngle,
  computeSlideFactor,
  computeTrackScrollProgress,
  formatCameraTransform,
  formatCityReadout,
  formatStepCounter,
  revealedCountForStep,
  scrollProgressForStep,
  stepCriticallyDampedSpring,
  stepFromScrollProgress
} from "../src/components/landing/anatomy/hardware_city_model";
import {
  hardwareBayTabs,
  hardwareRackLabels,
  hardwareRackSlots
} from "../src/site/hardware_rack_data";
import { services } from "../src/site/services";

function docFileExists(enDocHref: string): boolean {
  const trimmed = enDocHref.replace(/^\/|\/$/g, "");
  const candidates = [
    join("src", "content", "docs", `${trimmed}.mdx`),
    join("src", "content", "docs", `${trimmed}.md`),
    join("src", "content", "docs", trimmed, "index.mdx"),
    join("src", "content", "docs", trimmed, "index.md")
  ];

  return candidates.some((candidate) => existsSync(candidate));
}

describe("IT hardware metropolis landing data, camera choreography, and city bundle", () => {
  test("mounts all 19 public repositories with unique grid coordinates, rack units, verified doc links, and zero private repos", () => {
    const enSlots = hardwareRackSlots("en");
    const idSlots = hardwareRackSlots("id");

    expect(enSlots.length).toBe(19);
    expect(idSlots.length).toBe(19);

    const plotOrders = new Set(enSlots.map((slot) => slot.plotOrder));
    const gridCoords = new Set(enSlots.map((slot) => slot.gridCoord));
    const slotUnits = new Set(enSlots.map((slot) => slot.slotUnit));
    const modelCodes = new Set(enSlots.map((slot) => slot.modelCode));

    expect(plotOrders.size).toBe(19);
    expect(gridCoords.size).toBe(19);
    expect(slotUnits.size).toBe(19);
    expect(modelCodes.size).toBe(19);

    for (let order = 1; order <= 19; order++) {
      expect(plotOrders.has(order)).toBe(true);
    }

    for (const service of services) {
      expect(enSlots.some((slot) => slot.name === service.name)).toBe(true);
    }

    for (const slot of enSlots) {
      expect(slot.repository).not.toContain("kinetix-infrastructure");
      expect(slot.repository).not.toContain("kinetix-docs-internal");
      expect(docFileExists(slot.docHref)).toBe(true);
    }
  });

  test("district filter tab counts sum to the 19-monument city manifest", () => {
    const slots = hardwareRackSlots("en");
    const tabs = hardwareBayTabs("en", slots);
    const allTab = tabs.find((tab) => tab.id === "all");
    const baySum = tabs
      .filter((tab) => tab.id !== "all")
      .reduce(
        (sum, tab) => sum + tab.count,
        0
      );

    expect(allTab?.count).toBe(19);
    expect(baySum).toBe(19);
  });

  test("assembles all 19 audited hardware monuments onto the E-ATX motherboard (>= 700 total parts) sorted in depth order", () => {
    const slots = hardwareRackSlots("en");

    expect(HARDWARE_CITY_BUNDLE.width).toBe(1080);
    expect(HARDWARE_CITY_BUNDLE.height).toBe(700);
    expect(HARDWARE_CITY_BUNDLE.monuments.length).toBe(19);
    expect(HARDWARE_CITY_BUNDLE.basePartCount).toBeGreaterThanOrEqual(50);
    expect(HARDWARE_CITY_BUNDLE.totalPartCount).toBeGreaterThanOrEqual(700);
    expect(HARDWARE_CITY_BUNDLE.svg).toContain(`viewBox="0 0 1080 700"`);
    expect(HARDWARE_CITY_BUNDLE.svg).toContain("data-city-camera");
    expect(HARDWARE_CITY_BUNDLE.svg).toContain("kx-city-base");
    expect(HARDWARE_CITY_BUNDLE.svg).toContain("kx-city-buses");
    expect(HARDWARE_CITY_BUNDLE.svg).toContain("kx-city-bus-flow");
    expect(HARDWARE_CITY_BUNDLE.svg).toContain(`data-mat="`);
    expect(HARDWARE_CITY_BUNDLE.svg).toContain("iso-solid");
    expect(HARDWARE_CITY_BUNDLE.svg).toContain("iso-halo");
    expect(HARDWARE_CITY_BUNDLE.svg).not.toContain("<script");
    expect(HARDWARE_CITY_BUNDLE.svg).not.toContain("style=");

    for (let idx = 1; idx < HARDWARE_CITY_BUNDLE.monuments.length; idx++) {
      const prev = HARDWARE_CITY_BUNDLE.monuments[idx - 1];
      const curr = HARDWARE_CITY_BUNDLE.monuments[idx];

      expect(prev !== undefined && curr !== undefined).toBe(true);
      if (prev !== undefined && curr !== undefined) {
        expect(curr.depthKey).toBeGreaterThanOrEqual(prev.depthKey);
      }
    }

    for (const slot of slots) {
      const monument = HARDWARE_CITY_BUNDLE.monuments.find((entry) => entry.id === slot.id);

      expect(monument).toBeDefined();
      expect(monument?.order).toBe(slot.plotOrder);
      expect(monument?.partCount).toBeGreaterThanOrEqual(30);
      expect(HARDWARE_CITY_BUNDLE.svg).toContain(`data-monument="${slot.id}"`);
      expect(HARDWARE_CITY_BUNDLE.svg).toContain(`data-bus="${slot.id}"`);

      const marker = `data-monument="${slot.id}"`;
      const start = HARDWARE_CITY_BUNDLE.svg.indexOf(marker);
      const next = HARDWARE_CITY_BUNDLE.svg.indexOf(`data-monument="`, start + marker.length);
      const slice =
        next > start
          ? HARDWARE_CITY_BUNDLE.svg.slice(start, next)
          : HARDWARE_CITY_BUNDLE.svg.slice(start);

      expect(slice).toContain("data-anim=");
    }
  });

  test("mechanical animation math produces exact 3D isometric ellipse matrices, harmonic oscillations, and slide profiles", () => {
    expect(computeIsoSpinMatrix(100, 50, 0, 0, 0, 0, 1)).toBe("");
    expect(computeIsoSpinMatrix(100, 50, 0.86, 0.5, -0.86, 0.5, 0)).toBe(
      "matrix(1 0 0 1 0 0)"
    );

    const quarter = computeIsoSpinMatrix(200, 120, 0.8, 0.4, -0.6, 0.5, Math.PI / 2);

    expect(quarter.startsWith("matrix(")).toBe(true);
    const nums = quarter
      .replace(/^matrix\(|\)$/g, "")
      .split(" ")
      .map((part) => Number.parseFloat(part));

    expect(nums.length).toBe(6);
    const [a, b, c, d, e, f] = nums;
    const mappedCenterX = (a ?? 0) * 200 + (c ?? 0) * 120 + (e ?? 0);
    const mappedCenterY = (b ?? 0) * 200 + (d ?? 0) * 120 + (f ?? 0);
    const mappedUX = (a ?? 0) * (200 + 0.8) + (c ?? 0) * (120 + 0.4) + (e ?? 0);
    const mappedUY = (b ?? 0) * (200 + 0.8) + (d ?? 0) * (120 + 0.4) + (f ?? 0);

    expect(Math.abs(mappedCenterX - 200)).toBeLessThan(0.05);
    expect(Math.abs(mappedCenterY - 120)).toBeLessThan(0.05);
    expect(Math.abs(mappedUX - (200 - 0.6))).toBeLessThan(0.05);
    expect(Math.abs(mappedUY - (120 + 0.5))).toBeLessThan(0.05);

    const oscPeak = computeOscAngle(0.5, 2.6, 0.42, 0);

    expect(Math.abs(oscPeak)).toBeLessThanOrEqual(0.42);
    expect(oscPeak).not.toBe(0);

    expect(computeSlideFactor(0, 1, 0, "pingpong")).toBeCloseTo(0, 6);
    expect(computeSlideFactor(Math.PI, 1, 0, "pingpong")).toBeCloseTo(1, 6);
    expect(computeSlideFactor(0, 1, 0, "tap")).toBe(0);
    expect(computeSlideFactor(Math.PI / 2, 1, 0, "tap")).toBeCloseTo(1, 6);
  });

  test("scroll choreography maps chapters 1..20 cumulatively and zooms out cleanly at the finale", () => {
    const slots = hardwareRackSlots("en");
    const labels = hardwareRackLabels("en");

    expect(CITY_MONUMENT_COUNT).toBe(19);
    expect(CITY_TOTAL_STEPS).toBe(20);
    expect(computeTrackScrollProgress(68, 5000, 900, 68)).toBe(0);
    expect(computeTrackScrollProgress(-4100, 5000, 900, 68)).toBe(1);

    for (let step = 0; step < CITY_TOTAL_STEPS; step++) {
      const progress = scrollProgressForStep(step);

      expect(stepFromScrollProgress(progress)).toBe(step);
    }

    expect(revealedCountForStep(0, false)).toBe(1);
    expect(revealedCountForStep(9, false)).toBe(10);
    expect(revealedCountForStep(18, false)).toBe(19);
    expect(revealedCountForStep(CITY_FINALE_STEP, false)).toBe(19);
    expect(revealedCountForStep(2, true)).toBe(19);

    const firstMonument = HARDWARE_CITY_BUNDLE.monuments[0];
    const zoomTarget = computeCameraTarget(firstMonument, false, 1080, 700);
    const fullTarget = computeCameraTarget(firstMonument, true, 1080, 700);

    expect(zoomTarget.scale).toBe(CITY_SPOTLIGHT_SCALE);
    expect(fullTarget).toEqual({
      scale: 1,
      focusX: 540,
      focusY: 350
    });
    expect(formatCameraTransform(1, 540, 350, 1080, 700)).toBe("");
    expect(formatCameraTransform(zoomTarget.scale, zoomTarget.focusX, zoomTarget.focusY, 1080, 700)).toContain("scale(");

    const spring = { x: 1, v: 0 };
    const moving = stepCriticallyDampedSpring(spring, 1.76, 1 / 60, 11.5, false);

    expect(moving).toBe(true);
    expect(spring.x).toBeGreaterThan(1);

    const calmMoving = stepCriticallyDampedSpring(spring, 1.76, 1 / 60, 11.5, true);

    expect(calmMoving).toBe(false);
    expect(spring.x).toBe(1.76);
    expect(formatStepCounter(0)).toBe("01 / 20");
    expect(formatStepCounter(19)).toBe("20 / 20");

    const firstSlot = slots[0];
    if (firstSlot !== undefined) {
      const readout = formatCityReadout(firstSlot, 19, true, 1, labels);

      expect(readout).toContain(firstSlot.gridCoord);
      expect(readout).toContain("19/19");
      expect(readout).toContain(labels.stateMetropolis);
    }
  });
});
