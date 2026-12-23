---
title: "gRPC packages"
description: "Every gRPC package in kinetix-contracts 1.16.0, with the services that serve it on the system map."
editUrl: false
sidebar:
  label: "Overview"
  order: 0
---

<div class="grpc-reference">

Every gRPC service and message in Kinetix is defined once, in [kinetix-contracts](https://github.com/WildanFrananda/kinetix-contracts); no service repository keeps a .proto file of its own. These pages are generated from release [1.16.0](https://www.npmjs.com/package/kinetix-contracts/v/1.16.0) of its npm package, whose .proto files are those of commit [`cf8c783`](https://github.com/WildanFrananda/kinetix-contracts/tree/cf8c783eabc29032adafbfeabcd58c5286e155c0), so nothing below is written by hand. Who serves an RPC and who calls it come from the [system map](/architecture/system-map/): each caller links to the line of code that makes the call, and a dash means the map records none.

| Package | Served by | Services | RPCs | Messages | Enums |
| --- | --- | --- | --- | --- | --- |
| [`catalog.v1`](/apis/grpc/catalog-v1/) | [catalog](/services/catalog/) | 1 | 3 | 8 | 0 |
| [`common.v1`](/apis/grpc/common-v1/) | — | 0 | 0 | 7 | 3 |
| [`communication.v1`](/apis/grpc/communication-v1/) | — | 0 | 0 | 32 | 6 |
| [`fleet.v1`](/apis/grpc/fleet-v1/) | [matching](/services/matching/) | 2 | 6 | 14 | 1 |
| [`fulfillment.v1`](/apis/grpc/fulfillment-v1/) | [matching](/services/matching/), [warehouse](/services/warehouse/) | 4 | 12 | 27 | 0 |
| [`geo.v1`](/apis/grpc/geo-v1/) | [identity](/services/identity/) | 1 | 2 | 4 | 2 |
| [`identity.v1`](/apis/grpc/identity-v1/) | [identity](/services/identity/) | 1 | 7 | 17 | 3 |
| [`insight.v1`](/apis/grpc/insight-v1/) | — | 1 | 5 | 15 | 2 |
| [`notary.v1`](/apis/grpc/notary-v1/) | — | 1 | 1 | 6 | 0 |
| [`notification.v1`](/apis/grpc/notification-v1/) | [notification](/services/notification/) | 1 | 5 | 11 | 5 |
| [`order.v1`](/apis/grpc/order-v1/) | [order](/services/order/) | 2 | 9 | 23 | 3 |
| [`payment.v1`](/apis/grpc/payment-v1/) | [payment](/services/payment/) | 3 | 8 | 15 | 2 |
| [`pricing.v1`](/apis/grpc/pricing-v1/) | [pricing](/services/pricing/) | 1 | 6 | 16 | 2 |
| [`quantum.v1`](/apis/grpc/quantum-v1/) | — | 1 | 6 | 14 | 5 |
| [`returns.v1`](/apis/grpc/returns-v1/) | — | 1 | 2 | 4 | 0 |
| [`review.v1`](/apis/grpc/review-v1/) | [review](/services/review/) | 1 | 1 | 3 | 1 |
| [`search.v1`](/apis/grpc/search-v1/) | [search](/services/search/) | 1 | 2 | 9 | 1 |
| [`shipping.v1`](/apis/grpc/shipping-v1/) | [matching](/services/matching/) | 1 | 1 | 3 | 0 |

</div>
