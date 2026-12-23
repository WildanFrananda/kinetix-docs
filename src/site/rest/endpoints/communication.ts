import type { RestCase } from "../../types/rest_case.type";
import type { RestEndpoint } from "../../types/rest_endpoint.type";
import { restSource } from "../rest_source";

const controller = "src/adapters/http/CommunicationController.cpp";
const httpStatus = "src/adapters/http/HttpStatus.hpp";
const jwksAuth = "src/adapters/auth/JwksPrincipalAuthenticator.cpp";
const chatWire = "src/adapters/wire/ChatWire.cpp";
const conversationDomain = "include/domain/Conversation.hpp";
const openConversation = "src/app/OpenConversation.cpp";
const listConversations = "src/app/ListConversations.cpp";
const listMessages = "src/app/ListMessages.cpp";
const mintIceServers = "src/app/MintIceServers.cpp";
const getCall = "src/app/GetCall.cpp";
const listCalls = "src/app/ListCalls.cpp";

const buyerPrincipal = "11111111-2222-4333-8444-555555555555";
const sellerPrincipal = "22222222-3333-4444-8555-666666666666";
const conversationId = "33333333-4444-4555-8666-777777777777";
const firstMessageId = "44444444-5555-4666-8777-888888888888";
const secondMessageId = "55555555-6666-4777-8888-999999999999";
const firstCallId = "66666666-7777-4888-8999-aaaaaaaaaaaa";
const secondCallId = "77777777-8888-4999-8aaa-bbbbbbbbbbbb";

export const communicationAnswers: readonly RestCase[] = [
  {
    status: 400,
    when: "rest.communication.answers.malformed",
    json: {
      error: "malformed_input"
    },
    source: restSource("communication", httpStatus, 13, 15)
  },
  {
    status: 401,
    when: "rest.communication.answers.unauthenticated",
    json: {
      error: "not_authenticated"
    },
    source: restSource("communication", jwksAuth, 480, 580)
  },
  {
    status: 500,
    when: "rest.communication.answers.corruptRecord",
    json: {
      error: "corrupt_record"
    },
    source: restSource("communication", httpStatus, 34, 35)
  },
  {
    status: 503,
    when: "rest.communication.answers.unavailable",
    json: {
      error: "dependency_unavailable"
    },
    source: restSource("communication", controller, 127, 128)
  }
];

