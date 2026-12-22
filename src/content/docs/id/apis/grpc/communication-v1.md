---
title: "communication.v1"
description: "Paket gRPC communication.v1 di kinetix-contracts 1.15.0: service, message, dan enum-nya."
editUrl: false
sourceHash: "660d0dbba204"
---

<div class="grpc-reference">

Dibuat otomatis dari rilis [1.15.0](https://www.npmjs.com/package/kinetix-contracts/v/1.15.0) kinetix-contracts: [`communication/v1/chat.proto`](https://github.com/WildanFrananda/kinetix-contracts/blob/f8d79a06aa0579046fc69445488142954ed50bd2/proto/communication/v1/chat.proto). Server dan pemanggil diambil dari [peta sistem](/id/architecture/system-map/); tanda pisah berarti peta tidak mencatat apa pun.

## Message

### ChatMessage

[`communication/v1/chat.proto:11`](https://github.com/WildanFrananda/kinetix-contracts/blob/f8d79a06aa0579046fc69445488142954ed50bd2/proto/communication/v1/chat.proto#L11)

| Field | Nomor | Tipe |
| --- | --- | --- |
| `id` | 1 | `string` |
| `conversation_id` | 2 | `string` |
| `sender` | 3 | `string` |
| `body` | 4 | `string` |
| `sent_at_ms` | 5 | `int64` |
| `client_msg_id` | 6 | `string` |

### ReadState

[`communication/v1/chat.proto:20`](https://github.com/WildanFrananda/kinetix-contracts/blob/f8d79a06aa0579046fc69445488142954ed50bd2/proto/communication/v1/chat.proto#L20)

| Field | Nomor | Tipe |
| --- | --- | --- |
| `conversation_id` | 1 | `string` |
| `reader` | 2 | `string` |
| `last_read_message_id` | 3 | `string` |
| `updated_at_ms` | 4 | `int64` |

### ConversationSummary

[`communication/v1/chat.proto:27`](https://github.com/WildanFrananda/kinetix-contracts/blob/f8d79a06aa0579046fc69445488142954ed50bd2/proto/communication/v1/chat.proto#L27)

| Field | Nomor | Tipe |
| --- | --- | --- |
| `id` | 1 | `string` |
| `counterpart` | 2 | `string` |
| `order_number` | 3 | `optional string` |
| `started_at_ms` | 4 | `int64` |
| `unread_count` | 5 | `int64` |
| `last_read_message_id` | 6 | `optional string` |
| `counterpart_online` | 7 | `bool` |

### SendMessageCommand

[`communication/v1/chat.proto:37`](https://github.com/WildanFrananda/kinetix-contracts/blob/f8d79a06aa0579046fc69445488142954ed50bd2/proto/communication/v1/chat.proto#L37)

| Field | Nomor | Tipe |
| --- | --- | --- |
| `client_msg_id` | 1 | `string` |
| `conversation_id` | 2 | `string` |
| `body` | 3 | `string` |

### MarkReadCommand

[`communication/v1/chat.proto:43`](https://github.com/WildanFrananda/kinetix-contracts/blob/f8d79a06aa0579046fc69445488142954ed50bd2/proto/communication/v1/chat.proto#L43)

| Field | Nomor | Tipe |
| --- | --- | --- |
| `client_req_id` | 1 | `string` |
| `conversation_id` | 2 | `string` |
| `last_read_message_id` | 3 | `string` |

### SendMessageReply

[`communication/v1/chat.proto:49`](https://github.com/WildanFrananda/kinetix-contracts/blob/f8d79a06aa0579046fc69445488142954ed50bd2/proto/communication/v1/chat.proto#L49)

| Field | Nomor | Tipe |
| --- | --- | --- |
| `status` | 1 | [`CommandStatus`](#commandstatus) |
| `message` | 2 | [`ChatMessage`](#chatmessage) |
| `error` | 3 | `string` |
| `duplicate` | 4 | `bool` |
| `delivered_live` | 5 | `bool` |

### MarkReadReply

[`communication/v1/chat.proto:57`](https://github.com/WildanFrananda/kinetix-contracts/blob/f8d79a06aa0579046fc69445488142954ed50bd2/proto/communication/v1/chat.proto#L57)

| Field | Nomor | Tipe |
| --- | --- | --- |
| `status` | 1 | [`CommandStatus`](#commandstatus) |
| `read_state` | 2 | [`ReadState`](#readstate) |
| `unread_count` | 3 | `int64` |
| `advanced` | 4 | `bool` |
| `error` | 5 | `string` |

### CommandReply

[`communication/v1/chat.proto:65`](https://github.com/WildanFrananda/kinetix-contracts/blob/f8d79a06aa0579046fc69445488142954ed50bd2/proto/communication/v1/chat.proto#L65)

| Field | Nomor | Tipe | Catatan |
| --- | --- | --- | --- |
| `correlation_id` | 1 | `string` |  |
| `send_message` | 2 | [`SendMessageReply`](#sendmessagereply) | `oneof result` |
| `mark_read` | 3 | [`MarkReadReply`](#markreadreply) | `oneof result` |

### ReadReceiptEvent

[`communication/v1/chat.proto:73`](https://github.com/WildanFrananda/kinetix-contracts/blob/f8d79a06aa0579046fc69445488142954ed50bd2/proto/communication/v1/chat.proto#L73)

| Field | Nomor | Tipe |
| --- | --- | --- |
| `read_state` | 1 | [`ReadState`](#readstate) |
| `reader_unread_count` | 2 | `optional int64` |

### OpenConversationRequest

[`communication/v1/chat.proto:78`](https://github.com/WildanFrananda/kinetix-contracts/blob/f8d79a06aa0579046fc69445488142954ed50bd2/proto/communication/v1/chat.proto#L78)

| Field | Nomor | Tipe |
| --- | --- | --- |
| `counterpart` | 1 | `string` |
| `order_number` | 2 | `optional string` |

### OpenConversationResponse

[`communication/v1/chat.proto:83`](https://github.com/WildanFrananda/kinetix-contracts/blob/f8d79a06aa0579046fc69445488142954ed50bd2/proto/communication/v1/chat.proto#L83)

| Field | Nomor | Tipe |
| --- | --- | --- |
| `conversation` | 1 | [`ConversationSummary`](#conversationsummary) |

### ListConversationsResponse

[`communication/v1/chat.proto:87`](https://github.com/WildanFrananda/kinetix-contracts/blob/f8d79a06aa0579046fc69445488142954ed50bd2/proto/communication/v1/chat.proto#L87)

| Field | Nomor | Tipe |
| --- | --- | --- |
| `conversations` | 1 | `repeated` [`ConversationSummary`](#conversationsummary) |

### ListMessagesResponse

[`communication/v1/chat.proto:91`](https://github.com/WildanFrananda/kinetix-contracts/blob/f8d79a06aa0579046fc69445488142954ed50bd2/proto/communication/v1/chat.proto#L91)

| Field | Nomor | Tipe |
| --- | --- | --- |
| `messages` | 1 | `repeated` [`ChatMessage`](#chatmessage) |
| `next_before` | 2 | `optional string` |

### ErrorResponse

[`communication/v1/chat.proto:96`](https://github.com/WildanFrananda/kinetix-contracts/blob/f8d79a06aa0579046fc69445488142954ed50bd2/proto/communication/v1/chat.proto#L96)

| Field | Nomor | Tipe |
| --- | --- | --- |
| `error` | 1 | `string` |

## Enum

### CommandStatus

[`communication/v1/chat.proto:5`](https://github.com/WildanFrananda/kinetix-contracts/blob/f8d79a06aa0579046fc69445488142954ed50bd2/proto/communication/v1/chat.proto#L5)

| Nama | Nomor |
| --- | --- |
| `COMMAND_STATUS_UNSPECIFIED` | 0 |
| `COMMAND_STATUS_ACCEPTED` | 1 |
| `COMMAND_STATUS_REFUSED` | 2 |

</div>
