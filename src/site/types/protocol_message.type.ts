import type { SourceLink } from "../../diagrams/types/source_link.type";
import type { JsonValue } from "./json_value.type";
import type { ProtocolDirection } from "./protocol_direction.type";
import type { ProtocolKind } from "./protocol_kind.type";
import type { ProtocolOutcome } from "./protocol_outcome.type";
import type { RestCatalogueKey } from "./rest_catalogue_key.type";
import type { RestField } from "./rest_field.type";
import type { RestService } from "./rest_service.type";

export type ProtocolMessage = {
  readonly id: string;
  readonly channel: string;
  readonly service: RestService;
  readonly protocol: ProtocolKind;
  readonly direction: ProtocolDirection;
  readonly address: string;
  readonly summary: RestCatalogueKey;
  readonly delivery: RestCatalogueKey;
  readonly schema: {
    readonly label: string;
    readonly href: string;
  };
  readonly fields: readonly RestField[];
  readonly properties?: readonly string[];
  readonly json?: JsonValue;
  readonly raw?: string;
  readonly outcomes: readonly ProtocolOutcome[];
  readonly source: SourceLink;
};
