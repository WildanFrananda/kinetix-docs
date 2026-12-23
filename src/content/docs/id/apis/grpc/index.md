---
title: "Paket gRPC"
description: "Setiap paket gRPC di kinetix-contracts 1.16.0, beserta service yang melayaninya menurut peta sistem."
editUrl: false
sidebar:
  label: "Ikhtisar"
  order: 0
sourceHash: "191e10ab0bd7"
---

<div class="grpc-reference">

Setiap service dan message gRPC di Kinetix didefinisikan sekali, di [kinetix-contracts](https://github.com/WildanFrananda/kinetix-contracts); tidak ada repository service yang menyimpan file .proto sendiri. Halaman-halaman ini dibuat otomatis dari rilis [1.16.0](https://www.npmjs.com/package/kinetix-contracts/v/1.16.0) paket npm-nya, yang file .proto-nya adalah milik commit [`cf8c783`](https://github.com/WildanFrananda/kinetix-contracts/tree/cf8c783eabc29032adafbfeabcd58c5286e155c0), jadi tidak ada isi di bawah yang ditulis tangan. Siapa yang melayani sebuah RPC dan siapa yang memanggilnya diambil dari [peta sistem](/id/architecture/system-map/): setiap pemanggil menautkan ke baris kode yang melakukan panggilan itu, dan tanda pisah berarti peta tidak mencatat apa pun.

| Paket | Dilayani oleh | Service | RPC | Message | Enum |
| --- | --- | --- | --- | --- | --- |
| [`catalog.v1`](/id/apis/grpc/catalog-v1/) | [catalog](/id/services/catalog/) | 1 | 3 | 8 | 0 |
| [`common.v1`](/id/apis/grpc/common-v1/) | — | 0 | 0 | 7 | 3 |
| [`communication.v1`](/id/apis/grpc/communication-v1/) | — | 0 | 0 | 32 | 6 |
| [`fleet.v1`](/id/apis/grpc/fleet-v1/) | [matching](/id/services/matching/) | 2 | 6 | 14 | 1 |
| [`fulfillment.v1`](/id/apis/grpc/fulfillment-v1/) | [matching](/id/services/matching/), [warehouse](/id/services/warehouse/) | 4 | 12 | 27 | 0 |
| [`geo.v1`](/id/apis/grpc/geo-v1/) | [identity](/id/services/identity/) | 1 | 2 | 4 | 2 |
| [`identity.v1`](/id/apis/grpc/identity-v1/) | [identity](/id/services/identity/) | 1 | 7 | 17 | 3 |
| [`insight.v1`](/id/apis/grpc/insight-v1/) | — | 1 | 5 | 15 | 2 |
| [`notary.v1`](/id/apis/grpc/notary-v1/) | — | 1 | 1 | 6 | 0 |
| [`notification.v1`](/id/apis/grpc/notification-v1/) | [notification](/id/services/notification/) | 1 | 5 | 11 | 5 |
| [`order.v1`](/id/apis/grpc/order-v1/) | [order](/id/services/order/) | 2 | 9 | 23 | 3 |
| [`payment.v1`](/id/apis/grpc/payment-v1/) | [payment](/id/services/payment/) | 3 | 8 | 15 | 2 |
| [`pricing.v1`](/id/apis/grpc/pricing-v1/) | [pricing](/id/services/pricing/) | 1 | 6 | 16 | 2 |
| [`quantum.v1`](/id/apis/grpc/quantum-v1/) | — | 1 | 6 | 14 | 5 |
| [`returns.v1`](/id/apis/grpc/returns-v1/) | — | 1 | 2 | 4 | 0 |
| [`review.v1`](/id/apis/grpc/review-v1/) | [review](/id/services/review/) | 1 | 1 | 3 | 1 |
| [`search.v1`](/id/apis/grpc/search-v1/) | [search](/id/services/search/) | 1 | 2 | 9 | 1 |
| [`shipping.v1`](/id/apis/grpc/shipping-v1/) | [matching](/id/services/matching/) | 1 | 1 | 3 | 0 |

</div>
