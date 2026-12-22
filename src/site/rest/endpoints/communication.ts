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

const buyerPrincipal = "11111111-2222-4333-8444-555555555555";
const sellerPrincipal = "22222222-3333-4444-8555-666666666666";
const conversationId = "33333333-4444-4555-8666-777777777777";
const firstMessageId = "44444444-5555-4666-8777-888888888888";
const secondMessageId = "55555555-6666-4777-8888-999999999999";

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
    source: restSource("communication", httpStatus, 27, 28)
  },
  {
    status: 503,
    when: "rest.communication.answers.unavailable",
    json: {
      error: "dependency_unavailable"
    },
    source: restSource("communication", controller, 122, 124)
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
        source: restSource("communication", chatWire, 100, 115)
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
    source: restSource("communication", controller, 89, 124)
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
    source: restSource("communication", controller, 126, 152)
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
        source: restSource("communication", controller, 154, 196)
      },
      {
        status: 200,
        when: "rest.communication.listMessages.case.empty",
        json: {
          messages: []
        },
        source: restSource("communication", controller, 183, 191)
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
        source: restSource("communication", controller, 27, 32)
      }
    ],
    source: restSource("communication", controller, 154, 196)
  }
];
