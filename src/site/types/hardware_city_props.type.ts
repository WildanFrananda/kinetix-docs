import type { HardwareBayTab } from "./hardware_bay_tab.type";
import type { HardwareCityBundle } from "./hardware_city_bundle.type";
import type { HardwareRackLabels } from "./hardware_rack_labels.type";
import type { HardwareRackSlot } from "./hardware_rack_slot.type";

type HardwareCityProps = {
  readonly slots: readonly HardwareRackSlot[];
  readonly tabs: readonly HardwareBayTab[];
  readonly labels: HardwareRackLabels;
  readonly city: HardwareCityBundle;
};

export type { HardwareCityProps };
