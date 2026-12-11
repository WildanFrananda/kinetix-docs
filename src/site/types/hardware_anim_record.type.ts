import type { HardwareAnimKind } from "./hardware_anim_kind.type";
import type { HardwareSlideMode } from "./hardware_slide_mode.type";

type HardwareAnimRecord = {
  readonly el: SVGGElement;
  readonly monumentEl: SVGGElement | null;
  readonly kind: HardwareAnimKind;
  readonly cx: number;
  readonly cy: number;
  readonly ux: number;
  readonly uy: number;
  readonly vx: number;
  readonly vy: number;
  readonly dx: number;
  readonly dy: number;
  readonly speed: number;
  readonly amp: number;
  readonly phase: number;
  readonly mode: HardwareSlideMode;
  clock: number;
};

export type { HardwareAnimRecord };
