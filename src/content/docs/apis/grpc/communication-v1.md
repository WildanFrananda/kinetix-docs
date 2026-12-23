---
title: "communication.v1"
description: "The communication.v1 gRPC package in kinetix-contracts 1.16.0: its services, messages and enums."
editUrl: false
---

<div class="grpc-reference">

Generated from release [1.16.0](https://www.npmjs.com/package/kinetix-contracts/v/1.16.0) of kinetix-contracts: [`communication/v1/call.proto`](https://github.com/WildanFrananda/kinetix-contracts/blob/cf8c783eabc29032adafbfeabcd58c5286e155c0/proto/communication/v1/call.proto), [`communication/v1/chat.proto`](https://github.com/WildanFrananda/kinetix-contracts/blob/cf8c783eabc29032adafbfeabcd58c5286e155c0/proto/communication/v1/chat.proto). Servers and callers are those on the [system map](/architecture/system-map/); a dash means the map records none.

## Messages

### IceServer

[`communication/v1/call.proto:53`](https://github.com/WildanFrananda/kinetix-contracts/blob/cf8c783eabc29032adafbfeabcd58c5286e155c0/proto/communication/v1/call.proto#L53)

| Field | Number | Type |
| --- | --- | --- |
| `urls` | 1 | `repeated string` |
| `username` | 2 | `string` |
| `credential` | 3 | `string` |

### IceServerConfig

[`communication/v1/call.proto:59`](https://github.com/WildanFrananda/kinetix-contracts/blob/cf8c783eabc29032adafbfeabcd58c5286e155c0/proto/communication/v1/call.proto#L59)

| Field | Number | Type |
| --- | --- | --- |
| `ice_servers` | 1 | `repeated` [`IceServer`](#iceserver) |
| `transport_policy` | 2 | [`IceTransportPolicy`](#icetransportpolicy) |
| `expires_at_ms` | 3 | `int64` |
| `ttl_seconds` | 4 | `int32` |

### CallRecord

[`communication/v1/call.proto:66`](https://github.com/WildanFrananda/kinetix-contracts/blob/cf8c783eabc29032adafbfeabcd58c5286e155c0/proto/communication/v1/call.proto#L66)

| Field | Number | Type |
| --- | --- | --- |
| `id` | 1 | `string` |
| `conversation_id` | 2 | `string` |
| `order_number` | 3 | `string` |
| `caller` | 4 | `string` |
| `callee` | 5 | `string` |
| `state` | 6 | [`CallState`](#callstate) |
| `end_reason` | 7 | [`CallEndReason`](#callendreason) |
| `started_at_ms` | 8 | `int64` |
| `answered_at_ms` | 9 | `optional int64` |
| `ended_at_ms` | 10 | `optional int64` |
| `duration_seconds` | 11 | `int32` |
| `client_call_id` | 12 | `string` |

### IceCandidate

[`communication/v1/call.proto:81`](https://github.com/WildanFrananda/kinetix-contracts/blob/cf8c783eabc29032adafbfeabcd58c5286e155c0/proto/communication/v1/call.proto#L81)

| Field | Number | Type |
| --- | --- | --- |
| `candidate` | 1 | `string` |
| `sdp_mid` | 2 | `string` |
| `sdp_mline_index` | 3 | `int32` |

### StartCallCommand

[`communication/v1/call.proto:87`](https://github.com/WildanFrananda/kinetix-contracts/blob/cf8c783eabc29032adafbfeabcd58c5286e155c0/proto/communication/v1/call.proto#L87)

| Field | Number | Type |
| --- | --- | --- |
| `client_call_id` | 1 | `string` |
| `conversation_id` | 2 | `string` |
| `caller_session_id` | 3 | `string` |
| `sdp_offer` | 4 | `string` |

### RingCallCommand

[`communication/v1/call.proto:94`](https://github.com/WildanFrananda/kinetix-contracts/blob/cf8c783eabc29032adafbfeabcd58c5286e155c0/proto/communication/v1/call.proto#L94)

| Field | Number | Type |
| --- | --- | --- |
| `call_id` | 1 | `string` |
| `callee_session_id` | 2 | `string` |

### AcceptCallCommand

[`communication/v1/call.proto:99`](https://github.com/WildanFrananda/kinetix-contracts/blob/cf8c783eabc29032adafbfeabcd58c5286e155c0/proto/communication/v1/call.proto#L99)

| Field | Number | Type |
| --- | --- | --- |
| `call_id` | 1 | `string` |
| `callee_session_id` | 2 | `string` |
| `sdp_answer` | 3 | `string` |

### RejectCallCommand

[`communication/v1/call.proto:105`](https://github.com/WildanFrananda/kinetix-contracts/blob/cf8c783eabc29032adafbfeabcd58c5286e155c0/proto/communication/v1/call.proto#L105)

| Field | Number | Type |
| --- | --- | --- |
| `call_id` | 1 | `string` |
| `callee_session_id` | 2 | `string` |

### CancelCallCommand

[`communication/v1/call.proto:110`](https://github.com/WildanFrananda/kinetix-contracts/blob/cf8c783eabc29032adafbfeabcd58c5286e155c0/proto/communication/v1/call.proto#L110)

| Field | Number | Type |
| --- | --- | --- |
| `call_id` | 1 | `string` |

### EndCallCommand

[`communication/v1/call.proto:114`](https://github.com/WildanFrananda/kinetix-contracts/blob/cf8c783eabc29032adafbfeabcd58c5286e155c0/proto/communication/v1/call.proto#L114)

| Field | Number | Type |
| --- | --- | --- |
| `call_id` | 1 | `string` |
| `reason` | 2 | [`CallEndReason`](#callendreason) |

### SendIceCandidateCommand

[`communication/v1/call.proto:119`](https://github.com/WildanFrananda/kinetix-contracts/blob/cf8c783eabc29032adafbfeabcd58c5286e155c0/proto/communication/v1/call.proto#L119)

| Field | Number | Type |
| --- | --- | --- |
| `call_id` | 1 | `string` |
| `session_id` | 2 | `string` |
| `candidate` | 3 | [`IceCandidate`](#icecandidate) |

### CallCommand

[`communication/v1/call.proto:125`](https://github.com/WildanFrananda/kinetix-contracts/blob/cf8c783eabc29032adafbfeabcd58c5286e155c0/proto/communication/v1/call.proto#L125)

| Field | Number | Type | Notes |
| --- | --- | --- | --- |
| `client_req_id` | 1 | `string` |  |
| `start` | 2 | [`StartCallCommand`](#startcallcommand) | `oneof action` |
| `ring` | 3 | [`RingCallCommand`](#ringcallcommand) | `oneof action` |
| `accept` | 4 | [`AcceptCallCommand`](#acceptcallcommand) | `oneof action` |
| `reject` | 5 | [`RejectCallCommand`](#rejectcallcommand) | `oneof action` |
| `cancel` | 6 | [`CancelCallCommand`](#cancelcallcommand) | `oneof action` |
| `end` | 7 | [`EndCallCommand`](#endcallcommand) | `oneof action` |
| `ice_candidate` | 8 | [`SendIceCandidateCommand`](#sendicecandidatecommand) | `oneof action` |

### CallCommandReply

[`communication/v1/call.proto:138`](https://github.com/WildanFrananda/kinetix-contracts/blob/cf8c783eabc29032adafbfeabcd58c5286e155c0/proto/communication/v1/call.proto#L138)

| Field | Number | Type |
| --- | --- | --- |
| `status` | 1 | [`CallCommandStatus`](#callcommandstatus) |
| `call` | 2 | `optional` [`CallRecord`](#callrecord) |
| `error` | 3 | `string` |
| `duplicate` | 4 | `bool` |
| `ice` | 5 | `optional` [`IceServerConfig`](#iceserverconfig) |

### CallEvent

[`communication/v1/call.proto:146`](https://github.com/WildanFrananda/kinetix-contracts/blob/cf8c783eabc29032adafbfeabcd58c5286e155c0/proto/communication/v1/call.proto#L146)

| Field | Number | Type |
| --- | --- | --- |
| `kind` | 1 | [`CallEventKind`](#calleventkind) |
| `call` | 2 | [`CallRecord`](#callrecord) |
| `from_session_id` | 3 | `string` |
| `target_session_id` | 4 | `string` |
| `sdp` | 5 | `optional string` |
| `ice_candidate` | 6 | `optional` [`IceCandidate`](#icecandidate) |
| `expires_at_ms` | 7 | `int64` |

### MintIceServersRequest

[`communication/v1/call.proto:156`](https://github.com/WildanFrananda/kinetix-contracts/blob/cf8c783eabc29032adafbfeabcd58c5286e155c0/proto/communication/v1/call.proto#L156)

| Field | Number | Type |
| --- | --- | --- |
| `conversation_id` | 1 | `string` |
| `call_id` | 2 | `optional string` |

### MintIceServersResponse

[`communication/v1/call.proto:161`](https://github.com/WildanFrananda/kinetix-contracts/blob/cf8c783eabc29032adafbfeabcd58c5286e155c0/proto/communication/v1/call.proto#L161)

| Field | Number | Type |
| --- | --- | --- |
| `ice` | 1 | [`IceServerConfig`](#iceserverconfig) |

### GetCallResponse

[`communication/v1/call.proto:165`](https://github.com/WildanFrananda/kinetix-contracts/blob/cf8c783eabc29032adafbfeabcd58c5286e155c0/proto/communication/v1/call.proto#L165)

| Field | Number | Type |
| --- | --- | --- |
| `call` | 1 | [`CallRecord`](#callrecord) |
| `sdp_offer` | 2 | `optional string` |
| `pending_ice_candidates` | 3 | `repeated` [`IceCandidate`](#icecandidate) |
| `ring_expires_at_ms` | 4 | `int64` |

### ListCallsResponse

[`communication/v1/call.proto:172`](https://github.com/WildanFrananda/kinetix-contracts/blob/cf8c783eabc29032adafbfeabcd58c5286e155c0/proto/communication/v1/call.proto#L172)

| Field | Number | Type |
| --- | --- | --- |
| `calls` | 1 | `repeated` [`CallRecord`](#callrecord) |
| `next_before` | 2 | `optional string` |

### ChatMessage

[`communication/v1/chat.proto:13`](https://github.com/WildanFrananda/kinetix-contracts/blob/cf8c783eabc29032adafbfeabcd58c5286e155c0/proto/communication/v1/chat.proto#L13)

| Field | Number | Type |
| --- | --- | --- |
| `id` | 1 | `string` |
| `conversation_id` | 2 | `string` |
| `sender` | 3 | `string` |
| `body` | 4 | `string` |
| `sent_at_ms` | 5 | `int64` |
| `client_msg_id` | 6 | `string` |

### ReadState

[`communication/v1/chat.proto:22`](https://github.com/WildanFrananda/kinetix-contracts/blob/cf8c783eabc29032adafbfeabcd58c5286e155c0/proto/communication/v1/chat.proto#L22)

| Field | Number | Type |
| --- | --- | --- |
| `conversation_id` | 1 | `string` |
| `reader` | 2 | `string` |
| `last_read_message_id` | 3 | `string` |
| `updated_at_ms` | 4 | `int64` |

### ConversationSummary

[`communication/v1/chat.proto:29`](https://github.com/WildanFrananda/kinetix-contracts/blob/cf8c783eabc29032adafbfeabcd58c5286e155c0/proto/communication/v1/chat.proto#L29)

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

[`communication/v1/chat.proto:39`](https://github.com/WildanFrananda/kinetix-contracts/blob/cf8c783eabc29032adafbfeabcd58c5286e155c0/proto/communication/v1/chat.proto#L39)

| Field | Number | Type |
| --- | --- | --- |
| `client_msg_id` | 1 | `string` |
| `conversation_id` | 2 | `string` |
| `body` | 3 | `string` |

### MarkReadCommand

[`communication/v1/chat.proto:45`](https://github.com/WildanFrananda/kinetix-contracts/blob/cf8c783eabc29032adafbfeabcd58c5286e155c0/proto/communication/v1/chat.proto#L45)

| Field | Number | Type |
| --- | --- | --- |
| `client_req_id` | 1 | `string` |
| `conversation_id` | 2 | `string` |
| `last_read_message_id` | 3 | `string` |

### SendMessageReply

[`communication/v1/chat.proto:51`](https://github.com/WildanFrananda/kinetix-contracts/blob/cf8c783eabc29032adafbfeabcd58c5286e155c0/proto/communication/v1/chat.proto#L51)

| Field | Number | Type |
| --- | --- | --- |
| `status` | 1 | [`CommandStatus`](#commandstatus) |
| `message` | 2 | [`ChatMessage`](#chatmessage) |
| `error` | 3 | `string` |
| `duplicate` | 4 | `bool` |
| `delivered_live` | 5 | `bool` |

### MarkReadReply

[`communication/v1/chat.proto:59`](https://github.com/WildanFrananda/kinetix-contracts/blob/cf8c783eabc29032adafbfeabcd58c5286e155c0/proto/communication/v1/chat.proto#L59)

| Field | Number | Type |
| --- | --- | --- |
| `status` | 1 | [`CommandStatus`](#commandstatus) |
| `read_state` | 2 | [`ReadState`](#readstate) |
| `unread_count` | 3 | `int64` |
| `advanced` | 4 | `bool` |
| `error` | 5 | `string` |

### CommandReply

[`communication/v1/chat.proto:67`](https://github.com/WildanFrananda/kinetix-contracts/blob/cf8c783eabc29032adafbfeabcd58c5286e155c0/proto/communication/v1/chat.proto#L67)

| Field | Number | Type | Notes |
| --- | --- | --- | --- |
| `correlation_id` | 1 | `string` |  |
| `send_message` | 2 | [`SendMessageReply`](#sendmessagereply) | `oneof result` |
| `mark_read` | 3 | [`MarkReadReply`](#markreadreply) | `oneof result` |
| `call` | 4 | [`CallCommandReply`](#callcommandreply) | `oneof result` |

### ReadReceiptEvent

[`communication/v1/chat.proto:76`](https://github.com/WildanFrananda/kinetix-contracts/blob/cf8c783eabc29032adafbfeabcd58c5286e155c0/proto/communication/v1/chat.proto#L76)

| Field | Number | Type |
| --- | --- | --- |
| `read_state` | 1 | [`ReadState`](#readstate) |
| `reader_unread_count` | 2 | `optional int64` |

### OpenConversationRequest

[`communication/v1/chat.proto:81`](https://github.com/WildanFrananda/kinetix-contracts/blob/cf8c783eabc29032adafbfeabcd58c5286e155c0/proto/communication/v1/chat.proto#L81)

| Field | Number | Type |
| --- | --- | --- |
| `counterpart` | 1 | `string` |
| `order_number` | 2 | `optional string` |

### OpenConversationResponse

[`communication/v1/chat.proto:86`](https://github.com/WildanFrananda/kinetix-contracts/blob/cf8c783eabc29032adafbfeabcd58c5286e155c0/proto/communication/v1/chat.proto#L86)

| Field | Number | Type |
| --- | --- | --- |
| `conversation` | 1 | [`ConversationSummary`](#conversationsummary) |

### ListConversationsResponse

[`communication/v1/chat.proto:90`](https://github.com/WildanFrananda/kinetix-contracts/blob/cf8c783eabc29032adafbfeabcd58c5286e155c0/proto/communication/v1/chat.proto#L90)

| Field | Number | Type |
| --- | --- | --- |
| `conversations` | 1 | `repeated` [`ConversationSummary`](#conversationsummary) |

### ListMessagesResponse

[`communication/v1/chat.proto:94`](https://github.com/WildanFrananda/kinetix-contracts/blob/cf8c783eabc29032adafbfeabcd58c5286e155c0/proto/communication/v1/chat.proto#L94)

| Field | Number | Type |
| --- | --- | --- |
| `messages` | 1 | `repeated` [`ChatMessage`](#chatmessage) |
| `next_before` | 2 | `optional string` |

### ErrorResponse

[`communication/v1/chat.proto:99`](https://github.com/WildanFrananda/kinetix-contracts/blob/cf8c783eabc29032adafbfeabcd58c5286e155c0/proto/communication/v1/chat.proto#L99)

| Field | Number | Type |
| --- | --- | --- |
| `error` | 1 | `string` |

## Enums

### CallState

[`communication/v1/call.proto:5`](https://github.com/WildanFrananda/kinetix-contracts/blob/cf8c783eabc29032adafbfeabcd58c5286e155c0/proto/communication/v1/call.proto#L5)

| Name | Number |
| --- | --- |
| `CALL_STATE_UNSPECIFIED` | 0 |
| `CALL_STATE_INITIATED` | 1 |
| `CALL_STATE_RINGING` | 2 |
| `CALL_STATE_ACTIVE` | 3 |
| `CALL_STATE_ENDED` | 4 |
| `CALL_STATE_REJECTED` | 5 |
| `CALL_STATE_CANCELLED` | 6 |
| `CALL_STATE_MISSED` | 7 |
| `CALL_STATE_BUSY` | 8 |
| `CALL_STATE_FAILED` | 9 |

### CallEndReason

[`communication/v1/call.proto:18`](https://github.com/WildanFrananda/kinetix-contracts/blob/cf8c783eabc29032adafbfeabcd58c5286e155c0/proto/communication/v1/call.proto#L18)

| Name | Number |
| --- | --- |
| `CALL_END_REASON_UNSPECIFIED` | 0 |
| `CALL_END_REASON_HANGUP` | 1 |
| `CALL_END_REASON_REJECTED` | 2 |
| `CALL_END_REASON_CANCELLED` | 3 |
| `CALL_END_REASON_MISSED` | 4 |
| `CALL_END_REASON_BUSY` | 5 |
| `CALL_END_REASON_FAILED` | 6 |
| `CALL_END_REASON_MAX_DURATION` | 7 |

### CallEventKind

[`communication/v1/call.proto:29`](https://github.com/WildanFrananda/kinetix-contracts/blob/cf8c783eabc29032adafbfeabcd58c5286e155c0/proto/communication/v1/call.proto#L29)

| Name | Number |
| --- | --- |
| `CALL_EVENT_KIND_UNSPECIFIED` | 0 |
| `CALL_EVENT_KIND_INCOMING` | 1 |
| `CALL_EVENT_KIND_RINGING` | 2 |
| `CALL_EVENT_KIND_ACCEPTED` | 3 |
| `CALL_EVENT_KIND_REJECTED` | 4 |
| `CALL_EVENT_KIND_CANCELLED` | 5 |
| `CALL_EVENT_KIND_ENDED` | 6 |
| `CALL_EVENT_KIND_ICE_CANDIDATE` | 7 |
| `CALL_EVENT_KIND_ANSWERED_ELSEWHERE` | 8 |

### CallCommandStatus

[`communication/v1/call.proto:41`](https://github.com/WildanFrananda/kinetix-contracts/blob/cf8c783eabc29032adafbfeabcd58c5286e155c0/proto/communication/v1/call.proto#L41)

| Name | Number |
| --- | --- |
| `CALL_COMMAND_STATUS_UNSPECIFIED` | 0 |
| `CALL_COMMAND_STATUS_ACCEPTED` | 1 |
| `CALL_COMMAND_STATUS_REFUSED` | 2 |

### IceTransportPolicy

[`communication/v1/call.proto:47`](https://github.com/WildanFrananda/kinetix-contracts/blob/cf8c783eabc29032adafbfeabcd58c5286e155c0/proto/communication/v1/call.proto#L47)

| Name | Number |
| --- | --- |
| `ICE_TRANSPORT_POLICY_UNSPECIFIED` | 0 |
| `ICE_TRANSPORT_POLICY_RELAY` | 1 |
| `ICE_TRANSPORT_POLICY_ALL` | 2 |

### CommandStatus

[`communication/v1/chat.proto:7`](https://github.com/WildanFrananda/kinetix-contracts/blob/cf8c783eabc29032adafbfeabcd58c5286e155c0/proto/communication/v1/chat.proto#L7)

| Name | Number |
| --- | --- |
| `COMMAND_STATUS_UNSPECIFIED` | 0 |
| `COMMAND_STATUS_ACCEPTED` | 1 |
| `COMMAND_STATUS_REFUSED` | 2 |

</div>
