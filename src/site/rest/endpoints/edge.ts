import type { RestCase } from "../../types/rest_case.type";
import type { RestEndpoint } from "../../types/rest_endpoint.type";
import { passkeyAssertionCredential, passkeyRequestOptions } from "../passkey_examples";
import { restSource } from "../rest_source";

const requestId = "6f1c2b9e-3d4a-4f5e-8a7b-9c0d1e2f3a4b";
const edgeRequestId = "a1b2c3d4e5f60718293a4b5c6d7e8f90";
const sessionValue = "AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA";
const pendingValue = "BBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBB";
const attributes = "Path=/; Secure; HttpOnly; SameSite=Strict";
const noStore = "Cache-Control: no-store";
const sellerWebSession = `Set-Cookie: __Host-kx_session=${sessionValue}; ${attributes}; Max-Age=2592000`;
const backofficeSession = `Set-Cookie: __Host-kx_session=${sessionValue}; ${attributes}`;
const challengePending = `Set-Cookie: __Host-kx_pending=${pendingValue}; ${attributes}; Max-Age=300`;
const enrolmentPending = `Set-Cookie: __Host-kx_pending=${pendingValue}; ${attributes}; Max-Age=600`;
const expiredSession = `Set-Cookie: __Host-kx_session=; ${attributes}; Max-Age=0`;
const expiredPending = `Set-Cookie: __Host-kx_pending=; ${attributes}; Max-Age=0`;
const sendsSession = "Cookie: __Host-kx_session=<session>";
const sendsPending = "Cookie: __Host-kx_pending=<pending>";

export const edgeAnswers: readonly RestCase[] = [
  {
    status: 401,
    when: "rest.edge.answers.sessionRequired",
    headers: [noStore],
    json: {
      error: "SESSION_REQUIRED",
      message: "Sign in first.",
      requestId
    },
    source: restSource("edge", "src/http/session_use.tl", 29, 32)
  },
  {
    status: 401,
    when: "rest.edge.answers.sessionEnded",
    headers: [expiredSession, noStore],
    json: {
      error: "SESSION_ENDED",
      message: "The session has ended. Sign in again.",
      requestId
    },
    source: restSource("edge", "src/http/session_use.tl", 22, 42)
  },
  {
    status: 403,
    when: "rest.edge.answers.csrfRefused",
    headers: [noStore],
    json: {
      error: "CSRF_REFUSED",
      message: "This request did not come from the application's own page, so nothing was done.",
      requestId
    },
    source: restSource("edge", "src/http/router.tl", 336, 360)
  },
  {
    status: 403,
    when: "rest.edge.answers.roleRefused",
    headers: [expiredSession, noStore],
    json: {
      error: "ROLE_REFUSED",
      message: "This account cannot use this application.",
      requestId
    },
    source: restSource("edge", "src/http/session_use.tl", 52, 63)
  },
  {
    status: 404,
    when: "rest.edge.answers.notFound",
    headers: [noStore],
    json: {
      error: "NOT_FOUND",
      message: "Nothing is served at this path.",
      requestId
    },
    source: restSource("edge", "src/http/router.tl", 382, 385)
  },
  {
    status: 404,
    when: "rest.edge.answers.refusedPath",
    headers: [noStore],
    json: {
      error: "NOT_FOUND",
      message: "Nothing is served at this path.",
      requestId
    },
    source: restSource("edge", "src/http/forward.tl", 80, 83)
  },
  {
    status: 405,
    when: "rest.edge.answers.methodNotAllowed",
    headers: ["Allow: GET", noStore],
    json: {
      error: "METHOD_NOT_ALLOWED",
      message: "This path does not take that method.",
      requestId
    },
    source: restSource("edge", "src/http/router.tl", 389, 391)
  },
  {
    status: 413,
    when: "rest.edge.answers.payloadTooLarge",
    headers: [noStore],
    json: {
      error: "PAYLOAD_TOO_LARGE",
      message: "The request body is larger than the edge accepts.",
      requestId: edgeRequestId
    },
    source: restSource("edge", "nginx/nginx.conf", 45, 46)
  },
  {
    status: 414,
    when: "rest.edge.answers.uriTooLong",
    headers: [noStore],
    json: {
      error: "URI_TOO_LONG",
      message: "The request path is longer than the edge accepts.",
      requestId: edgeRequestId
    },
    source: restSource("edge", "nginx/nginx.conf", 142, 146)
  },
  {
    status: 415,
    when: "rest.edge.answers.jsonRequired",
    headers: [noStore],
    json: {
      error: "JSON_REQUIRED",
      message: "Request bodies must be application/json.",
      requestId
    },
    source: restSource("edge", "src/http/router.tl", 343, 349)
  },
  {
    status: 431,
    when: "rest.edge.answers.headersTooLarge",
    headers: [noStore],
    json: {
      error: "HEADERS_TOO_LARGE",
      message: "The request headers are larger than the edge accepts.",
      requestId: edgeRequestId
    },
    source: restSource("edge", "nginx/nginx.conf", 148, 152)
  },
  {
    status: 500,
    when: "rest.edge.answers.internal",
    headers: [noStore],
    json: {
      error: "INTERNAL_ERROR",
      message: "Something went wrong in the edge, and it is not known how much of this request took effect.",
      requestId
    },
    source: restSource("edge", "src/http/router.tl", 362, 375)
  },
  {
    status: 502,
    when: "rest.edge.answers.identityFailed",
    headers: [noStore],
    json: {
      error: "IDENTITY_FAILED",
      message: "identity answered in a way the edge does not understand, so nothing was decided.",
      requestId
    },
    source: restSource("edge", "src/http/sign_in.tl", 55, 66)
  },
  {
    status: 503,
    when: "rest.edge.answers.storeUnavailable",
    headers: [noStore],
    json: {
      error: "SESSION_STORE_UNAVAILABLE",
      message: "The session store could not be reached, so nothing was checked. Try again later.",
      requestId
    },
    source: restSource("edge", "src/http/sign_in.tl", 176, 183)
  },
  {
    status: 503,
    when: "rest.edge.answers.identityUnavailable",
    headers: [noStore],
    json: {
      error: "IDENTITY_UNAVAILABLE",
      message: "identity could not be reached, so nothing was decided. Try again later.",
      requestId
    },
    source: restSource("edge", "src/http/sign_in.tl", 46, 53)
  },
  {
    status: 503,
    when: "rest.edge.answers.apiUnavailable",
    headers: [noStore],
    json: {
      error: "API_UNAVAILABLE",
      message:
        "The API could not be reached, and it is not known whether the request took effect. Read the current state first.",
      requestId
    },
    source: restSource("edge", "src/http/upstream_relay.tl", 41, 48)
  }
];

