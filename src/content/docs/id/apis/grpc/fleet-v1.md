---
title: "fleet.v1"
description: "Paket gRPC fleet.v1 di kinetix-contracts 1.18.0: service, message, dan enum-nya."
editUrl: false
sourceHash: "b1a0e6c6bbfc"
---

<div class="grpc-reference">

Dibuat otomatis dari rilis [1.18.0](https://www.npmjs.com/package/kinetix-contracts/v/1.18.0) kinetix-contracts: [`fleet/v1/fleet.proto`](https://github.com/WildanFrananda/kinetix-contracts/blob/16331fb37459a679d057e076f2e815edb1ab34d0/proto/fleet/v1/fleet.proto), [`fleet/v1/registry.proto`](https://github.com/WildanFrananda/kinetix-contracts/blob/16331fb37459a679d057e076f2e815edb1ab34d0/proto/fleet/v1/registry.proto). Server dan pemanggil diambil dari [peta sistem](/id/architecture/system-map/); tanda pisah berarti peta tidak mencatat apa pun.

## Service

### CourierTelemetryService

[`fleet/v1/fleet.proto:8`](https://github.com/WildanFrananda/kinetix-contracts/blob/16331fb37459a679d057e076f2e815edb1ab34d0/proto/fleet/v1/fleet.proto#L8)

| RPC | Request → response | Dilayani oleh | Dipanggil oleh |
| --- | --- | --- | --- |
| [`DispatchCourier`](https://github.com/WildanFrananda/kinetix-contracts/blob/16331fb37459a679d057e076f2e815edb1ab34d0/proto/fleet/v1/fleet.proto#L9) | [`DispatchCourierRequest`](#dispatchcourierrequest) → [`DispatchCourierResponse`](#dispatchcourierresponse) | [matching](/id/services/matching/) | [order](https://github.com/WildanFrananda/kinetix-order-service/blob/1b244bf594a1c2327ed9db62dfd90553aacc771a/Application/Fulfillment/CourierDispatcher.cs#L75) |
| [`StreamDriverLocation`](https://github.com/WildanFrananda/kinetix-contracts/blob/16331fb37459a679d057e076f2e815edb1ab34d0/proto/fleet/v1/fleet.proto#L10) | `stream` [`DriverLocationPing`](#driverlocationping) → `stream` [`DriverLocationAck`](#driverlocationack) | — | — |
| [`GetDispatchShadowSnapshot`](https://github.com/WildanFrananda/kinetix-contracts/blob/16331fb37459a679d057e076f2e815edb1ab34d0/proto/fleet/v1/fleet.proto#L11) | [`GetDispatchShadowSnapshotRequest`](#getdispatchshadowsnapshotrequest) → [`GetDispatchShadowSnapshotResponse`](#getdispatchshadowsnapshotresponse) | — | — |
| [`GetDispatchCallContext`](https://github.com/WildanFrananda/kinetix-contracts/blob/16331fb37459a679d057e076f2e815edb1ab34d0/proto/fleet/v1/fleet.proto#L12) | [`GetDispatchCallContextRequest`](#getdispatchcallcontextrequest) → [`GetDispatchCallContextResponse`](#getdispatchcallcontextresponse) | [matching](/id/services/matching/) | [communication](https://github.com/WildanFrananda/kinetix-communication-service/blob/ac1c7b447d80e0922364425dd08845025ce53960/src/adapters/grpc/GrpcOrderCallAuthorizer.cpp#L173) |

### FleetRegistryService

[`fleet/v1/registry.proto:7`](https://github.com/WildanFrananda/kinetix-contracts/blob/16331fb37459a679d057e076f2e815edb1ab34d0/proto/fleet/v1/registry.proto#L7)

| RPC | Request → response | Dilayani oleh | Dipanggil oleh |
| --- | --- | --- | --- |
| [`RegisterDriver`](https://github.com/WildanFrananda/kinetix-contracts/blob/16331fb37459a679d057e076f2e815edb1ab34d0/proto/fleet/v1/registry.proto#L8) | [`RegisterDriverRequest`](#registerdriverrequest) → [`RegisterDriverResponse`](#registerdriverresponse) | — | — |
| [`ActivateDriver`](https://github.com/WildanFrananda/kinetix-contracts/blob/16331fb37459a679d057e076f2e815edb1ab34d0/proto/fleet/v1/registry.proto#L9) | [`ActivateDriverRequest`](#activatedriverrequest) → [`ActivateDriverResponse`](#activatedriverresponse) | — | — |

## Message

### DispatchCourierRequest

[`fleet/v1/fleet.proto:15`](https://github.com/WildanFrananda/kinetix-contracts/blob/16331fb37459a679d057e076f2e815edb1ab34d0/proto/fleet/v1/fleet.proto#L15)

| Field | Nomor | Tipe | Catatan |
| --- | --- | --- | --- |
| `merchant_principal_id` | 1 | `string` |  |
| `order_id` | 2 | `string` |  |
| `order_number` | 3 | `string` |  |
| `pickup_address` | 4 | [`common.v1.Address`](/id/apis/grpc/common-v1/#address) | deprecated |
| `delivery_address` | 5 | [`common.v1.Address`](/id/apis/grpc/common-v1/#address) | deprecated |
| `idempotency_key` | 6 | [`common.v1.IdempotencyKey`](/id/apis/grpc/common-v1/#idempotencykey) |  |
| `pickup_point` | 7 | [`common.v1.GeoPoint`](/id/apis/grpc/common-v1/#geopoint) |  |
| `delivery_point` | 8 | [`common.v1.GeoPoint`](/id/apis/grpc/common-v1/#geopoint) |  |
| `parcel_weight_grams` | 9 | `int64` |  |
| `pickup_address_text` | 10 | `string` |  |
| `delivery_address_text` | 11 | `string` |  |
| `merchant_store_name` | 12 | `string` |  |
| `recipient_name` | 13 | `string` |  |
| `shipping_service_tier` | 14 | `string` |  |
| `shipping_fee` | 15 | [`common.v1.Money`](/id/apis/grpc/common-v1/#money) |  |
| `customer_principal_id` | 16 | `string` |  |

### DispatchCourierResponse

[`fleet/v1/fleet.proto:34`](https://github.com/WildanFrananda/kinetix-contracts/blob/16331fb37459a679d057e076f2e815edb1ab34d0/proto/fleet/v1/fleet.proto#L34)

| Field | Nomor | Tipe | Catatan |
| --- | --- | --- | --- |
| `success` | 1 | `bool` |  |
| `dispatch_ref` | 2 | `string` |  |
| `assigned_driver_principal_id` | 3 | `string` |  |
| `assigned_driver_name` | 4 | `string` | deprecated |
| `assigned_driver_phone` | 5 | `string` | deprecated |
| `vehicle` | 6 | `string` |  |
| `eta_minutes` | 7 | `int32` |  |
| `error` | 8 | [`common.v1.ErrorDetail`](/id/apis/grpc/common-v1/#errordetail) |  |
| `awb_number` | 9 | `string` |  |

### DriverLocationPing

[`fleet/v1/fleet.proto:46`](https://github.com/WildanFrananda/kinetix-contracts/blob/16331fb37459a679d057e076f2e815edb1ab34d0/proto/fleet/v1/fleet.proto#L46)

| Field | Nomor | Tipe |
| --- | --- | --- |
| `driver_principal_id` | 1 | `string` |
| `order_number` | 2 | `string` |
| `location` | 3 | [`common.v1.GeoPoint`](/id/apis/grpc/common-v1/#geopoint) |
| `speed_kmh` | 4 | `double` |
| `status` | 5 | [`common.v1.CourierStatus`](/id/apis/grpc/common-v1/#courierstatus) |
| `observed_at` | 6 | `google.protobuf.Timestamp` |

### DriverLocationAck

[`fleet/v1/fleet.proto:55`](https://github.com/WildanFrananda/kinetix-contracts/blob/16331fb37459a679d057e076f2e815edb1ab34d0/proto/fleet/v1/fleet.proto#L55)

| Field | Nomor | Tipe |
| --- | --- | --- |
| `driver_principal_id` | 1 | `string` |
| `received` | 2 | `bool` |
| `server_time` | 3 | `google.protobuf.Timestamp` |

### GetDispatchShadowSnapshotRequest

[`fleet/v1/fleet.proto:61`](https://github.com/WildanFrananda/kinetix-contracts/blob/16331fb37459a679d057e076f2e815edb1ab34d0/proto/fleet/v1/fleet.proto#L61)

| Field | Nomor | Tipe |
| --- | --- | --- |
| `max_orders` | 1 | `int32` |
| `max_couriers` | 2 | `int32` |

### AnonymizedDispatchOrder

[`fleet/v1/fleet.proto:66`](https://github.com/WildanFrananda/kinetix-contracts/blob/16331fb37459a679d057e076f2e815edb1ab34d0/proto/fleet/v1/fleet.proto#L66)

| Field | Nomor | Tipe |
| --- | --- | --- |
| `order_index` | 1 | `int32` |
| `weight_kg` | 2 | `double` |
| `pickup_lat` | 3 | `double` |
| `pickup_lon` | 4 | `double` |

### AnonymizedDispatchCourier

[`fleet/v1/fleet.proto:73`](https://github.com/WildanFrananda/kinetix-contracts/blob/16331fb37459a679d057e076f2e815edb1ab34d0/proto/fleet/v1/fleet.proto#L73)

| Field | Nomor | Tipe |
| --- | --- | --- |
| `courier_index` | 1 | `int32` |
| `capacity_kg` | 2 | `double` |
| `current_lat` | 3 | `double` |
| `current_lon` | 4 | `double` |

### GetDispatchShadowSnapshotResponse

[`fleet/v1/fleet.proto:80`](https://github.com/WildanFrananda/kinetix-contracts/blob/16331fb37459a679d057e076f2e815edb1ab34d0/proto/fleet/v1/fleet.proto#L80)

| Field | Nomor | Tipe |
| --- | --- | --- |
| `orders` | 1 | `repeated` [`AnonymizedDispatchOrder`](#anonymizeddispatchorder) |
| `couriers` | 2 | `repeated` [`AnonymizedDispatchCourier`](#anonymizeddispatchcourier) |
| `total_pending_orders` | 3 | `int32` |
| `total_online_couriers` | 4 | `int32` |
| `captured_at` | 5 | `google.protobuf.Timestamp` |

### GetDispatchCallContextRequest

[`fleet/v1/fleet.proto:97`](https://github.com/WildanFrananda/kinetix-contracts/blob/16331fb37459a679d057e076f2e815edb1ab34d0/proto/fleet/v1/fleet.proto#L97)

| Field | Nomor | Tipe |
| --- | --- | --- |
| `order_number` | 1 | `string` |

### GetDispatchCallContextResponse

[`fleet/v1/fleet.proto:101`](https://github.com/WildanFrananda/kinetix-contracts/blob/16331fb37459a679d057e076f2e815edb1ab34d0/proto/fleet/v1/fleet.proto#L101)

| Field | Nomor | Tipe |
| --- | --- | --- |
| `found` | 1 | `bool` |
| `order_number` | 2 | `string` |
| `status` | 3 | [`DispatchCallStatus`](#dispatchcallstatus) |
| `courier_principal_id` | 4 | `string` |
| `merchant_principal_id` | 5 | `string` |
| `delivered_at` | 6 | `google.protobuf.Timestamp` |

### RegisterDriverRequest

[`fleet/v1/registry.proto:12`](https://github.com/WildanFrananda/kinetix-contracts/blob/16331fb37459a679d057e076f2e815edb1ab34d0/proto/fleet/v1/registry.proto#L12)

| Field | Nomor | Tipe |
| --- | --- | --- |
| `principal_id` | 1 | `string` |
| `vehicle_plate` | 2 | `string` |
| `capacity_kg` | 3 | `int32` |

### RegisterDriverResponse

[`fleet/v1/registry.proto:18`](https://github.com/WildanFrananda/kinetix-contracts/blob/16331fb37459a679d057e076f2e815edb1ab34d0/proto/fleet/v1/registry.proto#L18)

| Field | Nomor | Tipe |
| --- | --- | --- |
| `success` | 1 | `bool` |
| `driver_id` | 2 | `int64` |
| `already_registered` | 3 | `bool` |
| `error` | 4 | [`common.v1.ErrorDetail`](/id/apis/grpc/common-v1/#errordetail) |

### ActivateDriverRequest

[`fleet/v1/registry.proto:25`](https://github.com/WildanFrananda/kinetix-contracts/blob/16331fb37459a679d057e076f2e815edb1ab34d0/proto/fleet/v1/registry.proto#L25)

| Field | Nomor | Tipe |
| --- | --- | --- |
| `principal_id` | 1 | `string` |

### ActivateDriverResponse

[`fleet/v1/registry.proto:29`](https://github.com/WildanFrananda/kinetix-contracts/blob/16331fb37459a679d057e076f2e815edb1ab34d0/proto/fleet/v1/registry.proto#L29)

| Field | Nomor | Tipe |
| --- | --- | --- |
| `success` | 1 | `bool` |
| `driver_id` | 2 | `int64` |
| `already_active` | 3 | `bool` |
| `error` | 4 | [`common.v1.ErrorDetail`](/id/apis/grpc/common-v1/#errordetail) |

## Enum

### DispatchCallStatus

[`fleet/v1/fleet.proto:88`](https://github.com/WildanFrananda/kinetix-contracts/blob/16331fb37459a679d057e076f2e815edb1ab34d0/proto/fleet/v1/fleet.proto#L88)

| Nama | Nomor |
| --- | --- |
| `DISPATCH_CALL_STATUS_UNSPECIFIED` | 0 |
| `DISPATCH_CALL_STATUS_PENDING` | 1 |
| `DISPATCH_CALL_STATUS_ASSIGNED` | 2 |
| `DISPATCH_CALL_STATUS_PICKED_UP` | 3 |
| `DISPATCH_CALL_STATUS_DELIVERED` | 4 |
| `DISPATCH_CALL_STATUS_CANCELLED` | 5 |

</div>
