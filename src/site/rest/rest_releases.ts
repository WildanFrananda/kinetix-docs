import type { RestRelease } from "../types/rest_release.type";
import type { RestService } from "../types/rest_service.type";

export const restReleases: Readonly<Record<RestService, RestRelease>> = {
  gateway: {
    repository: "kinetix-api-gateway",
    tag: "v1.14.0",
    commit: "5c31fc4d53c22d0427c72491c2f72bb68c1b5ed7"
  },
  edge: {
    repository: "kinetix-edge-service",
    tag: "v1.4.0",
    commit: "8c0fa9447c9d9fea964540ed1f8d032a3341b702"
  },
  identity: {
    repository: "kinetix-identity-service",
    tag: "v1.7.1",
    commit: "14a5d4291f2e4987e2ef774f68dc3888c509617c"
  },
  catalog: {
    repository: "kinetix-catalog-service",
    tag: "v1.2.3",
    commit: "ab557c90cb3230221c5a504def11fa7df26a6f7a"
  },
  search: {
    repository: "kinetix-search-service",
    tag: "v1.2.2",
    commit: "ba054100e0e91fd9640842c0035b514d923f674e"
  },
  pricing: {
    repository: "kinetix-pricing-service",
    tag: "v1.2.2",
    commit: "0ed7db4cd6fb8d40375cab26dd7ac56ebce16a8a"
  },
  order: {
    repository: "kinetix-order-service",
    tag: "v1.6.0",
    commit: "a0167a3ec43e857e85401924b4bee486e596d4fd"
  },
  review: {
    repository: "kinetix-review-service",
    tag: "v1.4.0",
    commit: "e3ca897c68947dd7ba4a47f04355e5e91da9afa8"
  },
  warehouse: {
    repository: "kinetix-warehouse-service",
    tag: "v1.4.0",
    commit: "07fc2707413de029830bd1364e722a41b8285d81"
  },
  matching: {
    repository: "kinetix-matching-service",
    tag: "v1.6.0",
    commit: "c09bc12e39aa22a5d4bb1b17c65011323a897562"
  },
  payment: {
    repository: "kinetix-payment-service",
    tag: "v1.3.0",
    commit: "146892d5305fcafe0e59f1230b6e1c7b5fe7cd27"
  },
  notary: {
    repository: "kinetix-notary-service",
    tag: "v1.10.1",
    commit: "8446176813c354716d77ca6591038633871bcda5"
  },
  notification: {
    repository: "kinetix-notification-service",
    tag: "v1.3.3",
    commit: "510a1ecf16006e28913c30d9861c95af3af226b9"
  },
  communication: {
    repository: "kinetix-communication-service",
    tag: "v1.1.0",
    commit: "ac1c7b447d80e0922364425dd08845025ce53960"
  },
  seal: {
    repository: "kinetix-seal-service",
    tag: "v1.7.0",
    commit: "e0dcc6be63591d63c440b282cf8fc38ecef3f9d5"
  },
  quantum: {
    repository: "kinetix-quantum-service",
    tag: "v1.1.0",
    commit: "01dcad233ecb2bc34fc6e30e38086f1ce9cfbd5d"
  }
};
