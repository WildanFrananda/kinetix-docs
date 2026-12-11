import type { HardwareCityMonument } from "./hardware_city_monument.type";

type HardwareCityBundle = {
  readonly width: number;
  readonly height: number;
  readonly label: string;
  readonly basePartCount: number;
  readonly totalPartCount: number;
  readonly monuments: readonly HardwareCityMonument[];
  readonly svg: string;
};

export type { HardwareCityBundle };
