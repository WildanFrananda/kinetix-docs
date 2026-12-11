import type { HardwareBayId } from "./hardware_bay_id.type";

type HardwareBayTab = {
  readonly id: HardwareBayId;
  readonly code: string;
  readonly label: string;
  readonly count: number;
};

export type { HardwareBayTab };
