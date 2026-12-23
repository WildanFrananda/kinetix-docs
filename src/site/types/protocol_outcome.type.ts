import type { SourceLink } from "../../diagrams/types/source_link.type";
import type { JsonValue } from "./json_value.type";
import type { RestCatalogueKey } from "./rest_catalogue_key.type";
import type { RestTone } from "./rest_tone.type";

export type ProtocolOutcome = {
  readonly badge: string;
  readonly tone: RestTone;
  readonly when: RestCatalogueKey;
  readonly topic?: string;
  readonly properties?: readonly string[];
  readonly json?: JsonValue;
  readonly raw?: string;
  readonly source: SourceLink;
};
