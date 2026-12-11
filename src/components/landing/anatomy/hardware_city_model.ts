import type { HardwareCityCameraTarget } from "../../../site/types/hardware_city_camera_target.type";
import type { HardwareCityMonument } from "../../../site/types/hardware_city_monument.type";
import type { HardwareRackLabels } from "../../../site/types/hardware_rack_labels.type";
import type { HardwareRackSlot } from "../../../site/types/hardware_rack_slot.type";
import type { HardwareSlideMode } from "../../../site/types/hardware_slide_mode.type";
import type { HardwareSpringState } from "../../../site/types/hardware_spring_state.type";

const CITY_MONUMENT_COUNT = 19;
const CITY_TOTAL_STEPS = 20;
const CITY_FINALE_STEP = 19;
const CITY_FINALE_SCROLL_START = 0.86;
const CITY_SPOTLIGHT_SCALE = 1.76;

function clampScalar(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

function computeTrackScrollProgress(
  trackTop: number,
  trackHeight: number,
  viewportHeight: number,
  stickyTopPx: number
): number {
  const pinnedViewport = Math.max(120, viewportHeight - stickyTopPx);
  const scrollable = Math.max(1, trackHeight - pinnedViewport);
  const scrolled = stickyTopPx - trackTop;

  return clampScalar(scrolled / scrollable, 0, 1);
}

function stepFromScrollProgress(progress: number): number {
  const clamped = clampScalar(progress, 0, 1);

  if (clamped >= CITY_FINALE_SCROLL_START) {
    return CITY_FINALE_STEP;
  }

  const band = CITY_FINALE_SCROLL_START / CITY_MONUMENT_COUNT;

  return Math.min(CITY_MONUMENT_COUNT - 1, Math.floor(clamped / band));
}

function scrollProgressForStep(step: number): number {
  const safeStep = Math.round(clampScalar(step, 0, CITY_FINALE_STEP));

  if (safeStep >= CITY_FINALE_STEP) {
    return 0.94;
  }

  const band = CITY_FINALE_SCROLL_START / CITY_MONUMENT_COUNT;

  return (safeStep + 0.5) * band;
}

function revealedCountForStep(step: number, fullCityOverview: boolean): number {
  if (fullCityOverview || step >= CITY_FINALE_STEP) {
    return CITY_MONUMENT_COUNT;
  }

  return Math.round(clampScalar(step + 1, 1, CITY_MONUMENT_COUNT));
}

function computeCameraTarget(
  monument: HardwareCityMonument | undefined,
  fullCityOverview: boolean,
  cityWidth: number,
  cityHeight: number
): HardwareCityCameraTarget {
  const centerX = cityWidth / 2;
  const centerY = cityHeight / 2;

  if (fullCityOverview || monument === undefined) {
    return {
      scale: 1,
      focusX: centerX,
      focusY: centerY
    };
  }

  const marginX = 135;
  const marginY = 120;

  return {
    scale: CITY_SPOTLIGHT_SCALE,
    focusX: clampScalar(monument.focusScreen[0], marginX, cityWidth - marginX),
    focusY: clampScalar(monument.focusScreen[1], marginY, cityHeight - marginY)
  };
}

function stepCriticallyDampedSpring(
  state: HardwareSpringState,
  target: number,
  dtSeconds: number,
  omega: number,
  calm: boolean
): boolean {
  if (calm) {
    state.x = target;
    state.v = 0;

    return false;
  }

  const substeps = 4;
  const h = clampScalar(dtSeconds, 0.001, 1 / 24) / substeps;
  const w2 = omega * omega;
  const twoW = 2 * omega;

  for (let sub = 0; sub < substeps; sub++) {
    const accel = w2 * (target - state.x) - twoW * state.v;
    state.v += accel * h;
    state.x += state.v * h;
  }

  if (Math.abs(target - state.x) < 0.0004 && Math.abs(state.v) < 0.0004) {
    state.x = target;
    state.v = 0;

    return false;
  }

  return true;
}

function formatCameraTransform(
  scale: number,
  focusX: number,
  focusY: number,
  cityWidth: number,
  cityHeight: number
): string {
  const s = Math.round(scale * 10000) / 10000;
  const tx = Math.round((cityWidth / 2 - s * focusX) * 100) / 100;
  const ty = Math.round((cityHeight / 2 - s * focusY) * 100) / 100;

  if (Math.abs(s - 1) < 0.0006 && Math.abs(tx) < 0.08 && Math.abs(ty) < 0.08) {
    return "";
  }

  return `translate(${tx} ${ty}) scale(${s})`;
}

function formatStepCounter(step: number): string {
  const display = Math.round(clampScalar(step + 1, 1, CITY_TOTAL_STEPS));
  const padded = String(display).padStart(2, "0");

  return `${padded} / ${CITY_TOTAL_STEPS}`;
}

function formatCityReadout(
  slot: HardwareRackSlot,
  revealedCount: number,
  fullCityOverview: boolean,
  scale: number,
  labels: HardwareRackLabels
): string {
  const phase = fullCityOverview ? labels.stateMetropolis : labels.stateSpotlight;
  const zoomText = `${scale.toFixed(2)}x`;
  const primaryMetric =
    slot.grpcServed > 0
      ? `${slot.grpcServed} RPC`
      : slot.httpRoutes > 0
        ? `${slot.httpRoutes} HTTP`
        : `${slot.outboundCalls} CALL`;

  return `${slot.gridCoord} · ${slot.modelCode} · ${revealedCount}/${CITY_MONUMENT_COUNT} · ${primaryMetric} · ${zoomText} ${phase}`;
}

function roundFixed(value: number, digits: number): string {
  const factor = 10 ** digits;
  const rounded = Math.round(value * factor) / factor;

  return Object.is(rounded, -0) ? "0" : String(rounded);
}

function computeIsoSpinMatrix(
  cx: number,
  cy: number,
  ux: number,
  uy: number,
  vx: number,
  vy: number,
  angleRad: number
): string {
  const det = ux * vy - vx * uy;

  if (Math.abs(det) < 1e-9) {
    return "";
  }

  const cosA = Math.cos(angleRad);
  const sinA = Math.sin(angleRad);
  const mr00 = ux * cosA + vx * sinA;
  const mr01 = -ux * sinA + vx * cosA;
  const mr10 = uy * cosA + vy * sinA;
  const mr11 = -uy * sinA + vy * cosA;
  const invDet = 1 / det;

  const a = (mr00 * vy - mr01 * uy) * invDet;
  const b = (mr10 * vy - mr11 * uy) * invDet;
  const c = (-mr00 * vx + mr01 * ux) * invDet;
  const d = (-mr10 * vx + mr11 * ux) * invDet;
  const e = cx - (a * cx + c * cy);
  const f = cy - (b * cx + d * cy);

  return `matrix(${roundFixed(a, 5)} ${roundFixed(b, 5)} ${roundFixed(c, 5)} ${roundFixed(d, 5)} ${roundFixed(e, 2)} ${roundFixed(f, 2)})`;
}

function computeOscAngle(
  t: number,
  speed: number,
  amp: number,
  phase: number
): number {
  const w = phase + t * speed;

  return amp * (0.78 * Math.sin(w) + 0.22 * Math.sin(2.15 * w + 1.3));
}

function computeSlideFactor(
  t: number,
  speed: number,
  phase: number,
  mode: HardwareSlideMode
): number {
  const theta = phase + t * speed;

  if (mode === "tap") {
    const wave = Math.sin(theta);

    if (wave <= 0.72) {
      return 0;
    }

    const norm = (wave - 0.72) / 0.28;

    return norm * norm * (3 - 2 * norm);
  }

  return 0.5 - 0.5 * Math.cos(theta);
}

export {
  CITY_FINALE_SCROLL_START,
  CITY_FINALE_STEP,
  CITY_MONUMENT_COUNT,
  CITY_SPOTLIGHT_SCALE,
  CITY_TOTAL_STEPS,
  clampScalar,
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
};
