import type { ProtocolChannel } from "../../types/protocol_channel.type";
import type { ProtocolMessage } from "../../types/protocol_message.type";
import { restSource } from "../rest_source";

const mqttConsumer = "src/adapters/mqtt/MqttOutboxConsumer.cpp";
const mqttDispatcher = "src/adapters/mqtt/MqttCommandDispatcher.cpp";
const mqttBroadcaster = "src/adapters/mqtt/MqttMessageBroadcaster.cpp";
const mqttTopics = "src/adapters/mqtt/MqttTopics.hpp";
const coturnProvider = "src/adapters/ice/CoturnHmacIceProvider.cpp";
const sdpPayload = "include/domain/SdpPayload.hpp";
const manageCall = "src/app/ManageCall.cpp";
const sendMessage = "src/app/SendMessage.cpp";
const markRead = "src/app/MarkConversationRead.cpp";

const buyerPrincipal = "11111111-2222-4333-8444-555555555555";
const sellerPrincipal = "22222222-3333-4444-8555-666666666666";
const conversationId = "33333333-4444-4555-8666-777777777777";
const messageId = "44444444-5555-4666-8777-888888888888";
const callId = "66666666-7777-4888-8999-aaaaaaaaaaaa";
const callerSession = "android-pixel-9-a1b2c3";
const calleeSession = "ios-iphone-16-d4e5f6";
const sampleOffer =
  "v=0\r\no=- 12345 2 IN IP4 203.0.113.10\r\ns=-\r\nt=0 0\r\nm=audio 9 UDP/TLS/RTP/SAVPF 111\r\n";
const sampleAnswer =
  "v=0\r\no=- 67890 2 IN IP4 203.0.113.20\r\ns=-\r\nt=0 0\r\nm=audio 9 UDP/TLS/RTP/SAVPF 111\r\n";

const mqttBrokerId = "communication.mqttBroker";
const turnRelayId = "communication.turnRelay";

const replyTopic = `kinetix/communication/principals/${buyerPrincipal}/replies`;

