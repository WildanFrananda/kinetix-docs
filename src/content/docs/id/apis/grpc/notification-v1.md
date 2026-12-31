---
title: "notification.v1"
description: "Paket gRPC notification.v1 di kinetix-contracts 1.18.0: service, message, dan enum-nya."
editUrl: false
sourceHash: "6c6b2c4ca56d"
---

<div class="grpc-reference">

Dibuat otomatis dari rilis [1.18.0](https://www.npmjs.com/package/kinetix-contracts/v/1.18.0) kinetix-contracts: [`notification/v1/notification.proto`](https://github.com/WildanFrananda/kinetix-contracts/blob/16331fb37459a679d057e076f2e815edb1ab34d0/proto/notification/v1/notification.proto). Server dan pemanggil diambil dari [peta sistem](/id/architecture/system-map/); tanda pisah berarti peta tidak mencatat apa pun.

## Service

### NotificationService

[`notification/v1/notification.proto:7`](https://github.com/WildanFrananda/kinetix-contracts/blob/16331fb37459a679d057e076f2e815edb1ab34d0/proto/notification/v1/notification.proto#L7)

| RPC | Request → response | Dilayani oleh | Dipanggil oleh |
| --- | --- | --- | --- |
| [`Notify`](https://github.com/WildanFrananda/kinetix-contracts/blob/16331fb37459a679d057e076f2e815edb1ab34d0/proto/notification/v1/notification.proto#L8) | [`NotifyRequest`](#notifyrequest) → [`NotifyResponse`](#notifyresponse) | [notification](/id/services/notification/) | [matching](https://github.com/WildanFrananda/kinetix-matching-service/blob/960e1914735cd080bc2caf9321fc47f46dd319bd/lib/kinetix_matching/clients/notification_grpc.ex#L69), [notary](https://github.com/WildanFrananda/kinetix-notary-service/blob/8446176813c354716d77ca6591038633871bcda5/internal/notification/notifier.go#L75) |
| [`GetDelivery`](https://github.com/WildanFrananda/kinetix-contracts/blob/16331fb37459a679d057e076f2e815edb1ab34d0/proto/notification/v1/notification.proto#L9) | [`GetDeliveryRequest`](#getdeliveryrequest) → [`GetDeliveryResponse`](#getdeliveryresponse) | [notification](/id/services/notification/) | — |
| [`RegisterDevice`](https://github.com/WildanFrananda/kinetix-contracts/blob/16331fb37459a679d057e076f2e815edb1ab34d0/proto/notification/v1/notification.proto#L10) | [`RegisterDeviceRequest`](#registerdevicerequest) → [`RegisterDeviceResponse`](#registerdeviceresponse) | [notification](/id/services/notification/) | — |
| [`ForgetDevice`](https://github.com/WildanFrananda/kinetix-contracts/blob/16331fb37459a679d057e076f2e815edb1ab34d0/proto/notification/v1/notification.proto#L11) | [`ForgetDeviceRequest`](#forgetdevicerequest) → [`ForgetDeviceResponse`](#forgetdeviceresponse) | [notification](/id/services/notification/) | — |
| [`SendCallWakeup`](https://github.com/WildanFrananda/kinetix-contracts/blob/16331fb37459a679d057e076f2e815edb1ab34d0/proto/notification/v1/notification.proto#L12) | [`SendCallWakeupRequest`](#sendcallwakeuprequest) → [`SendCallWakeupResponse`](#sendcallwakeupresponse) | [notification](/id/services/notification/) | [communication](https://github.com/WildanFrananda/kinetix-communication-service/blob/ac1c7b447d80e0922364425dd08845025ce53960/src/adapters/grpc/GrpcCallWakeupNotifier.cpp#L47) |

## Message

### RegisterDeviceRequest

[`notification/v1/notification.proto:21`](https://github.com/WildanFrananda/kinetix-contracts/blob/16331fb37459a679d057e076f2e815edb1ab34d0/proto/notification/v1/notification.proto#L21)

| Field | Nomor | Tipe |
| --- | --- | --- |
| `principal_id` | 1 | `string` |
| `device_token` | 2 | `string` |
| `platform` | 3 | [`DevicePlatform`](#deviceplatform) |

### RegisterDeviceResponse

[`notification/v1/notification.proto:27`](https://github.com/WildanFrananda/kinetix-contracts/blob/16331fb37459a679d057e076f2e815edb1ab34d0/proto/notification/v1/notification.proto#L27)

| Field | Nomor | Tipe |
| --- | --- | --- |
| `registered` | 1 | `bool` |
| `already_registered` | 2 | `bool` |
| `error` | 3 | [`common.v1.ErrorDetail`](/id/apis/grpc/common-v1/#errordetail) |

### ForgetDeviceRequest

[`notification/v1/notification.proto:33`](https://github.com/WildanFrananda/kinetix-contracts/blob/16331fb37459a679d057e076f2e815edb1ab34d0/proto/notification/v1/notification.proto#L33)

| Field | Nomor | Tipe |
| --- | --- | --- |
| `device_token` | 1 | `string` |

### ForgetDeviceResponse

[`notification/v1/notification.proto:37`](https://github.com/WildanFrananda/kinetix-contracts/blob/16331fb37459a679d057e076f2e815edb1ab34d0/proto/notification/v1/notification.proto#L37)

| Field | Nomor | Tipe |
| --- | --- | --- |
| `forgotten` | 1 | `bool` |
| `error` | 2 | [`common.v1.ErrorDetail`](/id/apis/grpc/common-v1/#errordetail) |

### NotifyRequest

[`notification/v1/notification.proto:67`](https://github.com/WildanFrananda/kinetix-contracts/blob/16331fb37459a679d057e076f2e815edb1ab34d0/proto/notification/v1/notification.proto#L67)

| Field | Nomor | Tipe |
| --- | --- | --- |
| `recipient_principal_id` | 1 | `string` |
| `template` | 2 | [`Template`](#template) |
| `params` | 3 | `map<string, string>` |
| `channels` | 4 | `repeated` [`Channel`](#channel) |
| `idempotency_key` | 5 | [`common.v1.IdempotencyKey`](/id/apis/grpc/common-v1/#idempotencykey) |

### NotifyResponse

[`notification/v1/notification.proto:75`](https://github.com/WildanFrananda/kinetix-contracts/blob/16331fb37459a679d057e076f2e815edb1ab34d0/proto/notification/v1/notification.proto#L75)

| Field | Nomor | Tipe |
| --- | --- | --- |
| `accepted` | 1 | `bool` |
| `notification_id` | 2 | `string` |
| `already_accepted` | 3 | `bool` |
| `error` | 4 | [`common.v1.ErrorDetail`](/id/apis/grpc/common-v1/#errordetail) |

### GetDeliveryRequest

[`notification/v1/notification.proto:82`](https://github.com/WildanFrananda/kinetix-contracts/blob/16331fb37459a679d057e076f2e815edb1ab34d0/proto/notification/v1/notification.proto#L82)

| Field | Nomor | Tipe |
| --- | --- | --- |
| `notification_id` | 1 | `string` |

### DeliveryAttempt

[`notification/v1/notification.proto:86`](https://github.com/WildanFrananda/kinetix-contracts/blob/16331fb37459a679d057e076f2e815edb1ab34d0/proto/notification/v1/notification.proto#L86)

| Field | Nomor | Tipe |
| --- | --- | --- |
| `channel` | 1 | [`Channel`](#channel) |
| `status` | 2 | [`DeliveryStatus`](#deliverystatus) |
| `attempts` | 3 | `int32` |
| `last_error` | 4 | `string` |
| `last_attempt_at` | 5 | `string` |

### GetDeliveryResponse

[`notification/v1/notification.proto:94`](https://github.com/WildanFrananda/kinetix-contracts/blob/16331fb37459a679d057e076f2e815edb1ab34d0/proto/notification/v1/notification.proto#L94)

| Field | Nomor | Tipe |
| --- | --- | --- |
| `found` | 1 | `bool` |
| `notification_id` | 2 | `string` |
| `recipient_principal_id` | 3 | `string` |
| `template` | 4 | [`Template`](#template) |
| `attempts` | 5 | `repeated` [`DeliveryAttempt`](#deliveryattempt) |

### SendCallWakeupRequest

[`notification/v1/notification.proto:108`](https://github.com/WildanFrananda/kinetix-contracts/blob/16331fb37459a679d057e076f2e815edb1ab34d0/proto/notification/v1/notification.proto#L108)

| Field | Nomor | Tipe |
| --- | --- | --- |
| `recipient_principal_id` | 1 | `string` |
| `kind` | 2 | [`CallWakeupKind`](#callwakeupkind) |
| `call_id` | 3 | `string` |
| `conversation_id` | 4 | `string` |
| `order_number` | 5 | `string` |
| `caller_principal_id` | 6 | `string` |
| `expires_at_ms` | 7 | `int64` |

### SendCallWakeupResponse

[`notification/v1/notification.proto:118`](https://github.com/WildanFrananda/kinetix-contracts/blob/16331fb37459a679d057e076f2e815edb1ab34d0/proto/notification/v1/notification.proto#L118)

| Field | Nomor | Tipe |
| --- | --- | --- |
| `accepted` | 1 | `bool` |
| `delivered_devices` | 2 | `int32` |
| `error` | 3 | [`common.v1.ErrorDetail`](/id/apis/grpc/common-v1/#errordetail) |

## Enum

### DevicePlatform

[`notification/v1/notification.proto:15`](https://github.com/WildanFrananda/kinetix-contracts/blob/16331fb37459a679d057e076f2e815edb1ab34d0/proto/notification/v1/notification.proto#L15)

| Nama | Nomor |
| --- | --- |
| `DEVICE_PLATFORM_UNSPECIFIED` | 0 |
| `DEVICE_PLATFORM_ANDROID` | 1 |
| `DEVICE_PLATFORM_IOS` | 2 |

### Channel

[`notification/v1/notification.proto:42`](https://github.com/WildanFrananda/kinetix-contracts/blob/16331fb37459a679d057e076f2e815edb1ab34d0/proto/notification/v1/notification.proto#L42)

| Nama | Nomor |
| --- | --- |
| `CHANNEL_UNSPECIFIED` | 0 |
| `CHANNEL_PUSH` | 1 |
| `CHANNEL_EMAIL` | 2 |

### DeliveryStatus

[`notification/v1/notification.proto:48`](https://github.com/WildanFrananda/kinetix-contracts/blob/16331fb37459a679d057e076f2e815edb1ab34d0/proto/notification/v1/notification.proto#L48)

| Nama | Nomor |
| --- | --- |
| `DELIVERY_STATUS_UNSPECIFIED` | 0 |
| `DELIVERY_STATUS_PENDING` | 1 |
| `DELIVERY_STATUS_SENT` | 2 |
| `DELIVERY_STATUS_FAILED` | 3 |
| `DELIVERY_STATUS_UNREACHABLE` | 4 |

### Template

[`notification/v1/notification.proto:56`](https://github.com/WildanFrananda/kinetix-contracts/blob/16331fb37459a679d057e076f2e815edb1ab34d0/proto/notification/v1/notification.proto#L56)

| Nama | Nomor |
| --- | --- |
| `TEMPLATE_UNSPECIFIED` | 0 |
| `TEMPLATE_ORDER_PAID` | 1 |
| `TEMPLATE_ORDER_PACKED` | 2 |
| `TEMPLATE_COURIER_ASSIGNED` | 3 |
| `TEMPLATE_ORDER_DELIVERED` | 4 |
| `TEMPLATE_COURIER_OFFER` | 5 |
| `TEMPLATE_RETURN_OPENED` | 6 |
| `TEMPLATE_LIABILITY_STATEMENT` | 7 |

### CallWakeupKind

[`notification/v1/notification.proto:102`](https://github.com/WildanFrananda/kinetix-contracts/blob/16331fb37459a679d057e076f2e815edb1ab34d0/proto/notification/v1/notification.proto#L102)

| Nama | Nomor |
| --- | --- |
| `CALL_WAKEUP_KIND_UNSPECIFIED` | 0 |
| `CALL_WAKEUP_KIND_INCOMING` | 1 |
| `CALL_WAKEUP_KIND_CANCELLED` | 2 |

</div>
