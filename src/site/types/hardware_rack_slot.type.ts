import type { HardwareBayId } from "./hardware_bay_id.type";
import type { HardwareRepoId } from "./hardware_repo_id.type";

type HardwareRackSlot = {
  readonly id: HardwareRepoId;
  readonly plotOrder: number;
  readonly gridCoord: string;
  readonly slotUnit: string;
  readonly modelCode: string;
  readonly name: string;
  readonly repoSlug: string;
  readonly bay: Exclude<HardwareBayId, "all">;
  readonly bayLabel: string;
  readonly hardwareTitle: string;
  readonly mechanismNote: string;
  readonly owns: string;
  readonly languageName: string;
  readonly languageLogoUrl: string | undefined;
  readonly frameworkName: string;
  readonly frameworkLogoUrl: string | undefined;
  readonly releaseTag: string;
  readonly grpcServed: number;
  readonly outboundCalls: number;
  readonly httpRoutes: number;
  readonly stores: readonly string[];
  readonly deployed: boolean;
  readonly repository: string;
  readonly docHref: string;
};

export type { HardwareRackSlot };