export const communicationChannels: readonly ProtocolChannel[] = [
  {
    id: mqttBrokerId,
    service: "communication",
    protocol: "mqtt",
    badge: "MQTTS",
    address: "mqtts://api.wildanfrananda.my.id:8883",
    summary: "rest.communication.mqttBroker.summary",
    transport: "rest.communication.mqttBroker.transport",
    access: "rest.communication.mqttBroker.access",
    limits: "rest.communication.mqttBroker.limits",
    fields: [
      {
        name: "username",
        in: "connect",
        type: "string",
        required: true,
        rule: "rest.communication.mqttBroker.field.username"
      },
      {
        name: "password",
        in: "connect",
        type: "string",
        required: true,
        rule: "rest.communication.mqttBroker.field.password"
      },
      {
        name: "client_id",
        in: "connect",
        type: "string",
        required: true,
        rule: "rest.communication.mqttBroker.field.clientId"
      },
      {
        name: "clean_start",
        in: "connect",
        type: "boolean",
        required: false,
        rule: "rest.communication.mqttBroker.field.cleanStart"
      },
      {
        name: "session_expiry_interval",
        in: "property",
        type: "integer",
        required: false,
        rule: "rest.communication.mqttBroker.field.sessionExpiry"
      }
    ],
    snippets: [
      {
        title: "rest.common.part.endpoints",
        lang: "text",
        code: [
          "Native apps: mqtts://api.wildanfrananda.my.id:8883",
          "Browsers:    wss://api.wildanfrananda.my.id:8084/mqtt"
        ].join("\n")
      },
      {
        title: "rest.common.part.config",
        lang: "json",
        code: JSON.stringify(
          {
            protocolVersion: 5,
            username: buyerPrincipal,
            password: "<access-token>",
            clientId: callerSession,
            cleanStart: false,
            keepAliveSeconds: 30,
            properties: {
              sessionExpiryInterval: 300
            }
          },
          null,
          2
        )
      }
    ],
    outcomes: [
      {
        badge: "CONNACK 0x00 Success",
        tone: "green",
        when: "rest.communication.mqttBroker.outcome.connected",
        source: restSource("communication", mqttConsumer, 244, 275)
      },
      {
        badge: "CONNACK 0x86 Bad User Name or Password",
        tone: "red",
        when: "rest.communication.mqttBroker.outcome.badCredentials",
        source: restSource("communication", mqttConsumer, 250, 260)
      },
      {
        badge: "DISCONNECT 0x87 Not Authorized",
        tone: "red",
        when: "rest.communication.mqttBroker.outcome.aclDenied",
        source: restSource("communication", mqttTopics, 89, 130)
      },
      {
        badge: "DISCONNECT · Token Expired",
        tone: "orange",
        when: "rest.communication.mqttBroker.outcome.tokenExpired",
        source: restSource("communication", mqttConsumer, 277, 290)
      }
    ],
    source: restSource("communication", mqttConsumer, 234, 275)
  },
  {
    id: turnRelayId,
    service: "communication",
    protocol: "turn",
    badge: "TURNS",
    address: "turns:turn.wildanfrananda.my.id:443?transport=tcp",
    summary: "rest.communication.turnRelay.summary",
    transport: "rest.communication.turnRelay.transport",
    access: "rest.communication.turnRelay.access",
    limits: "rest.communication.turnRelay.limits",
    fields: [
      {
        name: "iceServers",
        in: "media",
        type: "array",
        required: true,
        rule: "rest.communication.turnRelay.field.iceServers"
      },
      {
        name: "iceTransportPolicy",
        in: "media",
        type: "string",
        required: true,
        rule: "rest.communication.turnRelay.field.iceTransportPolicy"
      },
      {
        name: "m=audio",
        in: "media",
        type: "SDP media line",
        required: true,
        rule: "rest.communication.turnRelay.field.audioOnly"
      },
      {
        name: "username",
        in: "connect",
        type: "string",
        required: true,
        rule: "rest.communication.turnRelay.field.username"
      },
      {
        name: "credential",
        in: "connect",
        type: "string",
        required: true,
        rule: "rest.communication.turnRelay.field.credential"
      }
    ],
    snippets: [
      {
        title: "rest.common.part.endpoints",
        lang: "text",
        code: [
          "Primary (TLS/TCP, firewall-safe): turns:turn.wildanfrananda.my.id:443?transport=tcp",
          "Fallback (UDP, lowest latency):   turn:turn.wildanfrananda.my.id:3478?transport=udp"
        ].join("\n")
      },
      {
        title: "rest.common.part.config",
        lang: "json",
        code: JSON.stringify(
          {
            iceTransportPolicy: "relay",
            bundlePolicy: "max-bundle",
            rtcpMuxPolicy: "require",
            iceServers: [
              {
                urls: [
                  "turns:turn.wildanfrananda.my.id:443?transport=tcp",
                  "turn:turn.wildanfrananda.my.id:3478?transport=udp"
                ],
                username: `1797936900:${buyerPrincipal}`,
                credential: "<short-lived-hmac-credential>"
              }
            ]
          },
          null,
          2
        )
      }
    ],
    outcomes: [
      {
        badge: "ALLOCATE 200 Relay Ready",
        tone: "green",
        when: "rest.communication.turnRelay.outcome.allocated",
        source: restSource("communication", coturnProvider, 39, 86)
      },
      {
        badge: "401 Unauthorized / Stale Nonce",
        tone: "red",
        when: "rest.communication.turnRelay.outcome.expired",
        source: restSource("communication", coturnProvider, 46, 52)
      },
      {
        badge: "403 Forbidden / Denied Peer IP",
        tone: "red",
        when: "rest.communication.turnRelay.outcome.deniedPeer",
        source: restSource("communication", coturnProvider, 74, 85)
      },
      {
        badge: "REFUSED · m=video Rejected",
        tone: "red",
        when: "rest.communication.turnRelay.outcome.videoRejected",
        source: restSource("communication", sdpPayload, 17, 56)
      }
    ],
    source: restSource("communication", coturnProvider, 39, 86)
  }
];

