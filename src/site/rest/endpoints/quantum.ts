import type { RestCase } from "../../types/rest_case.type";
import type { RestEndpoint } from "../../types/rest_endpoint.type";
import { restSource } from "../rest_source";

const router = "infrastructure/http/quantum_http_api.py";
const server = "infrastructure/http/ops_server.py";
const jobId = "qjob-019b3f52-7a80-7b11-9c2d-4f6a8e0b1c3d";

const completedJob = {
  jobId,
  idempotencyKey: "backoffice-4e8a9c12-1d3f-4b5a-8e6c-7f9012345678",
  workloadType: "WAREHOUSE_WAVE_QAOA",
  executionTarget: "LOCAL_SIM",
  backendClassId: "local:qdk",
  shots: 256,
  numQubits: 6,
  status: "COMPLETED",
  outcome: "COMPLETED",
  maxMillicreditsLimit: 0,
  quotedMillicredits: 0,
  spentMillicredits: 0,
  openquantumJobId: null,
  qsSha256: "2b4d6f8a0c1e3a5b7d9f1e2c4a6b8d0f2e4c6a8b0d1f3e5a7c9b1d3f5e7a9c1b",
  artifactPrefix: `jobs/${jobId}`,
  metrics: {
    approximation_ratio: 0.7488,
    best_shot_ratio: 1.0
  },
  errorCode: "",
  errorMessage: "",
  requestedBy: "staff-admin",
  createdAt: "2026-12-21T10:00:00+00:00",
  updatedAt: "2026-12-21T10:00:01+00:00",
  availableArtifacts: ["circuit.ll", "circuit.qasm", "result.json"]
};

export const quantumAnswers: readonly RestCase[] = [
  {
    status: 400,
    when: "rest.quantum.answers.invalidLength",
    json: {
      error: "invalid_content_length"
    },
    source: restSource("quantum", server, 164, 177)
  },
  {
    status: 404,
    when: "rest.quantum.answers.notFound",
    json: {
      error: "not_found"
    },
    source: restSource("quantum", server, 147, 156)
  },
  {
    status: 413,
    when: "rest.quantum.answers.tooLarge",
    json: {
      error: "payload_too_large"
    },
    source: restSource("quantum", server, 179, 190)
  },
  {
    status: 500,
    when: "rest.quantum.answers.internal",
    json: {
      error: "internal_error",
      message: "Internal server error"
    },
    source: restSource("quantum", server, 130, 142)
  }
];

