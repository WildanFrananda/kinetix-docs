import type { SourceLink } from "../../diagrams/types/source_link.type";
import type { ProtocolKind } from "./protocol_kind.type";
import type { ProtocolOutcome } from "./protocol_outcome.type";
import type { ProtocolSnippet } from "./protocol_snippet.type";
import type { RestCatalogueKey } from "./rest_catalogue_key.type";
import type { RestField } from "./rest_field.type";
import type { RestService } from "./rest_service.type";

export type ProtocolChannel = {
  readonly id: string;
  readonly service: RestService;
  readonly protocol: ProtocolKind;
  readonly badge: string;
  readonly address: string;
  readonly summary: RestCatalogueKey;
  readonly transport: RestCatalogueKey;
  readonly access: RestCatalogueKey;
  readonly limits?: RestCatalogueKey;
  readonly fields: readonly RestField[];
  readonly snippets: readonly ProtocolSnippet[];
  readonly outcomes: readonly ProtocolOutcome[];
  readonly source: SourceLink;
};
