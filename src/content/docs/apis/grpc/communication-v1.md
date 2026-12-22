---
title: "communication.v1"
description: "The communication.v1 gRPC package in kinetix-contracts 1.15.0: its services, messages and enums."
editUrl: false
---

<div class="grpc-reference">

Generated from release [1.15.0](https://www.npmjs.com/package/kinetix-contracts/v/1.15.0) of kinetix-contracts: [`communication/v1/chat.proto`](https://github.com/WildanFrananda/kinetix-contracts/blob/f8d79a06aa0579046fc69445488142954ed50bd2/proto/communication/v1/chat.proto). Servers and callers are those on the [system map](/architecture/system-map/); a dash means the map records none.

## Messages

### ChatMessage

[`communication/v1/chat.proto:11`](https://github.com/WildanFrananda/kinetix-contracts/blob/f8d79a06aa0579046fc69445488142954ed50bd2/proto/communication/v1/chat.proto#L11)

| Field | Number | Type |
| --- | --- | --- |
| `id` | 1 | `string` |
| `conversation_id` | 2 | `string` |
| `sender` | 3 | `string` |
| `body` | 4 | `string` |
| `sent_at_ms` | 5 | `int64` |
| `client_msg_id` | 6 | `string` |

### ReadState

[`communication/v1/chat.proto:20`](https://github.com/WildanFrananda/kinetix-contracts/blob/f8d79a06aa0579046fc69445488142954ed50bd2/proto/communication/v1/chat.proto#L20)

| Field | Number | Type |
| --- | --- | --- |
| `conversation_id` | 1 | `string` |
| `reader` | 2 | `string` |
| `last_read_message_id` | 3 | `string` |
| `updated_at_ms` | 4 | `int64` |

### ConversationSummary

[`communication/v1/chat.proto:27`](https://github.com/WildanFrananda/kinetix-contracts/blob/f8d79a06aa0579046fc69445488142954ed50bd2/proto/communication/v1/chat.proto#L27)

| Field | Number | Type |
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

| Field | Number | Type |
| --- | --- | --- |
| `client_msg_id` | 1 | `string` |
| `conversation_id` | 2 | `string` |
| `body` | 3 | `string` |

### MarkReadCommand

[`communication/v1/chat.proto:43`](https://github.com/WildanFrananda/kinetix-contracts/blob/f8d79a06aa0579046fc69445488142954ed50bd2/proto/communication/v1/chat.proto#L43)

| Field | Number | Type |
| --- | --- | --- |
| `client_req_id` | 1 | `string` |
| `conversation_id` | 2 | `string` |
| `last_read_message_id` | 3 | `string` |

### SendMessageReply

[`communication/v1/chat.proto:49`](https://github.com/WildanFrananda/kinetix-contracts/blob/f8d79a06aa0579046fc69445488142954ed50bd2/proto/communication/v1/chat.proto#L49)

| Field | Number | Type |
| --- | --- | --- |
| `status` | 1 | [`CommandStatus`](#commandstatus) |
| `message` | 2 | [`ChatMessage`](#chatmessage) |
| `error` | 3 | `string` |
| `duplicate` | 4 | `bool` |
| `delivered_live` | 5 | `bool` |

### MarkReadReply

[`communication/v1/chat.proto:57`](https://github.com/WildanFrananda/kinetix-contracts/blob/f8d79a06aa0579046fc69445488142954ed50bd2/proto/communication/v1/chat.proto#L57)

| Field | Number | Type |
| --- | --- | --- |
| `status` | 1 | [`CommandStatus`](#commandstatus) |
| `read_state` | 2 | [`ReadState`](#readstate) |
| `unread_count` | 3 | `int64` |
| `advanced` | 4 | `bool` |
| `error` | 5 | `string` |

### CommandReply

[`communication/v1/chat.proto:65`](https://github.com/WildanFrananda/kinetix-contracts/blob/f8d79a06aa0579046fc69445488142954ed50bd2/proto/communication/v1/chat.proto#L65)

| Field | Number | Type | Notes |
| --- | --- | --- | --- |
| `correlation_id` | 1 | `string` |  |
| `send_message` | 2 | [`SendMessageReply`](#sendmessagereply) | `oneof result` |
| `mark_read` | 3 | [`MarkReadReply`](#markreadreply) | `oneof result` |

### ReadReceiptEvent

[`communication/v1/chat.proto:73`](https://github.com/WildanFrananda/kinetix-contracts/blob/f8d79a06aa0579046fc69445488142954ed50bd2/proto/communication/v1/chat.proto#L73)

| Field | Number | Type |
| --- | --- | --- |
| `read_state` | 1 | [`ReadState`](#readstate) |
| `reader_unread_count` | 2 | `optional int64` |

### OpenConversationRequest

[`communication/v1/chat.proto:78`](https://github.com/WildanFrananda/kinetix-contracts/blob/f8d79a06aa0579046fc69445488142954ed50bd2/proto/communication/v1/chat.proto#L78)

| Field | Number | Type |
| --- | --- | --- |
| `counterpart` | 1 | `string` |
| `order_number` | 2 | `optional string` |

### OpenConversationResponse

[`communication/v1/chat.proto:83`](https://github.com/WildanFrananda/kinetix-contracts/blob/f8d79a06aa0579046fc69445488142954ed50bd2/proto/communication/v1/chat.proto#L83)

| Field | Number | Type |
| --- | --- | --- |
| `conversation` | 1 | [`ConversationSummary`](#conversationsummary) |

### ListConversationsResponse

[`communication/v1/chat.proto:87`](https://github.com/WildanFrananda/kinetix-contracts/blob/f8d79a06aa0579046fc69445488142954ed50bd2/proto/communication/v1/chat.proto#L87)

| Field | Number | Type |
| --- | --- | --- |
| `conversations` | 1 | `repeated` [`ConversationSummary`](#conversationsummary) |

### ListMessagesResponse

[`communication/v1/chat.proto:91`](https://github.com/WildanFrananda/kinetix-contracts/blob/f8d79a06aa0579046fc69445488142954ed50bd2/proto/communication/v1/chat.proto#L91)

| Field | Number | Type |
| --- | --- | --- |
| `messages` | 1 | `repeated` [`ChatMessage`](#chatmessage) |
| `next_before` | 2 | `optional string` |

### ErrorResponse

[`communication/v1/chat.proto:96`](https://github.com/WildanFrananda/kinetix-contracts/blob/f8d79a06aa0579046fc69445488142954ed50bd2/proto/communication/v1/chat.proto#L96)

| Field | Number | Type |
| --- | --- | --- |
| `error` | 1 | `string` |

## Enums

### CommandStatus

[`communication/v1/chat.proto:5`](https://github.com/WildanFrananda/kinetix-contracts/blob/f8d79a06aa0579046fc69445488142954ed50bd2/proto/communication/v1/chat.proto#L5)

| Name | Number |
| --- | --- |
| `COMMAND_STATUS_UNSPECIFIED` | 0 |
| `COMMAND_STATUS_ACCEPTED` | 1 |
| `COMMAND_STATUS_REFUSED` | 2 |

</div>
