import type { CatalogueKey } from "../../diagrams/types/catalogue_key.type";
import type { HardwareBayId } from "./hardware_bay_id.type";
import type { HardwareRepoId } from "./hardware_repo_id.type";
import type { LogoName } from "./logo_name.type";
import type { RestService } from "./rest_service.type";

type HardwareSlotBlueprint = {
  readonly id: HardwareRepoId;
  readonly plotOrder: number;
  readonly gridCoord: string;
  readonly slotUnit: string;
  readonly modelCode: string;
  readonly name: string;
  readonly repoSlug: string;
  readonly bay: Exclude<HardwareBayId, "all">;
  readonly ownsKey: CatalogueKey;
  readonly titleKey: CatalogueKey;
  readonly mechKey: CatalogueKey;
  readonly languageName: string;
  readonly languageLogo?: LogoName;
  readonly frameworkName: string;
  readonly frameworkLogo?: LogoName;
  readonly fallbackRelease: string;
  readonly restService?: RestService;
  readonly mapNodeId?: string;
  readonly docPath: string;
};

export type { HardwareSlotBlueprint };