export const communicationMessages: readonly ProtocolMessage[] = [
  {
    id: "communication.mqttBroker.sendMessage",
    channel: mqttBrokerId,
    service: "communication",
    protocol: "mqtt",
    direction: "publish",
    address: "kinetix/communication/principals/{principalId}/outbox",
    summary: "rest.communication.mqtt.sendMessage.summary",
    delivery: "rest.communication.mqtt.sendMessage.delivery",
    schema: {
      label: "communication.v1.SendMessageCommand",
      href: "/apis/grpc/communication-v1/#sendmessagecommand"
    },
    fields: [
      {
        name: "principalId",
        in: "topic",
        type: "string",
        required: true,
        rule: "rest.communication.mqtt.sendMessage.field.principalId"
      },
      {
        name: "Correlation Data",
        in: "property",
        type: "bytes",
        required: false,
        rule: "rest.communication.mqtt.sendMessage.field.correlationData"
      },
      {
        name: "client_msg_id",
        in: "payload",
        type: "string",
        required: true,
        rule: "rest.communication.mqtt.sendMessage.field.clientMsgId"
      },
      {
        name: "conversation_id",
        in: "payload",
        type: "string",
        required: true,
        rule: "rest.communication.mqtt.sendMessage.field.conversationId"
      },
      {
        name: "body",
        in: "payload",
        type: "string",
        required: true,
        rule: "rest.communication.mqtt.sendMessage.field.body"
      }
    ],
    properties: ["QoS: 1", "Correlation Data: msg-client-0001"],
    json: {
      clientMsgId: "msg-client-0001",
      conversationId,
      body: "Is this parcel packed yet?"
    },
    outcomes: [
      {
        badge: "ACCEPTED",
        tone: "green",
        when: "rest.communication.mqtt.sendMessage.outcome.accepted",
        topic: replyTopic,
        properties: ["QoS: 1", "Correlation Data: msg-client-0001"],
        json: {
          correlationId: "msg-client-0001",
          sendMessage: {
            status: "COMMAND_STATUS_ACCEPTED",
            message: {
              id: messageId,
              conversationId,
              sender: buyerPrincipal,
              body: "Is this parcel packed yet?",
              sentAtMs: "1797936010000",
              clientMsgId: "msg-client-0001"
            },
            duplicate: false,
            deliveredLive: true
          }
        },
        source: restSource("communication", mqttDispatcher, 240, 272)
      },
      {
        badge: "ACCEPTED · duplicate",
        tone: "green",
        when: "rest.communication.mqtt.sendMessage.outcome.duplicate",
        topic: replyTopic,
        json: {
          correlationId: "msg-client-0001",
          sendMessage: {
            status: "COMMAND_STATUS_ACCEPTED",
            message: {
              id: messageId,
              conversationId,
              sender: buyerPrincipal,
              body: "Is this parcel packed yet?",
              sentAtMs: "1797936010000",
              clientMsgId: "msg-client-0001"
            },
            duplicate: true,
            deliveredLive: true
          }
        },
        source: restSource("communication", sendMessage, 69, 82)
      },
      {
        badge: "REFUSED · malformed_input",
        tone: "red",
        when: "rest.communication.mqtt.sendMessage.outcome.malformed",
        topic: replyTopic,
        json: {
          correlationId: "msg-client-0001",
          sendMessage: {
            status: "COMMAND_STATUS_REFUSED",
            error: "malformed_input"
          }
        },
        source: restSource("communication", mqttDispatcher, 173, 200)
      },
      {
        badge: "REFUSED · conversation_not_found",
        tone: "red",
        when: "rest.communication.mqtt.sendMessage.outcome.notFound",
        topic: replyTopic,
        json: {
          correlationId: "msg-client-0001",
          sendMessage: {
            status: "COMMAND_STATUS_REFUSED",
            error: "conversation_not_found"
          }
        },
        source: restSource("communication", mqttDispatcher, 223, 232)
      },
      {
        badge: "NO PUBACK · retry",
        tone: "orange",
        when: "rest.communication.mqtt.sendMessage.outcome.unavailable",
        source: restSource("communication", mqttDispatcher, 212, 221)
      }
    ],
    source: restSource("communication", mqttDispatcher, 154, 273)
  },
  {
    id: "communication.mqttBroker.markRead",
    channel: mqttBrokerId,
    service: "communication",
    protocol: "mqtt",
    direction: "publish",
    address: "kinetix/communication/principals/{principalId}/read",
    summary: "rest.communication.mqtt.markRead.summary",
    delivery: "rest.communication.mqtt.markRead.delivery",
    schema: {
      label: "communication.v1.MarkReadCommand",
      href: "/apis/grpc/communication-v1/#markreadcommand"
    },
    fields: [
      {
        name: "principalId",
        in: "topic",
        type: "string",
        required: true,
        rule: "rest.communication.mqtt.markRead.field.principalId"
      },
      {
        name: "Correlation Data",
        in: "property",
        type: "bytes",
        required: false,
        rule: "rest.communication.mqtt.markRead.field.correlationData"
      },
      {
        name: "client_req_id",
        in: "payload",
        type: "string",
        required: false,
        rule: "rest.communication.mqtt.markRead.field.clientReqId"
      },
      {
        name: "conversation_id",
        in: "payload",
        type: "string",
        required: true,
        rule: "rest.communication.mqtt.markRead.field.conversationId"
      },
      {
        name: "last_read_message_id",
        in: "payload",
        type: "string",
        required: true,
        rule: "rest.communication.mqtt.markRead.field.lastReadMessageId"
      }
    ],
    properties: ["QoS: 1", "Correlation Data: read-req-0001"],
    json: {
      clientReqId: "read-req-0001",
      conversationId,
      lastReadMessageId: messageId
    },
    outcomes: [
      {
        badge: "ACCEPTED · advanced",
        tone: "green",
        when: "rest.communication.mqtt.markRead.outcome.advanced",
        topic: replyTopic,
        properties: ["QoS: 1", "Correlation Data: read-req-0001"],
        json: {
          correlationId: "read-req-0001",
          markRead: {
            status: "COMMAND_STATUS_ACCEPTED",
            readState: {
              conversationId,
              reader: buyerPrincipal,
              lastReadMessageId: messageId,
              updatedAtMs: "1797936050000"
            },
            unreadCount: "0",
            advanced: true
          }
        },
        source: restSource("communication", mqttDispatcher, 362, 394)
      },
      {
        badge: "ACCEPTED · stale",
        tone: "green",
        when: "rest.communication.mqtt.markRead.outcome.stale",
        topic: replyTopic,
        json: {
          correlationId: "read-req-0001",
          markRead: {
            status: "COMMAND_STATUS_ACCEPTED",
            readState: {
              conversationId,
              reader: buyerPrincipal,
              lastReadMessageId: messageId,
              updatedAtMs: "1797936050000"
            },
            unreadCount: "0",
            advanced: false
          }
        },
        source: restSource("communication", markRead, 62, 96)
      },
      {
        badge: "REFUSED · message_not_found",
        tone: "red",
        when: "rest.communication.mqtt.markRead.outcome.refused",
        topic: replyTopic,
        json: {
          correlationId: "read-req-0001",
          markRead: {
            status: "COMMAND_STATUS_REFUSED",
            error: "message_not_found"
          }
        },
        source: restSource("communication", mqttDispatcher, 345, 353)
      },
      {
        badge: "NO PUBACK · retry",
        tone: "orange",
        when: "rest.communication.mqtt.markRead.outcome.unavailable",
        source: restSource("communication", mqttDispatcher, 333, 342)
      }
    ],
    source: restSource("communication", mqttDispatcher, 275, 395)
  },
  {
    id: "communication.mqttBroker.callCommand",
    channel: mqttBrokerId,
    service: "communication",
    protocol: "mqtt",
    direction: "publish",
    address: "kinetix/communication/principals/{principalId}/call",
    summary: "rest.communication.mqtt.callCommand.summary",
    delivery: "rest.communication.mqtt.callCommand.delivery",
    schema: {
      label: "communication.v1.CallCommand",
      href: "/apis/grpc/communication-v1/#callcommand"
    },
    fields: [
      {
        name: "principalId",
        in: "topic",
        type: "string",
        required: true,
        rule: "rest.communication.mqtt.callCommand.field.principalId"
      },
      {
        name: "Correlation Data",
        in: "property",
        type: "bytes",
        required: false,
        rule: "rest.communication.mqtt.callCommand.field.correlationData"
      },
      {
        name: "client_req_id",
        in: "payload",
        type: "string",
        required: true,
        rule: "rest.communication.mqtt.callCommand.field.clientReqId"
      },
      {
        name: "start",
        in: "payload",
        type: "StartCallCommand (oneof)",
        required: false,
        rule: "rest.communication.mqtt.callCommand.field.start"
      },
      {
        name: "ring",
        in: "payload",
        type: "RingCallCommand (oneof)",
        required: false,
        rule: "rest.communication.mqtt.callCommand.field.ring"
      },
      {
        name: "accept",
        in: "payload",
        type: "AcceptCallCommand (oneof)",
        required: false,
        rule: "rest.communication.mqtt.callCommand.field.accept"
      },
      {
        name: "reject / cancel / end",
        in: "payload",
        type: "Call lifecycle (oneof)",
        required: false,
        rule: "rest.communication.mqtt.callCommand.field.terminate"
      },
      {
        name: "ice_candidate",
        in: "payload",
        type: "SendIceCandidateCommand (oneof)",
        required: false,
        rule: "rest.communication.mqtt.callCommand.field.iceCandidate"
      }
    ],
    properties: ["QoS: 1", "Correlation Data: call-req-0001"],
    json: {
      clientReqId: "call-req-0001",
      start: {
        clientCallId: "call-client-0001",
        conversationId,
        callerSessionId: callerSession,
        sdpOffer: sampleOffer
      }
    },
    outcomes: [
      {
        badge: "ACCEPTED · call started",
        tone: "green",
        when: "rest.communication.mqtt.callCommand.outcome.accepted",
        topic: replyTopic,
        properties: ["QoS: 1", "Correlation Data: call-req-0001"],
        json: {
          correlationId: "call-req-0001",
          call: {
            status: "CALL_COMMAND_STATUS_ACCEPTED",
            call: {
              id: callId,
              conversationId,
              orderNumber: "ORD-2026-0042",
              caller: buyerPrincipal,
              callee: sellerPrincipal,
              state: "CALL_STATE_INITIATED",
              endReason: "CALL_END_REASON_UNSPECIFIED",
              startedAtMs: "1797936100000",
              durationSeconds: 0,
              clientCallId: "call-client-0001"
            },
            duplicate: false,
            ice: {
              iceServers: [
                {
                  urls: [
                    "turns:turn.wildanfrananda.my.id:443?transport=tcp",
                    "turn:turn.wildanfrananda.my.id:3478?transport=udp"
                  ],
                  username: `1797936900:${buyerPrincipal}`,
                  credential: "<short-lived-hmac-credential>"
                }
              ],
              transportPolicy: "ICE_TRANSPORT_POLICY_RELAY",
              expiresAtMs: "1797936900000",
              ttlSeconds: 900
            }
          }
        },
        source: restSource("communication", mqttDispatcher, 569, 608)
      },
      {
        badge: "REFUSED · call_not_permitted",
        tone: "red",
        when: "rest.communication.mqtt.callCommand.outcome.notPermitted",
        topic: replyTopic,
        json: {
          correlationId: "call-req-0001",
          call: {
            status: "CALL_COMMAND_STATUS_REFUSED",
            error: "call_not_permitted"
          }
        },
        source: restSource("communication", manageCall, 89, 108)
      },
      {
        badge: "REFUSED · callee_busy",
        tone: "red",
        when: "rest.communication.mqtt.callCommand.outcome.busy",
        topic: replyTopic,
        json: {
          correlationId: "call-req-0001",
          call: {
            status: "CALL_COMMAND_STATUS_REFUSED",
            error: "callee_busy"
          }
        },
        source: restSource("communication", manageCall, 134, 141)
      },
      {
        badge: "REFUSED · rate_limited",
        tone: "red",
        when: "rest.communication.mqtt.callCommand.outcome.rateLimited",
        topic: replyTopic,
        json: {
          correlationId: "call-req-0001",
          call: {
            status: "CALL_COMMAND_STATUS_REFUSED",
            error: "rate_limited"
          }
        },
        source: restSource("communication", manageCall, 110, 117)
      },
      {
        badge: "REFUSED · invalid_call_state",
        tone: "red",
        when: "rest.communication.mqtt.callCommand.outcome.invalidState",
        topic: replyTopic,
        json: {
          correlationId: "call-req-0001",
          call: {
            status: "CALL_COMMAND_STATUS_REFUSED",
            error: "invalid_call_state"
          }
        },
        source: restSource("communication", mqttDispatcher, 549, 560)
      },
      {
        badge: "NO PUBACK · retry",
        tone: "orange",
        when: "rest.communication.mqtt.callCommand.outcome.unavailable",
        source: restSource("communication", mqttDispatcher, 539, 548)
      }
    ],
    source: restSource("communication", mqttDispatcher, 397, 608)
  },
  {
    id: "communication.mqttBroker.messages",
    channel: mqttBrokerId,
    service: "communication",
    protocol: "mqtt",
    direction: "subscribe",
    address: "kinetix/communication/principals/{principalId}/messages",
    summary: "rest.communication.mqtt.messages.summary",
    delivery: "rest.communication.mqtt.messages.delivery",
    schema: {
      label: "communication.v1.ChatMessage",
      href: "/apis/grpc/communication-v1/#chatmessage"
    },
    fields: [
      {
        name: "id",
        in: "payload",
        type: "string",
        required: true,
        rule: "rest.communication.mqtt.messages.field.id"
      },
      {
        name: "conversation_id",
        in: "payload",
        type: "string",
        required: true,
        rule: "rest.communication.mqtt.messages.field.conversationId"
      },
      {
        name: "sender",
        in: "payload",
        type: "string",
        required: true,
        rule: "rest.communication.mqtt.messages.field.sender"
      },
      {
        name: "body",
        in: "payload",
        type: "string",
        required: true,
        rule: "rest.communication.mqtt.messages.field.body"
      },
      {
        name: "sent_at_ms",
        in: "payload",
        type: "int64",
        required: true,
        rule: "rest.communication.mqtt.messages.field.sentAtMs"
      },
      {
        name: "client_msg_id",
        in: "payload",
        type: "string",
        required: true,
        rule: "rest.communication.mqtt.messages.field.clientMsgId"
      }
    ],
    properties: ["QoS: 1"],
    json: {
      id: messageId,
      conversationId,
      sender: buyerPrincipal,
      body: "Is this parcel packed yet?",
      sentAtMs: "1797936010000",
      clientMsgId: "msg-client-0001"
    },
    outcomes: [],
    source: restSource("communication", mqttBroadcaster, 323, 343)
  },
  {
    id: "communication.mqttBroker.receipts",
    channel: mqttBrokerId,
    service: "communication",
    protocol: "mqtt",
    direction: "subscribe",
    address: "kinetix/communication/principals/{principalId}/receipts",
    summary: "rest.communication.mqtt.receipts.summary",
    delivery: "rest.communication.mqtt.receipts.delivery",
    schema: {
      label: "communication.v1.ReadReceiptEvent",
      href: "/apis/grpc/communication-v1/#readreceiptevent"
    },
    fields: [
      {
        name: "read_state",
        in: "payload",
        type: "ReadState",
        required: true,
        rule: "rest.communication.mqtt.receipts.field.readState"
      },
      {
        name: "reader_unread_count",
        in: "payload",
        type: "int64",
        required: false,
        rule: "rest.communication.mqtt.receipts.field.readerUnreadCount"
      }
    ],
    outcomes: [
      {
        badge: "Reader's sessions",
        tone: "blue",
        when: "rest.communication.mqtt.receipts.outcome.reader",
        properties: ["QoS: 1"],
        json: {
          readState: {
            conversationId,
            reader: buyerPrincipal,
            lastReadMessageId: messageId,
            updatedAtMs: "1797936050000"
          },
          readerUnreadCount: "0"
        },
        source: restSource("communication", mqttBroadcaster, 345, 360)
      },
      {
        badge: "Counterpart's sessions",
        tone: "blue",
        when: "rest.communication.mqtt.receipts.outcome.counterpart",
        properties: ["QoS: 1"],
        json: {
          readState: {
            conversationId,
            reader: buyerPrincipal,
            lastReadMessageId: messageId,
            updatedAtMs: "1797936050000"
          }
        },
        source: restSource("communication", mqttBroadcaster, 351, 368)
      }
    ],
    source: restSource("communication", mqttBroadcaster, 345, 381)
  },
  {
    id: "communication.mqttBroker.replies",
    channel: mqttBrokerId,
    service: "communication",
    protocol: "mqtt",
    direction: "subscribe",
    address: "kinetix/communication/principals/{principalId}/replies",
    summary: "rest.communication.mqtt.replies.summary",
    delivery: "rest.communication.mqtt.replies.delivery",
    schema: {
      label: "communication.v1.CommandReply",
      href: "/apis/grpc/communication-v1/#commandreply"
    },
    fields: [
      {
        name: "Correlation Data",
        in: "property",
        type: "bytes",
        required: true,
        rule: "rest.communication.mqtt.replies.field.correlationData"
      },
      {
        name: "correlation_id",
        in: "payload",
        type: "string",
        required: true,
        rule: "rest.communication.mqtt.replies.field.correlationId"
      },
      {
        name: "send_message / mark_read / call",
        in: "payload",
        type: "oneof result",
        required: true,
        rule: "rest.communication.mqtt.replies.field.result"
      }
    ],
    properties: ["QoS: 1", "Correlation Data: <echoed from command>"],
    json: {
      correlationId: "msg-client-0001",
      sendMessage: {
        status: "COMMAND_STATUS_ACCEPTED",
        message: {
          id: messageId,
          conversationId,
          sender: buyerPrincipal,
          body: "Is this parcel packed yet?",
          sentAtMs: "1797936010000",
          clientMsgId: "msg-client-0001"
        },
        duplicate: false,
        deliveredLive: true
      }
    },
    outcomes: [],
    source: restSource("communication", mqttConsumer, 326, 355)
  },
  {
    id: "communication.mqttBroker.calls",
    channel: mqttBrokerId,
    service: "communication",
    protocol: "mqtt",
    direction: "subscribe",
    address: "kinetix/communication/principals/{principalId}/calls",
    summary: "rest.communication.mqtt.calls.summary",
    delivery: "rest.communication.mqtt.calls.delivery",
    schema: {
      label: "communication.v1.CallEvent",
      href: "/apis/grpc/communication-v1/#callevent"
    },
    fields: [
      {
        name: "Message Expiry Interval",
        in: "property",
        type: "uint32 (seconds)",
        required: true,
        rule: "rest.communication.mqtt.calls.field.messageExpiry"
      },
      {
        name: "kind",
        in: "payload",
        type: "CallEventKind",
        required: true,
        rule: "rest.communication.mqtt.calls.field.kind"
      },
      {
        name: "call",
        in: "payload",
        type: "CallRecord",
        required: true,
        rule: "rest.communication.mqtt.calls.field.call"
      },
      {
        name: "from_session_id / target_session_id",
        in: "payload",
        type: "string",
        required: false,
        rule: "rest.communication.mqtt.calls.field.sessions"
      },
      {
        name: "sdp / ice_candidate",
        in: "payload",
        type: "string / IceCandidate",
        required: false,
        rule: "rest.communication.mqtt.calls.field.media"
      }
    ],
    outcomes: [
      {
        badge: "INCOMING · expiry 40 s",
        tone: "blue",
        when: "rest.communication.mqtt.calls.outcome.incoming",
        properties: ["QoS: 1", "Message Expiry Interval: 40"],
        json: {
          kind: "CALL_EVENT_KIND_INCOMING",
          call: {
            id: callId,
            conversationId,
            orderNumber: "ORD-2026-0042",
            caller: buyerPrincipal,
            callee: sellerPrincipal,
            state: "CALL_STATE_INITIATED",
            endReason: "CALL_END_REASON_UNSPECIFIED",
            startedAtMs: "1797936100000",
            durationSeconds: 0,
            clientCallId: "call-client-0001"
          },
          fromSessionId: callerSession,
          targetSessionId: "",
          sdp: sampleOffer,
          expiresAtMs: "1797936140000"
        },
        source: restSource("communication", manageCall, 165, 179)
      },
      {
        badge: "RINGING · expiry 40 s",
        tone: "blue",
        when: "rest.communication.mqtt.calls.outcome.ringing",
        properties: ["QoS: 1", "Message Expiry Interval: 40"],
        json: {
          kind: "CALL_EVENT_KIND_RINGING",
          call: {
            id: callId,
            conversationId,
            orderNumber: "ORD-2026-0042",
            caller: buyerPrincipal,
            callee: sellerPrincipal,
            state: "CALL_STATE_RINGING",
            endReason: "CALL_END_REASON_UNSPECIFIED",
            startedAtMs: "1797936100000",
            durationSeconds: 0,
            clientCallId: "call-client-0001"
          },
          fromSessionId: calleeSession,
          targetSessionId: callerSession
        },
        source: restSource("communication", manageCall, 237, 250)
      },
      {
        badge: "ACCEPTED · expiry 30 s",
        tone: "green",
        when: "rest.communication.mqtt.calls.outcome.accepted",
        properties: ["QoS: 1", "Message Expiry Interval: 30"],
        json: {
          kind: "CALL_EVENT_KIND_ACCEPTED",
          call: {
            id: callId,
            conversationId,
            orderNumber: "ORD-2026-0042",
            caller: buyerPrincipal,
            callee: sellerPrincipal,
            state: "CALL_STATE_ACTIVE",
            endReason: "CALL_END_REASON_UNSPECIFIED",
            startedAtMs: "1797936100000",
            answeredAtMs: "1797936106000",
            durationSeconds: 0,
            clientCallId: "call-client-0001"
          },
          fromSessionId: calleeSession,
          targetSessionId: callerSession,
          sdp: sampleAnswer
        },
        source: restSource("communication", manageCall, 293, 307)
      },
      {
        badge: "ICE_CANDIDATE · expiry 30 s",
        tone: "blue",
        when: "rest.communication.mqtt.calls.outcome.iceCandidate",
        properties: ["QoS: 1", "Message Expiry Interval: 30"],
        json: {
          kind: "CALL_EVENT_KIND_ICE_CANDIDATE",
          call: {
            id: callId,
            conversationId,
            orderNumber: "ORD-2026-0042",
            caller: buyerPrincipal,
            callee: sellerPrincipal,
            state: "CALL_STATE_ACTIVE",
            endReason: "CALL_END_REASON_UNSPECIFIED",
            startedAtMs: "1797936100000",
            answeredAtMs: "1797936106000",
            durationSeconds: 0,
            clientCallId: "call-client-0001"
          },
          fromSessionId: callerSession,
          targetSessionId: calleeSession,
          iceCandidate: {
            candidate: "candidate:1 1 udp 16777295 203.0.113.10 52000 typ relay",
            sdpMid: "0",
            sdpMlineIndex: 0
          }
        },
        source: restSource("communication", manageCall, 560, 574)
      },
      {
        badge: "ANSWERED_ELSEWHERE · expiry 30 s",
        tone: "orange",
        when: "rest.communication.mqtt.calls.outcome.answeredElsewhere",
        properties: ["QoS: 1", "Message Expiry Interval: 30"],
        json: {
          kind: "CALL_EVENT_KIND_ANSWERED_ELSEWHERE",
          call: {
            id: callId,
            conversationId,
            orderNumber: "ORD-2026-0042",
            caller: buyerPrincipal,
            callee: sellerPrincipal,
            state: "CALL_STATE_ACTIVE",
            endReason: "CALL_END_REASON_UNSPECIFIED",
            startedAtMs: "1797936100000",
            answeredAtMs: "1797936106000",
            durationSeconds: 0,
            clientCallId: "call-client-0001"
          },
          fromSessionId: calleeSession,
          targetSessionId: ""
        },
        source: restSource("communication", manageCall, 309, 321)
      },
      {
        badge: "REJECTED / CANCELLED / ENDED · expiry 30 s",
        tone: "red",
        when: "rest.communication.mqtt.calls.outcome.terminated",
        properties: ["QoS: 1", "Message Expiry Interval: 30"],
        json: {
          kind: "CALL_EVENT_KIND_ENDED",
          call: {
            id: callId,
            conversationId,
            orderNumber: "ORD-2026-0042",
            caller: buyerPrincipal,
            callee: sellerPrincipal,
            state: "CALL_STATE_ENDED",
            endReason: "CALL_END_REASON_HANGUP",
            startedAtMs: "1797936100000",
            answeredAtMs: "1797936106000",
            endedAtMs: "1797936290000",
            durationSeconds: 184,
            clientCallId: "call-client-0001"
          },
          fromSessionId: "",
          targetSessionId: calleeSession
        },
        source: restSource("communication", manageCall, 495, 515)
      }
    ],
    source: restSource("communication", mqttBroadcaster, 383, 398)
  }
];
