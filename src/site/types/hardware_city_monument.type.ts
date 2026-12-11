import type { HardwareRepoId } from "./hardware_repo_id.type";

type HardwareCityMonument = {
  readonly id: HardwareRepoId;
  readonly order: number;
  readonly plotCenter: readonly [number, number, number];
  readonly focusScreen: readonly [number, number];
  readonly depthKey: number;
  readonly partCount: number;
};

export type { HardwareCityMonument };
