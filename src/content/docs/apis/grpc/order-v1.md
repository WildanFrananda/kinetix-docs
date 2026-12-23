---
title: "order.v1"
description: "The order.v1 gRPC package in kinetix-contracts 1.16.0: its services, messages and enums."
editUrl: false
---

<div class="grpc-reference">

Generated from release [1.16.0](https://www.npmjs.com/package/kinetix-contracts/v/1.16.0) of kinetix-contracts: [`order/v1/lifecycle.proto`](https://github.com/WildanFrananda/kinetix-contracts/blob/cf8c783eabc29032adafbfeabcd58c5286e155c0/proto/order/v1/lifecycle.proto), [`order/v1/order.proto`](https://github.com/WildanFrananda/kinetix-contracts/blob/cf8c783eabc29032adafbfeabcd58c5286e155c0/proto/order/v1/order.proto). Servers and callers are those on the [system map](/architecture/system-map/); a dash means the map records none.

## Services

### OrderLifecycleService

[`order/v1/lifecycle.proto:9`](https://github.com/WildanFrananda/kinetix-contracts/blob/cf8c783eabc29032adafbfeabcd58c5286e155c0/proto/order/v1/lifecycle.proto#L9)

| RPC | Request → response | Served by | Called by |
| --- | --- | --- | --- |
| [`LifecycleEventsSince`](https://github.com/WildanFrananda/kinetix-contracts/blob/cf8c783eabc29032adafbfeabcd58c5286e155c0/proto/order/v1/lifecycle.proto#L10) | [`LifecycleEventsSinceRequest`](#lifecycleeventssincerequest) → [`LifecycleEventsSinceResponse`](#lifecycleeventssinceresponse) | [order](/services/order/) | [notary](https://github.com/WildanFrananda/kinetix-notary-service/blob/8446176813c354716d77ca6591038633871bcda5/internal/feeds/lifecycle_feed.go#L50) |

### OrderService

[`order/v1/order.proto:8`](https://github.com/WildanFrananda/kinetix-contracts/blob/cf8c783eabc29032adafbfeabcd58c5286e155c0/proto/order/v1/order.proto#L8)

| RPC | Request → response | Served by | Called by |
| --- | --- | --- | --- |
| [`GetOrderDetails`](https://github.com/WildanFrananda/kinetix-contracts/blob/cf8c783eabc29032adafbfeabcd58c5286e155c0/proto/order/v1/order.proto#L9) | [`GetOrderDetailsRequest`](#getorderdetailsrequest) → [`GetOrderDetailsResponse`](#getorderdetailsresponse) | [order](/services/order/) | [review](https://github.com/WildanFrananda/kinetix-review-service/blob/e3ca897c68947dd7ba4a47f04355e5e91da9afa8/app/Clients/GrpcOrderClient.php#L79) |
| [`ListOrdersForPrincipal`](https://github.com/WildanFrananda/kinetix-contracts/blob/cf8c783eabc29032adafbfeabcd58c5286e155c0/proto/order/v1/order.proto#L10) | [`ListOrdersForPrincipalRequest`](#listordersforprincipalrequest) → [`ListOrdersForPrincipalResponse`](#listordersforprincipalresponse) | [order](/services/order/) | — |
| [`FulfillmentPacked`](https://github.com/WildanFrananda/kinetix-contracts/blob/cf8c783eabc29032adafbfeabcd58c5286e155c0/proto/order/v1/order.proto#L11) | [`FulfillmentPackedRequest`](#fulfillmentpackedrequest) → [`FulfillmentPackedResponse`](#fulfillmentpackedresponse) | [order](/services/order/) | [warehouse](https://github.com/WildanFrananda/kinetix-warehouse-service/blob/07fc2707413de029830bd1364e722a41b8285d81/app/clients/order/grpc_client.rb#L60) |
| [`OrderDelivered`](https://github.com/WildanFrananda/kinetix-contracts/blob/cf8c783eabc29032adafbfeabcd58c5286e155c0/proto/order/v1/order.proto#L12) | [`OrderDeliveredRequest`](#orderdeliveredrequest) → [`OrderDeliveredResponse`](#orderdeliveredresponse) | [order](/services/order/) | [matching](https://github.com/WildanFrananda/kinetix-matching-service/blob/461281a718a31994f8697198c469b041dd62128f/lib/kinetix_matching/clients/order_grpc.ex#L58) |
| [`OpenReturn`](https://github.com/WildanFrananda/kinetix-contracts/blob/cf8c783eabc29032adafbfeabcd58c5286e155c0/proto/order/v1/order.proto#L13) | [`OpenReturnRequest`](#openreturnrequest) → [`OpenReturnResponse`](#openreturnresponse) | [order](/services/order/) | [warehouse](https://github.com/WildanFrananda/kinetix-warehouse-service/blob/07fc2707413de029830bd1364e722a41b8285d81/app/clients/order/grpc_client.rb#L86) |
| [`ReturnGoodsReceived`](https://github.com/WildanFrananda/kinetix-contracts/blob/cf8c783eabc29032adafbfeabcd58c5286e155c0/proto/order/v1/order.proto#L14) | [`ReturnGoodsReceivedRequest`](#returngoodsreceivedrequest) → [`ReturnGoodsReceivedResponse`](#returngoodsreceivedresponse) | [order](/services/order/) | [warehouse](https://github.com/WildanFrananda/kinetix-warehouse-service/blob/07fc2707413de029830bd1364e722a41b8285d81/app/clients/order/grpc_client.rb#L119) |
| [`OrdersChangedSince`](https://github.com/WildanFrananda/kinetix-contracts/blob/cf8c783eabc29032adafbfeabcd58c5286e155c0/proto/order/v1/order.proto#L15) | [`OrdersChangedSinceRequest`](#orderschangedsincerequest) → [`OrdersChangedSinceResponse`](#orderschangedsinceresponse) | [order](/services/order/) | [search](https://github.com/WildanFrananda/kinetix-search-service/blob/ba054100e0e91fd9640842c0035b514d923f674e/internal/orderclient/client.go#L54) |
| [`GetOrderCallContext`](https://github.com/WildanFrananda/kinetix-contracts/blob/cf8c783eabc29032adafbfeabcd58c5286e155c0/proto/order/v1/order.proto#L16) | [`GetOrderCallContextRequest`](#getordercallcontextrequest) → [`GetOrderCallContextResponse`](#getordercallcontextresponse) | [order](/services/order/) | [communication](https://github.com/WildanFrananda/kinetix-communication-service/blob/ac1c7b447d80e0922364425dd08845025ce53960/src/adapters/grpc/GrpcOrderCallAuthorizer.cpp#L139) |

## Messages

### LifecycleEvent

[`order/v1/lifecycle.proto:32`](https://github.com/WildanFrananda/kinetix-contracts/blob/cf8c783eabc29032adafbfeabcd58c5286e155c0/proto/order/v1/lifecycle.proto#L32)

| Field | Number | Type |
| --- | --- | --- |
| `position` | 1 | [`common.v1.LogCursor`](/apis/grpc/common-v1/#logcursor) |
| `order_number` | 2 | `string` |
| `kind` | 3 | [`LifecycleEventKind`](#lifecycleeventkind) |
| `from_status` | 4 | [`common.v1.OrderStatus`](/apis/grpc/common-v1/#orderstatus) |
| `to_status` | 5 | [`common.v1.OrderStatus`](/apis/grpc/common-v1/#orderstatus) |
| `return_number` | 6 | `string` |
| `return_status` | 7 | [`ReturnStatus`](#returnstatus) |
| `actor_kind` | 8 | [`LifecycleActorKind`](#lifecycleactorkind) |
| `actor_principal_id` | 9 | `string` |
| `buyer_principal_id` | 10 | `string` |
| `merchant_principal_id` | 11 | `string` |
| `occurred_at` | 12 | `google.protobuf.Timestamp` |

### LifecycleEventsSinceRequest

[`order/v1/lifecycle.proto:47`](https://github.com/WildanFrananda/kinetix-contracts/blob/cf8c783eabc29032adafbfeabcd58c5286e155c0/proto/order/v1/lifecycle.proto#L47)

| Field | Number | Type |
| --- | --- | --- |
| `after` | 1 | [`common.v1.LogCursor`](/apis/grpc/common-v1/#logcursor) |
| `limit` | 2 | `int32` |

### LifecycleEventsSinceResponse

[`order/v1/lifecycle.proto:52`](https://github.com/WildanFrananda/kinetix-contracts/blob/cf8c783eabc29032adafbfeabcd58c5286e155c0/proto/order/v1/lifecycle.proto#L52)

| Field | Number | Type |
| --- | --- | --- |
| `events` | 1 | `repeated` [`LifecycleEvent`](#lifecycleevent) |
| `next` | 2 | [`common.v1.LogCursor`](/apis/grpc/common-v1/#logcursor) |
| `has_more` | 3 | `bool` |

### OpenReturnRequest

[`order/v1/order.proto:27`](https://github.com/WildanFrananda/kinetix-contracts/blob/cf8c783eabc29032adafbfeabcd58c5286e155c0/proto/order/v1/order.proto#L27)

| Field | Number | Type |
| --- | --- | --- |
| `order_number` | 1 | `string` |
| `merchant_principal_id` | 2 | `string` |
| `reason` | 3 | `string` |
| `idempotency_key` | 4 | [`common.v1.IdempotencyKey`](/apis/grpc/common-v1/#idempotencykey) |

### OpenReturnResponse

[`order/v1/order.proto:34`](https://github.com/WildanFrananda/kinetix-contracts/blob/cf8c783eabc29032adafbfeabcd58c5286e155c0/proto/order/v1/order.proto#L34)

| Field | Number | Type |
| --- | --- | --- |
| `success` | 1 | `bool` |
| `return_number` | 2 | `string` |
| `status` | 3 | [`ReturnStatus`](#returnstatus) |
| `already_open` | 4 | `bool` |
| `error` | 5 | [`common.v1.ErrorDetail`](/apis/grpc/common-v1/#errordetail) |

### ReturnedLine

[`order/v1/order.proto:42`](https://github.com/WildanFrananda/kinetix-contracts/blob/cf8c783eabc29032adafbfeabcd58c5286e155c0/proto/order/v1/order.proto#L42)

| Field | Number | Type |
| --- | --- | --- |
| `sku` | 1 | `string` |
| `quantity` | 2 | `int32` |

### ReturnGoodsReceivedRequest

[`order/v1/order.proto:47`](https://github.com/WildanFrananda/kinetix-contracts/blob/cf8c783eabc29032adafbfeabcd58c5286e155c0/proto/order/v1/order.proto#L47)

| Field | Number | Type |
| --- | --- | --- |
| `return_number` | 1 | `string` |
| `merchant_principal_id` | 2 | `string` |
| `lines` | 3 | `repeated` [`ReturnedLine`](#returnedline) |
| `bin_code` | 4 | `string` |
| `received_at` | 5 | `string` |
| `idempotency_key` | 6 | [`common.v1.IdempotencyKey`](/apis/grpc/common-v1/#idempotencykey) |

### ReturnGoodsReceivedResponse

[`order/v1/order.proto:56`](https://github.com/WildanFrananda/kinetix-contracts/blob/cf8c783eabc29032adafbfeabcd58c5286e155c0/proto/order/v1/order.proto#L56)

| Field | Number | Type |
| --- | --- | --- |
| `accepted` | 1 | `bool` |
| `already_recorded` | 2 | `bool` |
| `status` | 3 | [`ReturnStatus`](#returnstatus) |
| `error` | 4 | [`common.v1.ErrorDetail`](/apis/grpc/common-v1/#errordetail) |

### OrderDeliveredRequest

[`order/v1/order.proto:63`](https://github.com/WildanFrananda/kinetix-contracts/blob/cf8c783eabc29032adafbfeabcd58c5286e155c0/proto/order/v1/order.proto#L63)

| Field | Number | Type |
| --- | --- | --- |
| `order_number` | 1 | `string` |
| `driver_principal_id` | 2 | `string` |
| `delivered_at` | 3 | `string` |

### OrderDeliveredResponse

[`order/v1/order.proto:69`](https://github.com/WildanFrananda/kinetix-contracts/blob/cf8c783eabc29032adafbfeabcd58c5286e155c0/proto/order/v1/order.proto#L69)

| Field | Number | Type |
| --- | --- | --- |
| `accepted` | 1 | `bool` |
| `already_delivered` | 2 | `bool` |
| `error` | 3 | [`common.v1.ErrorDetail`](/apis/grpc/common-v1/#errordetail) |

### FulfillmentPackedRequest

[`order/v1/order.proto:75`](https://github.com/WildanFrananda/kinetix-contracts/blob/cf8c783eabc29032adafbfeabcd58c5286e155c0/proto/order/v1/order.proto#L75)

| Field | Number | Type |
| --- | --- | --- |
| `merchant_principal_id` | 1 | `string` |
| `order_number` | 2 | `string` |
| `fulfillment_task_id` | 3 | `string` |

### FulfillmentPackedResponse

[`order/v1/order.proto:81`](https://github.com/WildanFrananda/kinetix-contracts/blob/cf8c783eabc29032adafbfeabcd58c5286e155c0/proto/order/v1/order.proto#L81)

| Field | Number | Type |
| --- | --- | --- |
| `success` | 1 | `bool` |
| `already_packed` | 2 | `bool` |
| `dispatch_ref` | 3 | `string` |
| `error` | 4 | [`common.v1.ErrorDetail`](/apis/grpc/common-v1/#errordetail) |

### GetOrderDetailsRequest

[`order/v1/order.proto:88`](https://github.com/WildanFrananda/kinetix-contracts/blob/cf8c783eabc29032adafbfeabcd58c5286e155c0/proto/order/v1/order.proto#L88)

| Field | Number | Type |
| --- | --- | --- |
| `order_id` | 1 | `string` |

### OrderLine

[`order/v1/order.proto:92`](https://github.com/WildanFrananda/kinetix-contracts/blob/cf8c783eabc29032adafbfeabcd58c5286e155c0/proto/order/v1/order.proto#L92)

| Field | Number | Type |
| --- | --- | --- |
| `product_id` | 1 | `string` |
| `product_title` | 2 | `string` |
| `unit_price` | 3 | [`common.v1.Money`](/apis/grpc/common-v1/#money) |
| `quantity` | 4 | `int32` |
| `line_subtotal` | 5 | [`common.v1.Money`](/apis/grpc/common-v1/#money) |

### GetOrderDetailsResponse

[`order/v1/order.proto:100`](https://github.com/WildanFrananda/kinetix-contracts/blob/cf8c783eabc29032adafbfeabcd58c5286e155c0/proto/order/v1/order.proto#L100)

| Field | Number | Type |
| --- | --- | --- |
| `found` | 1 | `bool` |
| `order_id` | 2 | `string` |
| `order_number` | 3 | `string` |
| `customer_principal_id` | 4 | `string` |
| `status` | 5 | [`common.v1.OrderStatus`](/apis/grpc/common-v1/#orderstatus) |
| `subtotal` | 6 | [`common.v1.Money`](/apis/grpc/common-v1/#money) |
| `discount_amount` | 7 | [`common.v1.Money`](/apis/grpc/common-v1/#money) |
| `shipping_fee` | 8 | [`common.v1.Money`](/apis/grpc/common-v1/#money) |
| `final_total` | 9 | [`common.v1.Money`](/apis/grpc/common-v1/#money) |
| `lines` | 10 | `repeated` [`OrderLine`](#orderline) |
| `shipping_address` | 11 | [`common.v1.Address`](/apis/grpc/common-v1/#address) |
| `merchant_principal_id` | 12 | `string` |
| `driver_principal_id` | 13 | `string` |

### ListOrdersForPrincipalRequest

[`order/v1/order.proto:116`](https://github.com/WildanFrananda/kinetix-contracts/blob/cf8c783eabc29032adafbfeabcd58c5286e155c0/proto/order/v1/order.proto#L116)

| Field | Number | Type |
| --- | --- | --- |
| `principal_id` | 1 | `string` |
| `status` | 2 | [`common.v1.OrderStatus`](/apis/grpc/common-v1/#orderstatus) |
| `page` | 3 | `int32` |
| `page_size` | 4 | `int32` |

### ListOrdersForPrincipalResponse

[`order/v1/order.proto:123`](https://github.com/WildanFrananda/kinetix-contracts/blob/cf8c783eabc29032adafbfeabcd58c5286e155c0/proto/order/v1/order.proto#L123)

| Field | Number | Type |
| --- | --- | --- |
| `orders` | 1 | `repeated` [`GetOrderDetailsResponse`](#getorderdetailsresponse) |
| `total_count` | 2 | `int32` |

### OrderCursor

[`order/v1/order.proto:128`](https://github.com/WildanFrananda/kinetix-contracts/blob/cf8c783eabc29032adafbfeabcd58c5286e155c0/proto/order/v1/order.proto#L128)

| Field | Number | Type |
| --- | --- | --- |
| `updated_through` | 1 | `google.protobuf.Timestamp` |
| `last_order_number` | 2 | `string` |
| `transaction_id` | 3 | `optional uint64` |

### OrderRecord

[`order/v1/order.proto:134`](https://github.com/WildanFrananda/kinetix-contracts/blob/cf8c783eabc29032adafbfeabcd58c5286e155c0/proto/order/v1/order.proto#L134)

| Field | Number | Type |
| --- | --- | --- |
| `order_number` | 1 | `string` |
| `buyer_principal_id` | 2 | `string` |
| `merchant_principal_id` | 3 | `string` |
| `status` | 4 | [`common.v1.OrderStatus`](/apis/grpc/common-v1/#orderstatus) |
| `line_titles` | 5 | `repeated string` |
| `placed_at` | 6 | `google.protobuf.Timestamp` |
| `updated_at` | 7 | `google.protobuf.Timestamp` |

### OrdersChangedSinceRequest

[`order/v1/order.proto:144`](https://github.com/WildanFrananda/kinetix-contracts/blob/cf8c783eabc29032adafbfeabcd58c5286e155c0/proto/order/v1/order.proto#L144)

| Field | Number | Type |
| --- | --- | --- |
| `cursor` | 1 | [`OrderCursor`](#ordercursor) |
| `limit` | 2 | `int32` |

### OrdersChangedSinceResponse

[`order/v1/order.proto:149`](https://github.com/WildanFrananda/kinetix-contracts/blob/cf8c783eabc29032adafbfeabcd58c5286e155c0/proto/order/v1/order.proto#L149)

| Field | Number | Type |
| --- | --- | --- |
| `upserted` | 1 | `repeated` [`OrderRecord`](#orderrecord) |
| `next` | 2 | [`OrderCursor`](#ordercursor) |
| `has_more` | 3 | `bool` |

### GetOrderCallContextRequest

[`order/v1/order.proto:155`](https://github.com/WildanFrananda/kinetix-contracts/blob/cf8c783eabc29032adafbfeabcd58c5286e155c0/proto/order/v1/order.proto#L155)

| Field | Number | Type |
| --- | --- | --- |
| `order_number` | 1 | `string` |

### GetOrderCallContextResponse

[`order/v1/order.proto:159`](https://github.com/WildanFrananda/kinetix-contracts/blob/cf8c783eabc29032adafbfeabcd58c5286e155c0/proto/order/v1/order.proto#L159)

| Field | Number | Type |
| --- | --- | --- |
| `found` | 1 | `bool` |
| `order_id` | 2 | `string` |
| `order_number` | 3 | `string` |
| `status` | 4 | [`common.v1.OrderStatus`](/apis/grpc/common-v1/#orderstatus) |
| `customer_principal_id` | 5 | `string` |
| `merchant_principal_id` | 6 | `string` |
| `driver_principal_id` | 7 | `string` |

## Enums

### LifecycleEventKind

[`order/v1/lifecycle.proto:13`](https://github.com/WildanFrananda/kinetix-contracts/blob/cf8c783eabc29032adafbfeabcd58c5286e155c0/proto/order/v1/lifecycle.proto#L13)

| Name | Number |
| --- | --- |
| `LIFECYCLE_EVENT_KIND_UNSPECIFIED` | 0 |
| `LIFECYCLE_EVENT_KIND_STATUS_CHANGED` | 1 |
| `LIFECYCLE_EVENT_KIND_RETURN_OPENED` | 2 |
| `LIFECYCLE_EVENT_KIND_RETURN_GOODS_RECEIVED` | 3 |
| `LIFECYCLE_EVENT_KIND_RETURN_RESOLVED` | 4 |
| `LIFECYCLE_EVENT_KIND_RETURN_REJECTED` | 5 |
| `LIFECYCLE_EVENT_KIND_BASELINE` | 6 |

### LifecycleActorKind

[`order/v1/lifecycle.proto:23`](https://github.com/WildanFrananda/kinetix-contracts/blob/cf8c783eabc29032adafbfeabcd58c5286e155c0/proto/order/v1/lifecycle.proto#L23)

| Name | Number |
| --- | --- |
| `LIFECYCLE_ACTOR_KIND_UNSPECIFIED` | 0 |
| `LIFECYCLE_ACTOR_KIND_BUYER` | 1 |
| `LIFECYCLE_ACTOR_KIND_MERCHANT` | 2 |
| `LIFECYCLE_ACTOR_KIND_DRIVER` | 3 |
| `LIFECYCLE_ACTOR_KIND_ADMIN` | 4 |
| `LIFECYCLE_ACTOR_KIND_SYSTEM` | 5 |

### ReturnStatus

[`order/v1/order.proto:19`](https://github.com/WildanFrananda/kinetix-contracts/blob/cf8c783eabc29032adafbfeabcd58c5286e155c0/proto/order/v1/order.proto#L19)

| Name | Number |
| --- | --- |
| `RETURN_STATUS_UNSPECIFIED` | 0 |
| `RETURN_STATUS_OPEN` | 1 |
| `RETURN_STATUS_GOODS_RECEIVED` | 2 |
| `RETURN_STATUS_RESOLVED` | 3 |
| `RETURN_STATUS_REJECTED` | 4 |

</div>