export const communicationEndpoints: readonly RestEndpoint[] = [
  {
    id: "communication.openConversation",
    service: "communication",
    method: "POST",
    path: "/api/v1/conversations",
    summary: "rest.communication.openConversation.summary",
    access: {
      token: "required",
      gatewayVerifies: true,
      who: "rest.communication.openConversation.who"
    },
    request: {
      fields: [
        {
          name: "counterpart",
          in: "body",
          type: "string",
          required: true,
          rule: "rest.communication.openConversation.field.counterpart"
        },
        {
          name: "orderNumber",
          in: "body",
          type: "string",
          required: false,
          rule: "rest.communication.openConversation.field.orderNumber"
        }
      ],
      json: {
        counterpart: sellerPrincipal,
        orderNumber: "ORD-2026-0042"
      }
    },
    cases: [
      {
        status: 200,
        when: "rest.communication.openConversation.case.created",
        json: {
          conversation: {
            id: conversationId,
            counterpart: sellerPrincipal,
            orderNumber: "ORD-2026-0042",
            startedAtMs: "1797936000000",
            unreadCount: "0",
            counterpartOnline: true
          }
        },
        source: restSource("communication", openConversation, 102, 117)
      },
      {
        status: 200,
        when: "rest.communication.openConversation.case.existing",
        json: {
          conversation: {
            id: conversationId,
            counterpart: sellerPrincipal,
            orderNumber: "ORD-2026-0042",
            startedAtMs: "1797936000000",
            unreadCount: "2",
            lastReadMessageId: firstMessageId,
            counterpartOnline: false
          }
        },
        source: restSource("communication", openConversation, 82, 88)
      },
      {
        status: 400,
        when: "rest.communication.openConversation.case.malformed",
        json: {
          error: "malformed_input"
        },
        source: restSource("communication", chatWire, 282, 297)
      },
      {
        status: 400,
        when: "rest.communication.openConversation.case.self",
        json: {
          error: "conversation_with_self"
        },
        source: restSource("communication", conversationDomain, 20, 37)
      },
      {
        status: 404,
        when: "rest.communication.openConversation.case.unknownPrincipal",
        json: {
          error: "unknown_principal"
        },
        source: restSource("communication", openConversation, 90, 99)
      }
    ],
    source: restSource("communication", controller, 93, 129)
  },
  {
    id: "communication.listConversations",
    service: "communication",
    method: "GET",
    path: "/api/v1/conversations",
    summary: "rest.communication.listConversations.summary",
    access: {
      token: "required",
      gatewayVerifies: true,
      who: "rest.communication.listConversations.who"
    },
    request: {
      fields: [
        {
          name: "limit",
          in: "query",
          type: "integer",
          required: false,
          rule: "rest.communication.listConversations.field.limit"
        }
      ]
    },
    cases: [
      {
        status: 200,
        when: "rest.communication.listConversations.case.listed",
        json: {
          conversations: [
            {
              id: conversationId,
              counterpart: sellerPrincipal,
              orderNumber: "ORD-2026-0042",
              startedAtMs: "1797936000000",
              unreadCount: "1",
              lastReadMessageId: firstMessageId,
              counterpartOnline: true
            }
          ]
        },
        source: restSource("communication", listConversations, 24, 113)
      }
    ],
    source: restSource("communication", controller, 131, 158)
  },
  {
    id: "communication.listMessages",
    service: "communication",
    method: "GET",
    path: "/api/v1/conversations/{conversationId}/messages",
    summary: "rest.communication.listMessages.summary",
    access: {
      token: "required",
      gatewayVerifies: true,
      who: "rest.communication.listMessages.who"
    },
    request: {
      fields: [
        {
          name: "conversationId",
          in: "path",
          type: "string",
          required: true,
          rule: "rest.communication.listMessages.field.conversationId"
        },
        {
          name: "before",
          in: "query",
          type: "string",
          required: false,
          rule: "rest.communication.listMessages.field.before"
        },
        {
          name: "limit",
          in: "query",
          type: "integer",
          required: false,
          rule: "rest.communication.listMessages.field.limit"
        }
      ]
    },
    cases: [
      {
        status: 200,
        when: "rest.communication.listMessages.case.page",
        json: {
          messages: [
            {
              id: firstMessageId,
              conversationId,
              sender: buyerPrincipal,
              body: "Is this parcel packed yet?",
              sentAtMs: "1797936010000",
              clientMsgId: "msg-client-0001"
            },
            {
              id: secondMessageId,
              conversationId,
              sender: sellerPrincipal,
              body: "Packed and waiting for courier pickup.",
              sentAtMs: "1797936045000",
              clientMsgId: "msg-client-0002"
            }
          ],
          nextBefore: firstMessageId
        },
        source: restSource("communication", controller, 160, 202)
      },
      {
        status: 200,
        when: "rest.communication.listMessages.case.empty",
        json: {
          messages: []
        },
        source: restSource("communication", controller, 191, 197)
      },
      {
        status: 400,
        when: "rest.communication.listMessages.case.malformed",
        json: {
          error: "malformed_input"
        },
        source: restSource("communication", listMessages, 28, 41)
      },
      {
        status: 404,
        when: "rest.communication.listMessages.case.notFound",
        json: {
          error: "conversation_not_found"
        },
        source: restSource("communication", controller, 28, 34)
      }
    ],
    source: restSource("communication", controller, 160, 202)
  },
  {
    id: "communication.mintIceServers",
    service: "communication",
    method: "POST",
    path: "/api/v1/calls/ice-servers",
    summary: "rest.communication.mintIceServers.summary",
    access: {
      token: "required",
      gatewayVerifies: true,
      who: "rest.communication.mintIceServers.who"
    },
    request: {
      fields: [
        {
          name: "conversationId",
          in: "body",
          type: "string",
          required: true,
          rule: "rest.communication.mintIceServers.field.conversationId"
        },
        {
          name: "callId",
          in: "body",
          type: "string",
          required: false,
          rule: "rest.communication.mintIceServers.field.callId"
        }
      ],
      json: {
        conversationId
      }
    },
    cases: [
      {
        status: 200,
        when: "rest.communication.mintIceServers.case.minted",
        json: {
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
        },
        source: restSource("communication", mintIceServers, 77, 86)
      },
      {
        status: 400,
        when: "rest.communication.mintIceServers.case.malformed",
        json: {
          error: "malformed_input"
        },
        source: restSource("communication", chatWire, 299, 314)
      },
      {
        status: 403,
        when: "rest.communication.mintIceServers.case.notPermitted",
        json: {
          error: "call_not_permitted"
        },
        source: restSource("communication", mintIceServers, 49, 51)
      },
      {
        status: 404,
        when: "rest.communication.mintIceServers.case.conversationNotFound",
        json: {
          error: "conversation_not_found"
        },
        source: restSource("communication", mintIceServers, 42, 48)
      },
      {
        status: 404,
        when: "rest.communication.mintIceServers.case.callNotFound",
        json: {
          error: "call_not_found"
        },
        source: restSource("communication", mintIceServers, 67, 70)
      },
      {
        status: 409,
        when: "rest.communication.mintIceServers.case.invalidState",
        json: {
          error: "invalid_call_state"
        },
        source: restSource("communication", mintIceServers, 71, 73)
      }
    ],
    source: restSource("communication", controller, 204, 239)
  },
  {
    id: "communication.getCall",
    service: "communication",
    method: "GET",
    path: "/api/v1/calls/{callId}",
    summary: "rest.communication.getCall.summary",
    access: {
      token: "required",
      gatewayVerifies: true,
      who: "rest.communication.getCall.who"
    },
    request: {
      fields: [
        {
          name: "callId",
          in: "path",
          type: "string",
          required: true,
          rule: "rest.communication.getCall.field.callId"
        }
      ]
    },
    cases: [
      {
        status: 200,
        when: "rest.communication.getCall.case.ringing",
        json: {
          call: {
            id: firstCallId,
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
          sdpOffer: "v=0\r\no=- 12345 2 IN IP4 203.0.113.10\r\ns=-\r\nt=0 0\r\nm=audio 9 UDP/TLS/RTP/SAVPF 111\r\n",
          pendingIceCandidates: [
            {
              candidate: "candidate:1 1 udp 16777295 203.0.113.10 52000 typ relay",
              sdpMid: "0",
              sdpMlineIndex: 0
            }
          ],
          ringExpiresAtMs: "1797936140000"
        },
        source: restSource("communication", getCall, 37, 54)
      },
      {
        status: 200,
        when: "rest.communication.getCall.case.settled",
        json: {
          call: {
            id: firstCallId,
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
          pendingIceCandidates: [],
          ringExpiresAtMs: "1797936140000"
        },
        source: restSource("communication", getCall, 37, 45)
      },
      {
        status: 400,
        when: "rest.communication.getCall.case.malformed",
        json: {
          error: "malformed_input"
        },
        source: restSource("communication", getCall, 24, 28)
      },
      {
        status: 404,
        when: "rest.communication.getCall.case.notFound",
        json: {
          error: "call_not_found"
        },
        source: restSource("communication", getCall, 33, 35)
      }
    ],
    source: restSource("communication", controller, 241, 263)
  },
  {
    id: "communication.listCalls",
    service: "communication",
    method: "GET",
    path: "/api/v1/conversations/{conversationId}/calls",
    summary: "rest.communication.listCalls.summary",
    access: {
      token: "required",
      gatewayVerifies: true,
      who: "rest.communication.listCalls.who"
    },
    request: {
      fields: [
        {
          name: "conversationId",
          in: "path",
          type: "string",
          required: true,
          rule: "rest.communication.listCalls.field.conversationId"
        },
        {
          name: "before",
          in: "query",
          type: "string",
          required: false,
          rule: "rest.communication.listCalls.field.before"
        },
        {
          name: "limit",
          in: "query",
          type: "integer",
          required: false,
          rule: "rest.communication.listCalls.field.limit"
        }
      ]
    },
    cases: [
      {
        status: 200,
        when: "rest.communication.listCalls.case.page",
        json: {
          calls: [
            {
              id: secondCallId,
              conversationId,
              orderNumber: "ORD-2026-0042",
              caller: sellerPrincipal,
              callee: buyerPrincipal,
              state: "CALL_STATE_MISSED",
              endReason: "CALL_END_REASON_MISSED",
              startedAtMs: "1797936500000",
              endedAtMs: "1797936540000",
              durationSeconds: 0,
              clientCallId: "call-client-0002"
            },
            {
              id: firstCallId,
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
            }
          ],
          nextBefore: firstCallId
        },
        source: restSource("communication", controller, 265, 307)
      },
      {
        status: 200,
        when: "rest.communication.listCalls.case.empty",
        json: {
          calls: []
        },
        source: restSource("communication", controller, 294, 302)
      },
      {
        status: 400,
        when: "rest.communication.listCalls.case.malformed",
        json: {
          error: "malformed_input"
        },
        source: restSource("communication", listCalls, 29, 42)
      },
      {
        status: 404,
        when: "rest.communication.listCalls.case.notFound",
        json: {
          error: "conversation_not_found"
        },
        source: restSource("communication", controller, 28, 34)
      }
    ],
    source: restSource("communication", controller, 265, 307)
  }
];
