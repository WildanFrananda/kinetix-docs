import type { RestCatalogueKey } from "./rest_catalogue_key.type";

export type ProtocolSnippet = {
  readonly title: RestCatalogueKey;
  readonly lang: "text" | "json" | "http";
  readonly code: string;
};
