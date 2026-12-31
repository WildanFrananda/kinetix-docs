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
    tag: "v1.9.3",
    commit: "ad57192aa35f3e8f38a5fcac0af27e2c5c8da12c"
  },
  identity: {
    repository: "kinetix-identity-service",
    tag: "v1.9.0",
    commit: "91839fd8b8309b645f210395ab4fba7097cd6f26"
  },
  catalog: {
    repository: "kinetix-catalog-service",
    tag: "v1.2.7",
    commit: "ff5a8c4ed341d29cf9a1a3eb86cc1682d8a60fa6"
  },
  search: {
    repository: "kinetix-search-service",
    tag: "v1.3.0",
    commit: "17b844c1f7e653ccba0008b72bb35b9dc2eea10f"
  },
  pricing: {
    repository: "kinetix-pricing-service",
    tag: "v1.2.2",
    commit: "0ed7db4cd6fb8d40375cab26dd7ac56ebce16a8a"
  },
  order: {
    repository: "kinetix-order-service",
    tag: "v1.9.0",
    commit: "1b244bf594a1c2327ed9db62dfd90553aacc771a"
  },
  review: {
    repository: "kinetix-review-service",
    tag: "v1.5.0",
    commit: "0daa89793145ed5dbe1ab869adc42688ab9799dd"
  },
  warehouse: {
    repository: "kinetix-warehouse-service",
    tag: "v1.4.0",
    commit: "07fc2707413de029830bd1364e722a41b8285d81"
  },
  matching: {
    repository: "kinetix-matching-service",
    tag: "v1.14.0",
    commit: "960e1914735cd080bc2caf9321fc47f46dd319bd"
  },
  payment: {
    repository: "kinetix-payment-service",
    tag: "v1.4.0",
    commit: "8e5ce2f717fcabe2558b3d2c85abcd8b084d9383"
  },
  notary: {
    repository: "kinetix-notary-service",
    tag: "v1.10.1",
    commit: "8446176813c354716d77ca6591038633871bcda5"
  },
  notification: {
    repository: "kinetix-notification-service",
    tag: "v1.4.0",
    commit: "7a6d858fa166492a76f801cbd3ffb9bd7d90e9d0"
  },
  communication: {
    repository: "kinetix-communication-service",
    tag: "v1.1.0",
    commit: "ac1c7b447d80e0922364425dd08845025ce53960"
  },
  seal: {
    repository: "kinetix-seal-service",
    tag: "v1.14.0",
    commit: "cf84f93cae1af59369cba7f15e208012a53ffc0c"
  },
  quantum: {
    repository: "kinetix-quantum-service",
    tag: "v1.1.0",
    commit: "01dcad233ecb2bc34fc6e30e38086f1ce9cfbd5d"
  }
};