export const quantumEndpoints: readonly RestEndpoint[] = [
  {
    id: "quantum.getBudget",
    service: "quantum",
    method: "GET",
    path: "/api/v1/quantum/budget",
    summary: "rest.quantum.getBudget.summary",
    access: {
      token: "required",
      gatewayVerifies: true,
      who: "rest.quantum.getBudget.who"
    },
    request: {
      fields: []
    },
    cases: [
      {
        status: 200,
        when: "rest.quantum.getBudget.case.read",
        headers: ["Cache-Control: no-store"],
        json: {
          windowId: "2026-Q4",
          windowStart: "2026-10-01T00:00:00+00:00",
          windowEnd: "2026-12-30T00:00:00+00:00",
          millicreditsAllocated: 25000,
          millicreditsReserved: 0,
          millicreditsSpent: 17000,
          millicreditsRemaining: 8000,
          maxMillicreditsPerJob: 5000
        },
        source: restSource("quantum", router, 90, 96)
      }
    ],
    source: restSource("quantum", router, 90, 96)
  },
  {
    id: "quantum.listBackendHealth",
    service: "quantum",
    method: "GET",
    path: "/api/v1/quantum/backends/health",
    summary: "rest.quantum.listBackendHealth.summary",
    access: {
      token: "required",
      gatewayVerifies: true,
      who: "rest.quantum.listBackendHealth.who"
    },
    request: {
      fields: []
    },
    cases: [
      {
        status: 200,
        when: "rest.quantum.listBackendHealth.case.listed",
        headers: ["Cache-Control: no-store"],
        json: {
          backends: [
            {
              backendClassId: "iqm:garnet",
              status: "HEALTHY",
              latestChshS: 2.5234,
              latestBellFidelity: 0.9102,
              lastProbedAt: "2026-12-15T10:00:00+00:00",
              lastJobId: "qjob-probe-1"
            }
          ]
        },
        source: restSource("quantum", router, 98, 104)
      }
    ],
    source: restSource("quantum", router, 98, 104)
  },
  {
    id: "quantum.listJobs",
    service: "quantum",
    method: "GET",
    path: "/api/v1/quantum/jobs",
    summary: "rest.quantum.listJobs.summary",
    access: {
      token: "required",
      gatewayVerifies: true,
      who: "rest.quantum.listJobs.who"
    },
    request: {
      fields: [
        {
          name: "limit",
          in: "query",
          type: "integer",
          required: false,
          rule: "rest.quantum.listJobs.field.limit"
        },
        {
          name: "workloadType",
          in: "query",
          type: "string",
          required: false,
          rule: "rest.quantum.listJobs.field.workloadType"
        },
        {
          name: "status",
          in: "query",
          type: "string",
          required: false,
          rule: "rest.quantum.listJobs.field.status"
        }
      ]
    },
    cases: [
      {
        status: 200,
        when: "rest.quantum.listJobs.case.listed",
        headers: ["Cache-Control: no-store"],
        json: {
          jobs: [completedJob]
        },
        source: restSource("quantum", router, 179, 188)
      },
      {
        status: 400,
        when: "rest.quantum.listJobs.case.invalidFilter",
        headers: ["Cache-Control: no-store"],
        json: {
          error: "invalid_argument",
          message: "limit must be an integer"
        },
        source: restSource("quantum", router, 145, 177)
      }
    ],
    source: restSource("quantum", router, 139, 188)
  },
  {
    id: "quantum.getJob",
    service: "quantum",
    method: "GET",
    path: "/api/v1/quantum/jobs/{jobId}",
    summary: "rest.quantum.getJob.summary",
    access: {
      token: "required",
      gatewayVerifies: true,
      who: "rest.quantum.getJob.who"
    },
    request: {
      fields: [
        {
          name: "jobId",
          in: "path",
          type: "string",
          required: true,
          rule: "rest.quantum.getJob.field.jobId"
        }
      ]
    },
    cases: [
      {
        status: 200,
        when: "rest.quantum.getJob.case.found",
        headers: ["Cache-Control: no-store"],
        json: completedJob,
        source: restSource("quantum", router, 201, 205)
      },
      {
        status: 404,
        when: "rest.quantum.getJob.case.notFound",
        headers: ["Cache-Control: no-store"],
        json: {
          error: "not_found",
          message: `Quantum job not found: ${jobId}`
        },
        source: restSource("quantum", router, 194, 200)
      }
    ],
    source: restSource("quantum", router, 190, 205)
  },
  {
    id: "quantum.getArtifact",
    service: "quantum",
    method: "GET",
    path: "/api/v1/quantum/jobs/{jobId}/artifacts/{name}",
    summary: "rest.quantum.getArtifact.summary",
    access: {
      token: "required",
      gatewayVerifies: true,
      who: "rest.quantum.getArtifact.who"
    },
    request: {
      fields: [
        {
          name: "jobId",
          in: "path",
          type: "string",
          required: true,
          rule: "rest.quantum.getArtifact.field.jobId"
        },
        {
          name: "name",
          in: "path",
          type: "string",
          required: true,
          rule: "rest.quantum.getArtifact.field.name"
        }
      ]
    },
    cases: [
      {
        status: 200,
        when: "rest.quantum.getArtifact.case.downloaded",
        headers: [
          "Content-Type: text/plain; charset=utf-8",
          "Content-Disposition: attachment; filename=\"circuit.qasm\"",
          "Cache-Control: no-store"
        ],
        raw: "OPENQASM 2.0;\ninclude \"qelib1.inc\";\nqreg q[2];\ncreg c[2];\nh q[0];\ncx q[0], q[1];\nmeasure q -> c;\n",
        source: restSource("quantum", router, 218, 229)
      },
      {
        status: 404,
        when: "rest.quantum.getArtifact.case.notFound",
        headers: ["Cache-Control: no-store"],
        json: {
          error: "not_found",
          message: "Artifact not found: circuit.qasm"
        },
        source: restSource("quantum", router, 211, 217)
      }
    ],
    source: restSource("quantum", router, 207, 229)
  },
  {
    id: "quantum.previewQuote",
    service: "quantum",
    method: "POST",
    path: "/api/v1/quantum/jobs/quote",
    summary: "rest.quantum.previewQuote.summary",
    access: {
      token: "required",
      gatewayVerifies: true,
      who: "rest.quantum.previewQuote.who"
    },
    request: {
      fields: [
        {
          name: "workloadType",
          in: "body",
          type: "string",
          required: true,
          rule: "rest.quantum.previewQuote.field.workloadType"
        },
        {
          name: "executionTarget",
          in: "body",
          type: "string",
          required: false,
          rule: "rest.quantum.previewQuote.field.executionTarget"
        },
        {
          name: "backendClassId",
          in: "body",
          type: "string",
          required: false,
          rule: "rest.quantum.previewQuote.field.backendClassId"
        },
        {
          name: "shots",
          in: "body",
          type: "integer",
          required: false,
          rule: "rest.quantum.previewQuote.field.shots"
        },
        {
          name: "maxMillicreditsLimit",
          in: "body",
          type: "integer",
          required: false,
          rule: "rest.quantum.previewQuote.field.maxMillicreditsLimit"
        },
        {
          name: "anonymizedPayload",
          in: "body",
          type: "object",
          required: false,
          rule: "rest.quantum.previewQuote.field.anonymizedPayload"
        }
      ],
      json: {
        workloadType: "CALIBRATION_PROBE",
        executionTarget: "REAL_QPU",
        backendClassId: "iqm:garnet",
        shots: 256,
        maxMillicreditsLimit: 1500,
        anonymizedPayload: {}
      }
    },
    cases: [
      {
        status: 200,
        when: "rest.quantum.previewQuote.case.quoted",
        headers: ["Cache-Control: no-store"],
        json: {
          workloadType: "CALIBRATION_PROBE",
          executionTarget: "REAL_QPU",
          backendClassId: "iqm:garnet",
          shots: 256,
          circuitsCount: 6,
          quotedMillicredits: 1000,
          planName: "Public Compute",
          priorityName: "Standard",
          windowRemainingMillicredits: 8000,
          maxMillicreditsPerJob: 5000,
          withinBudget: true,
          reason: "Quote is within active 90-day budget window and per-job cap"
        },
        source: restSource("quantum", router, 321, 325)
      },
      {
        status: 400,
        when: "rest.quantum.previewQuote.case.invalid",
        headers: ["Cache-Control: no-store"],
        json: {
          error: "invalid_argument",
          message: "workloadType must be a valid Quantum workload"
        },
        source: restSource("quantum", router, 234, 312)
      },
      {
        status: 502,
        when: "rest.quantum.previewQuote.case.qpuUnavailable",
        headers: ["Cache-Control: no-store"],
        json: {
          error: "qpu_unavailable",
          message: "Open Quantum scheduler did not return a quote"
        },
        source: restSource("quantum", router, 313, 319)
      }
    ],
    source: restSource("quantum", router, 231, 325)
  },
  {
    id: "quantum.submitJob",
    service: "quantum",
    method: "POST",
    path: "/api/v1/quantum/jobs",
    summary: "rest.quantum.submitJob.summary",
    access: {
      token: "required",
      gatewayVerifies: true,
      who: "rest.quantum.submitJob.who"
    },
    request: {
      fields: [
        {
          name: "idempotencyKey",
          in: "body",
          type: "string",
          required: false,
          rule: "rest.quantum.submitJob.field.idempotencyKey"
        },
        {
          name: "workloadType",
          in: "body",
          type: "string",
          required: true,
          rule: "rest.quantum.submitJob.field.workloadType"
        },
        {
          name: "executionTarget",
          in: "body",
          type: "string",
          required: false,
          rule: "rest.quantum.submitJob.field.executionTarget"
        },
        {
          name: "backendClassId",
          in: "body",
          type: "string",
          required: false,
          rule: "rest.quantum.submitJob.field.backendClassId"
        },
        {
          name: "shots",
          in: "body",
          type: "integer",
          required: false,
          rule: "rest.quantum.submitJob.field.shots"
        },
        {
          name: "maxMillicreditsLimit",
          in: "body",
          type: "integer",
          required: false,
          rule: "rest.quantum.submitJob.field.maxMillicreditsLimit"
        },
        {
          name: "confirmQuote",
          in: "body",
          type: "boolean",
          required: false,
          rule: "rest.quantum.submitJob.field.confirmQuote"
        },
        {
          name: "anonymizedPayload",
          in: "body",
          type: "object",
          required: false,
          rule: "rest.quantum.submitJob.field.anonymizedPayload"
        }
      ],
      json: {
        idempotencyKey: "backoffice-4e8a9c12-1d3f-4b5a-8e6c-7f9012345678",
        workloadType: "WAREHOUSE_WAVE_QAOA",
        executionTarget: "LOCAL_SIM",
        backendClassId: "local:qdk",
        shots: 256,
        maxMillicreditsLimit: 0,
        confirmQuote: false,
        anonymizedPayload: {}
      }
    },
    cases: [
      {
        status: 201,
        when: "rest.quantum.submitJob.case.created",
        headers: ["Cache-Control: no-store"],
        json: completedJob,
        source: restSource("quantum", router, 466, 470)
      },
      {
        status: 400,
        when: "rest.quantum.submitJob.case.quoteConfirmationRequired",
        headers: ["Cache-Control: no-store"],
        json: {
          error: "quote_confirmation_required",
          message: "REAL_QPU execution requires explicit confirmQuote=true after reviewing live Spark quote"
        },
        source: restSource("quantum", router, 379, 387)
      },
      {
        status: 400,
        when: "rest.quantum.submitJob.case.invalid",
        headers: ["Cache-Control: no-store"],
        json: {
          error: "invalid_argument",
          message: "shots must be a positive integer"
        },
        source: restSource("quantum", router, 334, 464)
      }
    ],
    source: restSource("quantum", router, 327, 470)
  },
  {
    id: "quantum.reconcileUnknownJobs",
    service: "quantum",
    method: "POST",
    path: "/api/v1/quantum/jobs/reconcile",
    summary: "rest.quantum.reconcileUnknownJobs.summary",
    access: {
      token: "required",
      gatewayVerifies: true,
      who: "rest.quantum.reconcileUnknownJobs.who"
    },
    request: {
      fields: [
        {
          name: "maxJobs",
          in: "body",
          type: "integer",
          required: false,
          rule: "rest.quantum.reconcileUnknownJobs.field.maxJobs"
        }
      ],
      json: {
        maxJobs: 20
      }
    },
    cases: [
      {
        status: 200,
        when: "rest.quantum.reconcileUnknownJobs.case.reconciled",
        headers: ["Cache-Control: no-store"],
        json: {
          reconciledCount: 1,
          stillUnknownCount: 0,
          resolvedJobIds: [jobId]
        },
        source: restSource("quantum", router, 494, 503)
      },
      {
        status: 400,
        when: "rest.quantum.reconcileUnknownJobs.case.invalid",
        headers: ["Cache-Control: no-store"],
        json: {
          error: "invalid_argument",
          message: "maxJobs must be a positive integer"
        },
        source: restSource("quantum", router, 476, 492)
      }
    ],
    source: restSource("quantum", router, 472, 503)
  },
  {
    id: "quantum.getWarehouseShadow",
    service: "quantum",
    method: "GET",
    path: "/api/v1/quantum/shadow/warehouse",
    summary: "rest.quantum.getWarehouseShadow.summary",
    access: {
      token: "required",
      gatewayVerifies: true,
      who: "rest.quantum.getWarehouseShadow.who"
    },
    request: {
      fields: [
        {
          name: "maxTasks",
          in: "query",
          type: "integer",
          required: false,
          rule: "rest.quantum.getWarehouseShadow.field.maxTasks"
        }
      ]
    },
    cases: [
      {
        status: 200,
        when: "rest.quantum.getWarehouseShadow.case.sufficient",
        headers: ["Cache-Control: no-store"],
        json: {
          source: "live_warehouse_grpc",
          capturedAt: "2026-12-21T10:00:00+00:00",
          totalPendingTasks: 5,
          capturedTasksCount: 2,
          sufficientForQaoa: true,
          reason: "",
          payload: {
            tasks: [
              { task_index: 0, zone_id: 0, urgency_bias: 0.95 },
              { task_index: 1, zone_id: 2, urgency_bias: 0.25 }
            ],
            same_zone_affinity: 1.5,
            balance_penalty: 0.35,
            depth_p: 1,
            workload_key: "warehouse-wave-2q-shadow",
            reuse_frozen_angles: true
          }
        },
        source: restSource("quantum", router, 543, 547)
      },
      {
        status: 200,
        when: "rest.quantum.getWarehouseShadow.case.insufficient",
        headers: ["Cache-Control: no-store"],
        json: {
          source: "live_warehouse_grpc",
          capturedAt: "2026-12-21T10:00:00+00:00",
          totalPendingTasks: 1,
          capturedTasksCount: 1,
          sufficientForQaoa: false,
          reason: "Warehouse currently has 1 pending task(s); at least 2 are required for QAOA wave batching",
          payload: null
        },
        source: restSource("quantum", router, 543, 547)
      },
      {
        status: 400,
        when: "rest.quantum.getWarehouseShadow.case.invalidMaxTasks",
        headers: ["Cache-Control: no-store"],
        json: {
          error: "invalid_argument",
          message: "maxTasks must be between 2 and 16"
        },
        source: restSource("quantum", router, 517, 533)
      },
      {
        status: 502,
        when: "rest.quantum.getWarehouseShadow.case.unavailable",
        headers: ["Cache-Control: no-store"],
        json: {
          error: "shadow_feed_unavailable",
          message: "Warehouse shadow feed gRPC call failed"
        },
        source: restSource("quantum", router, 536, 542)
      },
      {
        status: 503,
        when: "rest.quantum.getWarehouseShadow.case.unconfigured",
        headers: ["Cache-Control: no-store"],
        json: {
          error: "shadow_feed_unconfigured",
          message: "Warehouse shadow feed is not configured"
        },
        source: restSource("quantum", router, 507, 513)
      }
    ],
    source: restSource("quantum", router, 505, 547)
  },
  {
    id: "quantum.getMatchingShadow",
    service: "quantum",
    method: "GET",
    path: "/api/v1/quantum/shadow/matching",
    summary: "rest.quantum.getMatchingShadow.summary",
    access: {
      token: "required",
      gatewayVerifies: true,
      who: "rest.quantum.getMatchingShadow.who"
    },
    request: {
      fields: [
        {
          name: "maxOrders",
          in: "query",
          type: "integer",
          required: false,
          rule: "rest.quantum.getMatchingShadow.field.maxOrders"
        },
        {
          name: "maxCouriers",
          in: "query",
          type: "integer",
          required: false,
          rule: "rest.quantum.getMatchingShadow.field.maxCouriers"
        }
      ]
    },
    cases: [
      {
        status: 200,
        when: "rest.quantum.getMatchingShadow.case.sufficient",
        headers: ["Cache-Control: no-store"],
        json: {
          source: "live_matching_grpc",
          capturedAt: "2026-12-21T10:00:00+00:00",
          totalPendingOrders: 2,
          totalOnlineCouriers: 2,
          capturedOrdersCount: 2,
          capturedCouriersCount: 2,
          sufficientForQaoa: true,
          reason: "",
          payload: {
            orders: [
              { order_index: 0, weight_kg: 4.0, pickup_lat: -6.175, pickup_lon: 106.827 },
              { order_index: 1, weight_kg: 6.0, pickup_lat: -6.209, pickup_lon: 106.846 }
            ],
            couriers: [
              { courier_index: 0, capacity_kg: 15.0, current_lat: -6.176, current_lon: 106.828 },
              { courier_index: 1, capacity_kg: 20.0, current_lat: -6.21, current_lon: 106.845 }
            ],
            lambda_order: 2.0,
            lambda_courier: 2.0,
            lambda_capacity: 3.0,
            depth_p: 1,
            workload_key: "matching-dispatch-2x2-shadow",
            reuse_frozen_angles: true
          }
        },
        source: restSource("quantum", router, 609, 613)
      },
      {
        status: 200,
        when: "rest.quantum.getMatchingShadow.case.insufficient",
        headers: ["Cache-Control: no-store"],
        json: {
          source: "live_matching_grpc",
          capturedAt: "2026-12-21T10:00:00+00:00",
          totalPendingOrders: 1,
          totalOnlineCouriers: 0,
          capturedOrdersCount: 1,
          capturedCouriersCount: 0,
          sufficientForQaoa: false,
          reason: "Matching currently has 1 active order(s) and 0 online courier(s); at least 2 of each are required for QAOA dispatch",
          payload: null
        },
        source: restSource("quantum", router, 609, 613)
      },
      {
        status: 400,
        when: "rest.quantum.getMatchingShadow.case.invalidLimit",
        headers: ["Cache-Control: no-store"],
        json: {
          error: "invalid_argument",
          message: "maxOrders must be between 2 and 4"
        },
        source: restSource("quantum", router, 561, 596)
      },
      {
        status: 502,
        when: "rest.quantum.getMatchingShadow.case.unavailable",
        headers: ["Cache-Control: no-store"],
        json: {
          error: "shadow_feed_unavailable",
          message: "Matching shadow feed gRPC call failed"
        },
        source: restSource("quantum", router, 602, 608)
      },
      {
        status: 503,
        when: "rest.quantum.getMatchingShadow.case.unconfigured",
        headers: ["Cache-Control: no-store"],
        json: {
          error: "shadow_feed_unconfigured",
          message: "Matching shadow feed is not configured"
        },
        source: restSource("quantum", router, 551, 557)
      }
    ],
    source: restSource("quantum", router, 549, 613)
  }
];