export const edgeEndpoints: readonly RestEndpoint[] = [
  {
    id: "edge.session",
    service: "edge",
    method: "GET",
    path: "/bff/session",
    summary: "rest.edge.session.summary",
    access: {
      token: "none",
      gatewayVerifies: false,
      who: "rest.edge.session.who"
    },
    request: {
      headers: [sendsSession],
      fields: []
    },
    cases: [
      {
        status: 200,
        when: "rest.edge.session.case.signedIn",
        headers: [noStore],
        json: {
          authenticated: true,
          role: "seller",
          principalId: "0f8b6c1e-5a2d-4c3b-9e7f-1a2b3c4d5e6f",
          expiresAt: "2026-11-02T08:00:00.000Z"
        },
        source: restSource("edge", "src/http/session_endpoint.tl", 37, 46)
      },
      {
        status: 200,
        when: "rest.edge.session.case.anonymous",
        headers: [noStore],
        json: {
          authenticated: false
        },
        source: restSource("edge", "src/http/session_endpoint.tl", 28, 35)
      },
      {
        status: 200,
        when: "rest.edge.session.case.ended",
        headers: [expiredSession, noStore],
        json: {
          authenticated: false
        },
        source: restSource("edge", "src/http/session_endpoint.tl", 28, 35)
      }
    ],
    source: restSource("edge", "src/http/session_endpoint.tl", 14, 47)
  },
  {
    id: "edge.refreshSession",
    service: "edge",
    method: "POST",
    path: "/bff/session/refresh",
    summary: "rest.edge.refreshSession.summary",
    access: {
      token: "none",
      gatewayVerifies: false,
      who: "rest.edge.refreshSession.who"
    },
    request: {
      headers: [sendsSession],
      fields: []
    },
    cases: [
      {
        status: 200,
        when: "rest.edge.refreshSession.case.renewed",
        headers: [noStore],
        json: {
          authenticated: true,
          role: "seller",
          principalId: "0f8b6c1e-5a2d-4c3b-9e7f-1a2b3c4d5e6f",
          expiresAt: "2026-11-02T08:00:00.000Z"
        },
        source: restSource("edge", "src/http/session_endpoint.tl", 141, 143)
      },
      {
        status: 401,
        when: "rest.edge.refreshSession.case.sessionRequired",
        headers: [noStore],
        json: {
          error: "SESSION_REQUIRED",
          message: "Sign in first.",
          requestId
        },
        source: restSource("edge", "src/http/session_endpoint.tl", 81, 86)
      },
      {
        status: 401,
        when: "rest.edge.refreshSession.case.sessionEnded",
        headers: [expiredSession, noStore],
        json: {
          error: "SESSION_ENDED",
          message: "The session has ended. Sign in again.",
          requestId
        },
        source: restSource("edge", "src/http/session_endpoint.tl", 145, 147)
      },
      {
        status: 403,
        when: "rest.edge.refreshSession.case.roleRefused",
        headers: [expiredSession, noStore],
        json: {
          error: "ROLE_REFUSED",
          message: "This account cannot use this application.",
          requestId
        },
        source: restSource("edge", "src/http/session_endpoint.tl", 149, 151)
      },
      {
        status: 429,
        when: "rest.edge.refreshSession.case.throttled",
        headers: ["Retry-After: 60", noStore],
        json: {
          error: "TOO_MANY_REQUESTS",
          message: "Too many requests. Try again after Retry-After.",
          requestId
        },
        source: restSource("edge", "src/http/session_endpoint.tl", 117, 126)
      },
      {
        status: 503,
        when: "rest.edge.refreshSession.case.identityUnavailable",
        headers: [noStore],
        json: {
          error: "IDENTITY_UNAVAILABLE",
          message: "identity could not be reached, so nothing was decided. Try again later.",
          requestId
        },
        source: restSource("edge", "src/http/session_endpoint.tl", 157, 158)
      }
    ],
    source: restSource("edge", "src/http/session_endpoint.tl", 65, 158)
  },
  {
    id: "edge.turnstileChallenge",
    service: "edge",
    method: "GET",
    path: "/bff/turnstile/challenge",
    summary: "rest.edge.turnstileChallenge.summary",
    access: {
      token: "none",
      gatewayVerifies: false,
      who: "rest.edge.turnstileChallenge.who"
    },
    request: {
      fields: []
    },
    cases: [
      {
        status: 200,
        when: "rest.edge.turnstileChallenge.case.served",
        headers: [
          "Content-Type: text/html; charset=utf-8",
          "X-Frame-Options: SAMEORIGIN",
          "Content-Security-Policy: default-src 'none'; script-src 'nonce-<hex>' https://challenges.cloudflare.com; frame-src https://challenges.cloudflare.com; connect-src https://challenges.cloudflare.com; style-src 'nonce-<hex>'; frame-ancestors 'self'",
          noStore
        ],
        raw: "<!DOCTYPE html>\n<html lang=\"en\">...window.parent.postMessage({ source: 'kinetix-turnstile', type, value }, targetOrigin)...</html>",
        source: restSource("edge", "src/http/turnstile_challenge.tl", 147, 156)
      },
      {
        status: 404,
        when: "rest.edge.turnstileChallenge.case.notOffered",
        headers: [noStore],
        json: {
          error: "NOT_FOUND",
          message: "Nothing is served at this path.",
          requestId
        },
        source: restSource("edge", "src/http/router.tl", 344, 346)
      },
      {
        status: 503,
        when: "rest.edge.turnstileChallenge.case.unavailable",
        headers: [noStore],
        json: {
          error: "BOT_CHALLENGE_UNAVAILABLE",
          message: "Bot challenge verification is temporarily unavailable. Try again later.",
          requestId
        },
        source: restSource("edge", "src/http/turnstile_challenge.tl", 122, 126)
      }
    ],
    source: restSource("edge", "src/http/turnstile_challenge.tl", 147, 156)
  },
  {
    id: "edge.login",
    service: "edge",
    method: "POST",
    path: "/bff/login",
    summary: "rest.edge.login.summary",
    access: {
      token: "none",
      gatewayVerifies: false,
      who: "rest.edge.login.who"
    },
    request: {
      fields: [
        {
          name: "email",
          in: "body",
          type: "string",
          required: true,
          rule: "rest.edge.login.field.email"
        },
        {
          name: "password",
          in: "body",
          type: "string",
          required: true,
          rule: "rest.edge.login.field.password"
        }
      ],
      json: {
        email: "seller@example.com",
        password: "correct horse battery staple"
      }
    },
    cases: [
      {
        status: 200,
        when: "rest.edge.login.case.session",
        headers: [sellerWebSession, noStore],
        json: {
          authenticated: true,
          role: "seller",
          principalId: "0f8b6c1e-5a2d-4c3b-9e7f-1a2b3c4d5e6f",
          expiresAt: "2026-11-02T08:00:00.000Z"
        },
        source: restSource("edge", "src/http/sign_in.tl", 123, 143)
      },
      {
        status: 200,
        when: "rest.edge.login.case.challenge",
        headers: [challengePending, noStore],
        json: {
          mfaRequired: true
        },
        source: restSource("edge", "src/http/sign_in.tl", 146, 170)
      },
      {
        status: 200,
        when: "rest.edge.login.case.challengeBackoffice",
        headers: [challengePending, noStore],
        json: {
          mfaRequired: true,
          passkeys: true
        },
        source: restSource("edge", "src/http/sign_in.tl", 146, 170)
      },
      {
        status: 200,
        when: "rest.edge.login.case.enrolment",
        headers: [enrolmentPending, noStore],
        json: {
          mfaEnrolmentRequired: true
        },
        source: restSource("edge", "src/http/sign_in.tl", 168, 173)
      },
      {
        status: 400,
        when: "rest.edge.login.case.invalid",
        headers: [noStore],
        json: {
          error: "INVALID_REQUEST",
          message: "The request body is not what this endpoint takes.",
          requestId
        },
        source: restSource("edge", "src/http/sign_in.tl", 253, 259)
      },
      {
        status: 401,
        when: "rest.edge.login.case.wrongCredentials",
        headers: [noStore],
        json: {
          error: "SIGN_IN_REFUSED",
          message: "The email or the password is not correct.",
          requestId
        },
        source: restSource("edge", "src/http/sign_in.tl", 194, 196)
      },
      {
        status: 403,
        when: "rest.edge.login.case.roleRefused",
        headers: [noStore],
        json: {
          error: "ROLE_REFUSED",
          message: "This account cannot use this application.",
          requestId
        },
        source: restSource("edge", "src/http/sign_in.tl", 110, 121)
      },
      {
        status: 429,
        when: "rest.edge.login.case.delayed",
        headers: ["Retry-After: 4", noStore],
        json: {
          error: "SIGN_IN_DELAYED",
          message:
            "Too many unsuccessful sign-in attempts for this account. Nothing was checked; try again after Retry-After.",
          requestId
        },
        source: restSource("edge", "src/http/sign_in.tl", 68, 75)
      },
      {
        status: 429,
        when: "rest.edge.login.case.throttled",
        headers: ["Retry-After: 42", noStore],
        json: {
          error: "TOO_MANY_REQUESTS",
          message: "Too many requests. Try again after Retry-After.",
          requestId
        },
        source: restSource("edge", "src/http/sign_in.tl", 68, 75)
      }
    ],
    source: restSource("edge", "src/http/sign_in.tl", 253, 268)
  },
  {
    id: "edge.register",
    service: "edge",
    method: "POST",
    path: "/bff/register",
    summary: "rest.edge.register.summary",
    access: {
      token: "none",
      gatewayVerifies: false,
      who: "rest.edge.register.who"
    },
    request: {
      fields: [
        {
          name: "email",
          in: "body",
          type: "string",
          required: true,
          rule: "rest.edge.register.field.email"
        },
        {
          name: "password",
          in: "body",
          type: "string",
          required: true,
          rule: "rest.edge.register.field.password"
        }
      ],
      json: {
        email: "new.seller@example.com",
        password: "correct horse battery staple"
      }
    },
    cases: [
      {
        status: 201,
        when: "rest.edge.register.case.created",
        headers: [sellerWebSession, noStore],
        json: {
          authenticated: true,
          role: "customer",
          principalId: "7d4e2a1b-8c3f-4e5d-9a6b-2c1d0e9f8a7b",
          expiresAt: "2026-11-03T08:00:00.000Z"
        },
        source: restSource("edge", "src/http/sign_up.tl", 48, 53)
      },
      {
        status: 400,
        when: "rest.edge.register.case.invalid",
        headers: [noStore],
        json: {
          error: "INVALID_REQUEST",
          message: "The request body is not what this endpoint takes.",
          requestId
        },
        source: restSource("edge", "src/http/sign_up.tl", 56, 62)
      },
      {
        status: 400,
        when: "rest.edge.register.case.rejected",
        headers: [noStore],
        json: {
          error: "INVALID_REQUEST",
          message: "password must be longer than or equal to 12 characters",
          requestId
        },
        source: restSource("edge", "src/http/sign_up.tl", 24, 33)
      },
      {
        status: 409,
        when: "rest.edge.register.case.emailTaken",
        headers: [noStore],
        json: {
          error: "EMAIL_TAKEN",
          message: "An account with this email address already exists. Sign in instead.",
          requestId
        },
        source: restSource("edge", "src/http/sign_up.tl", 40, 42)
      },
      {
        status: 429,
        when: "rest.edge.register.case.throttled",
        headers: ["Retry-After: 42", noStore],
        json: {
          error: "TOO_MANY_REQUESTS",
          message: "Too many requests. Try again after Retry-After.",
          requestId
        },
        source: restSource("edge", "src/http/sign_in.tl", 68, 75)
      }
    ],
    source: restSource("edge", "src/http/sign_up.tl", 56, 96)
  },
  {
    id: "edge.verifyTwoFactor",
    service: "edge",
    method: "POST",
    path: "/bff/2fa/verify",
    summary: "rest.edge.verifyTwoFactor.summary",
    access: {
      token: "none",
      gatewayVerifies: false,
      who: "rest.edge.verifyTwoFactor.who"
    },
    request: {
      headers: [sendsPending],
      fields: [
        {
          name: "code",
          in: "body",
          type: "string",
          required: true,
          rule: "rest.edge.verifyTwoFactor.field.code"
        }
      ],
      json: {
        code: "123456"
      }
    },
    cases: [
      {
        status: 200,
        when: "rest.edge.verifyTwoFactor.case.sessionBackoffice",
        headers: [backofficeSession, expiredPending, noStore],
        json: {
          authenticated: true,
          role: "admin",
          principalId: "3c9d2e7a-6b1f-4d8e-a5c4-7e2f1b0a9d8c",
          expiresAt: "2026-10-26T08:15:00.000Z"
        },
        source: restSource("edge", "src/http/sign_in.tl", 97, 144)
      },
      {
        status: 200,
        when: "rest.edge.verifyTwoFactor.case.sessionSellerWeb",
        headers: [sellerWebSession, expiredPending, noStore],
        json: {
          authenticated: true,
          role: "seller",
          principalId: "0f8b6c1e-5a2d-4c3b-9e7f-1a2b3c4d5e6f",
          expiresAt: "2026-11-02T08:00:00.000Z"
        },
        source: restSource("edge", "src/http/sign_in.tl", 97, 144)
      },
      {
        status: 400,
        when: "rest.edge.verifyTwoFactor.case.invalid",
        headers: [noStore],
        json: {
          error: "INVALID_REQUEST",
          message: "The request body is not what this endpoint takes.",
          requestId
        },
        source: restSource("edge", "src/http/sign_in.tl", 347, 354)
      },
      {
        status: 401,
        when: "rest.edge.verifyTwoFactor.case.codeRefused",
        headers: [noStore],
        json: {
          error: "CODE_REFUSED",
          message: "The code was not accepted. Try the next one, or sign in again if this keeps happening.",
          requestId
        },
        source: restSource("edge", "src/http/sign_in.tl", 287, 297)
      },
      {
        status: 401,
        when: "rest.edge.verifyTwoFactor.case.signInRequired",
        headers: [expiredPending, noStore],
        json: {
          error: "SIGN_IN_REQUIRED",
          message: "No sign-in is in progress, or it has expired. Sign in again.",
          requestId
        },
        source: restSource("edge", "src/http/sign_in.tl", 270, 278)
      },
      {
        status: 401,
        when: "rest.edge.verifyTwoFactor.case.challengeEnded",
        headers: [expiredPending, noStore],
        json: {
          error: "SIGN_IN_REQUIRED",
          message: "No sign-in is in progress, or it has expired. Sign in again.",
          requestId
        },
        source: restSource("edge", "src/http/sign_in.tl", 287, 293)
      },
      {
        status: 403,
        when: "rest.edge.verifyTwoFactor.case.roleRefused",
        headers: [expiredPending, noStore],
        json: {
          error: "ROLE_REFUSED",
          message: "This account cannot use this application.",
          requestId
        },
        source: restSource("edge", "src/http/sign_in.tl", 110, 121)
      },
      {
        status: 429,
        when: "rest.edge.verifyTwoFactor.case.delayed",
        headers: ["Retry-After: 4", noStore],
        json: {
          error: "SIGN_IN_DELAYED",
          message:
            "Too many unsuccessful sign-in attempts for this account. Nothing was checked; try again after Retry-After.",
          requestId
        },
        source: restSource("edge", "src/http/sign_in.tl", 68, 75)
      },
      {
        status: 429,
        when: "rest.edge.verifyTwoFactor.case.throttled",
        headers: ["Retry-After: 42", noStore],
        json: {
          error: "TOO_MANY_REQUESTS",
          message: "Too many requests. Try again after Retry-After.",
          requestId
        },
        source: restSource("edge", "src/http/sign_in.tl", 68, 75)
      }
    ],
    source: restSource("edge", "src/http/sign_in.tl", 356, 366)
  },
  {
    id: "edge.passkeyOptions",
    service: "edge",
    method: "POST",
    path: "/bff/2fa/passkey/options",
    summary: "rest.edge.passkeyOptions.summary",
    access: {
      token: "none",
      gatewayVerifies: false,
      who: "rest.edge.passkeyOptions.who"
    },
    request: {
      headers: [sendsPending],
      fields: []
    },
    cases: [
      {
        status: 200,
        when: "rest.edge.passkeyOptions.case.options",
        headers: [noStore],
        json: {
          options: passkeyRequestOptions
        },
        source: restSource("edge", "src/http/sign_in.tl", 385, 391)
      },
      {
        status: 401,
        when: "rest.edge.passkeyOptions.case.passkeyRefused",
        headers: [noStore],
        json: {
          error: "PASSKEY_REFUSED",
          message: "The passkey was not accepted. Try again, or use the code from the authenticator app.",
          requestId
        },
        source: restSource("edge", "src/http/sign_in.tl", 379, 383)
      },
      {
        status: 401,
        when: "rest.edge.passkeyOptions.case.signInRequired",
        headers: [expiredPending, noStore],
        json: {
          error: "SIGN_IN_REQUIRED",
          message: "No sign-in is in progress, or it has expired. Sign in again.",
          requestId
        },
        source: restSource("edge", "src/http/sign_in.tl", 270, 278)
      },
      {
        status: 401,
        when: "rest.edge.passkeyOptions.case.challengeEnded",
        headers: [expiredPending, noStore],
        json: {
          error: "SIGN_IN_REQUIRED",
          message: "No sign-in is in progress, or it has expired. Sign in again.",
          requestId
        },
        source: restSource("edge", "src/http/sign_in.tl", 287, 293)
      },
      {
        status: 404,
        when: "rest.edge.passkeyOptions.case.notOffered",
        headers: [noStore],
        json: {
          error: "NOT_FOUND",
          message: "Nothing is served at this path.",
          requestId
        },
        source: restSource("edge", "src/http/router.tl", 398, 402)
      },
      {
        status: 429,
        when: "rest.edge.passkeyOptions.case.throttled",
        headers: ["Retry-After: 42", noStore],
        json: {
          error: "TOO_MANY_REQUESTS",
          message: "Too many requests. Try again after Retry-After.",
          requestId
        },
        source: restSource("edge", "src/http/sign_in.tl", 68, 75)
      }
    ],
    source: restSource("edge", "src/http/sign_in.tl", 394, 398)
  },
  {
    id: "edge.verifyPasskey",
    service: "edge",
    method: "POST",
    path: "/bff/2fa/passkey/verify",
    summary: "rest.edge.verifyPasskey.summary",
    access: {
      token: "none",
      gatewayVerifies: false,
      who: "rest.edge.verifyPasskey.who"
    },
    request: {
      headers: [sendsPending],
      fields: [
        {
          name: "credential",
          in: "body",
          type: "object",
          required: true,
          rule: "rest.edge.verifyPasskey.field.credential"
        }
      ],
      json: {
        credential: passkeyAssertionCredential
      }
    },
    cases: [
      {
        status: 200,
        when: "rest.edge.verifyPasskey.case.session",
        headers: [backofficeSession, expiredPending, noStore],
        json: {
          authenticated: true,
          role: "admin",
          principalId: "3c9d2e7a-6b1f-4d8e-a5c4-7e2f1b0a9d8c",
          expiresAt: "2026-10-26T08:15:00.000Z"
        },
        source: restSource("edge", "src/http/sign_in.tl", 97, 144)
      },
      {
        status: 400,
        when: "rest.edge.verifyPasskey.case.invalid",
        headers: [noStore],
        json: {
          error: "INVALID_REQUEST",
          message: "The request body is not what this endpoint takes.",
          requestId
        },
        source: restSource("edge", "src/http/sign_in.tl", 400, 413)
      },
      {
        status: 401,
        when: "rest.edge.verifyPasskey.case.passkeyRefused",
        headers: [noStore],
        json: {
          error: "PASSKEY_REFUSED",
          message: "The passkey was not accepted. Try again, or use the code from the authenticator app.",
          requestId
        },
        source: restSource("edge", "src/http/sign_in.tl", 287, 297)
      },
      {
        status: 401,
        when: "rest.edge.verifyPasskey.case.signInRequired",
        headers: [expiredPending, noStore],
        json: {
          error: "SIGN_IN_REQUIRED",
          message: "No sign-in is in progress, or it has expired. Sign in again.",
          requestId
        },
        source: restSource("edge", "src/http/sign_in.tl", 270, 278)
      },
      {
        status: 401,
        when: "rest.edge.verifyPasskey.case.challengeEnded",
        headers: [expiredPending, noStore],
        json: {
          error: "SIGN_IN_REQUIRED",
          message: "No sign-in is in progress, or it has expired. Sign in again.",
          requestId
        },
        source: restSource("edge", "src/http/sign_in.tl", 287, 293)
      },
      {
        status: 403,
        when: "rest.edge.verifyPasskey.case.roleRefused",
        headers: [expiredPending, noStore],
        json: {
          error: "ROLE_REFUSED",
          message: "This account cannot use this application.",
          requestId
        },
        source: restSource("edge", "src/http/sign_in.tl", 110, 121)
      },
      {
        status: 404,
        when: "rest.edge.verifyPasskey.case.notOffered",
        headers: [noStore],
        json: {
          error: "NOT_FOUND",
          message: "Nothing is served at this path.",
          requestId
        },
        source: restSource("edge", "src/http/router.tl", 398, 402)
      },
      {
        status: 429,
        when: "rest.edge.verifyPasskey.case.delayed",
        headers: ["Retry-After: 4", noStore],
        json: {
          error: "SIGN_IN_DELAYED",
          message:
            "Too many unsuccessful sign-in attempts for this account. Nothing was checked; try again after Retry-After.",
          requestId
        },
        source: restSource("edge", "src/http/sign_in.tl", 68, 75)
      },
      {
        status: 429,
        when: "rest.edge.verifyPasskey.case.throttled",
        headers: ["Retry-After: 42", noStore],
        json: {
          error: "TOO_MANY_REQUESTS",
          message: "Too many requests. Try again after Retry-After.",
          requestId
        },
        source: restSource("edge", "src/http/sign_in.tl", 68, 75)
      }
    ],
    source: restSource("edge", "src/http/sign_in.tl", 415, 425)
  },
  {
    id: "edge.setupTwoFactor",
    service: "edge",
    method: "POST",
    path: "/bff/2fa/setup",
    summary: "rest.edge.setupTwoFactor.summary",
    access: {
      token: "none",
      gatewayVerifies: false,
      who: "rest.edge.setupTwoFactor.who"
    },
    request: {
      headers: [sendsPending],
      fields: []
    },
    cases: [
      {
        status: 200,
        when: "rest.edge.setupTwoFactor.case.secret",
        headers: [noStore],
        json: {
          twoFactorSecret: "AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA",
          qrCodeUrl:
            "otpauth://totp/Kinetix%3Aadmin%40example.com?secret=AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA&issuer=Kinetix&algorithm=SHA1&digits=6&period=30",
          enabled: false
        },
        source: restSource("edge", "src/http/sign_in.tl", 452, 459)
      },
      {
        status: 401,
        when: "rest.edge.setupTwoFactor.case.signInRequired",
        headers: [expiredPending, noStore],
        json: {
          error: "SIGN_IN_REQUIRED",
          message: "No sign-in is in progress, or it has expired. Sign in again.",
          requestId
        },
        source: restSource("edge", "src/http/sign_in.tl", 270, 278)
      },
      {
        status: 409,
        when: "rest.edge.setupTwoFactor.case.alreadyEnabled",
        headers: [noStore],
        json: {
          error: "TWO_FACTOR_ALREADY_ENABLED",
          message: "Two-factor authentication is already enabled for this account. Sign in again.",
          requestId
        },
        source: restSource("edge", "src/http/sign_in.tl", 438, 441)
      },
      {
        status: 429,
        when: "rest.edge.setupTwoFactor.case.throttled",
        headers: ["Retry-After: 42", noStore],
        json: {
          error: "TOO_MANY_REQUESTS",
          message: "Too many requests. Try again after Retry-After.",
          requestId
        },
        source: restSource("edge", "src/http/sign_in.tl", 68, 75)
      }
    ],
    source: restSource("edge", "src/http/sign_in.tl", 462, 479)
  },
  {
    id: "edge.enableTwoFactor",
    service: "edge",
    method: "POST",
    path: "/bff/2fa/enable",
    summary: "rest.edge.enableTwoFactor.summary",
    access: {
      token: "none",
      gatewayVerifies: false,
      who: "rest.edge.enableTwoFactor.who"
    },
    request: {
      headers: [sendsPending],
      fields: [
        {
          name: "code",
          in: "body",
          type: "string",
          required: true,
          rule: "rest.edge.enableTwoFactor.field.code"
        }
      ],
      json: {
        code: "123456"
      }
    },
    cases: [
      {
        status: 200,
        when: "rest.edge.enableTwoFactor.case.enabled",
        headers: [expiredPending, noStore],
        json: {
          enabled: true
        },
        source: restSource("edge", "src/http/sign_in.tl", 495, 500)
      },
      {
        status: 400,
        when: "rest.edge.enableTwoFactor.case.invalid",
        headers: [noStore],
        json: {
          error: "INVALID_REQUEST",
          message: "The request body is not what this endpoint takes.",
          requestId
        },
        source: restSource("edge", "src/http/sign_in.tl", 347, 354)
      },
      {
        status: 401,
        when: "rest.edge.enableTwoFactor.case.codeRefused",
        headers: [noStore],
        json: {
          error: "CODE_REFUSED",
          message: "The code was not accepted. Try the next one, or sign in again if this keeps happening.",
          requestId
        },
        source: restSource("edge", "src/http/sign_in.tl", 487, 489)
      },
      {
        status: 401,
        when: "rest.edge.enableTwoFactor.case.signInRequired",
        headers: [expiredPending, noStore],
        json: {
          error: "SIGN_IN_REQUIRED",
          message: "No sign-in is in progress, or it has expired. Sign in again.",
          requestId
        },
        source: restSource("edge", "src/http/sign_in.tl", 270, 278)
      },
      {
        status: 429,
        when: "rest.edge.enableTwoFactor.case.delayed",
        headers: ["Retry-After: 4", noStore],
        json: {
          error: "SIGN_IN_DELAYED",
          message:
            "Too many unsuccessful sign-in attempts for this account. Nothing was checked; try again after Retry-After.",
          requestId
        },
        source: restSource("edge", "src/http/sign_in.tl", 68, 75)
      },
      {
        status: 429,
        when: "rest.edge.enableTwoFactor.case.throttled",
        headers: ["Retry-After: 42", noStore],
        json: {
          error: "TOO_MANY_REQUESTS",
          message: "Too many requests. Try again after Retry-After.",
          requestId
        },
        source: restSource("edge", "src/http/sign_in.tl", 68, 75)
      }
    ],
    source: restSource("edge", "src/http/sign_in.tl", 503, 525)
  },
  {
    id: "edge.logout",
    service: "edge",
    method: "POST",
    path: "/bff/logout",
    summary: "rest.edge.logout.summary",
    access: {
      token: "none",
      gatewayVerifies: false,
      who: "rest.edge.logout.who"
    },
    request: {
      headers: [sendsSession],
      fields: []
    },
    cases: [
      {
        status: 204,
        when: "rest.edge.logout.case.signedOut",
        headers: [expiredSession, expiredPending, noStore],
        source: restSource("edge", "src/http/logout.tl", 31, 53)
      },
      {
        status: 503,
        when: "rest.edge.logout.case.identityUnavailable",
        headers: [noStore],
        json: {
          error: "IDENTITY_UNAVAILABLE",
          message: "identity could not be reached, so nothing was decided. Try again later.",
          requestId
        },
        source: restSource("edge", "src/http/logout.tl", 76, 94)
      }
    ],
    source: restSource("edge", "src/http/logout.tl", 107, 125)
  }
];
