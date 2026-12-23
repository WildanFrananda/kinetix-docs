---
title: "quantum.v1"
description: "Paket gRPC quantum.v1 di kinetix-contracts 1.16.0: service, message, dan enum-nya."
editUrl: false
sourceHash: "30f54424a943"
---

<div class="grpc-reference">

Dibuat otomatis dari rilis [1.16.0](https://www.npmjs.com/package/kinetix-contracts/v/1.16.0) kinetix-contracts: [`quantum/v1/quantum.proto`](https://github.com/WildanFrananda/kinetix-contracts/blob/cf8c783eabc29032adafbfeabcd58c5286e155c0/proto/quantum/v1/quantum.proto). Server dan pemanggil diambil dari [peta sistem](/id/architecture/system-map/); tanda pisah berarti peta tidak mencatat apa pun.

## Service

### QuantumService

[`quantum/v1/quantum.proto:5`](https://github.com/WildanFrananda/kinetix-contracts/blob/cf8c783eabc29032adafbfeabcd58c5286e155c0/proto/quantum/v1/quantum.proto#L5)

| RPC | Request → response | Dilayani oleh | Dipanggil oleh |
| --- | --- | --- | --- |
| [`SubmitJob`](https://github.com/WildanFrananda/kinetix-contracts/blob/cf8c783eabc29032adafbfeabcd58c5286e155c0/proto/quantum/v1/quantum.proto#L6) | [`SubmitJobRequest`](#submitjobrequest) → [`SubmitJobResponse`](#submitjobresponse) | — | — |
| [`GetJob`](https://github.com/WildanFrananda/kinetix-contracts/blob/cf8c783eabc29032adafbfeabcd58c5286e155c0/proto/quantum/v1/quantum.proto#L7) | [`GetJobRequest`](#getjobrequest) → [`GetJobResponse`](#getjobresponse) | — | — |
| [`ListJobs`](https://github.com/WildanFrananda/kinetix-contracts/blob/cf8c783eabc29032adafbfeabcd58c5286e155c0/proto/quantum/v1/quantum.proto#L8) | [`ListJobsRequest`](#listjobsrequest) → [`ListJobsResponse`](#listjobsresponse) | — | — |
| [`GetBudgetSummary`](https://github.com/WildanFrananda/kinetix-contracts/blob/cf8c783eabc29032adafbfeabcd58c5286e155c0/proto/quantum/v1/quantum.proto#L9) | [`GetBudgetSummaryRequest`](#getbudgetsummaryrequest) → [`GetBudgetSummaryResponse`](#getbudgetsummaryresponse) | — | — |
| [`ListBackendHealth`](https://github.com/WildanFrananda/kinetix-contracts/blob/cf8c783eabc29032adafbfeabcd58c5286e155c0/proto/quantum/v1/quantum.proto#L10) | [`ListBackendHealthRequest`](#listbackendhealthrequest) → [`ListBackendHealthResponse`](#listbackendhealthresponse) | — | — |
| [`ReconcileUnknownJobs`](https://github.com/WildanFrananda/kinetix-contracts/blob/cf8c783eabc29032adafbfeabcd58c5286e155c0/proto/quantum/v1/quantum.proto#L11) | [`ReconcileUnknownJobsRequest`](#reconcileunknownjobsrequest) → [`ReconcileUnknownJobsResponse`](#reconcileunknownjobsresponse) | — | — |

## Message

### SubmitJobRequest

[`quantum/v1/quantum.proto:58`](https://github.com/WildanFrananda/kinetix-contracts/blob/cf8c783eabc29032adafbfeabcd58c5286e155c0/proto/quantum/v1/quantum.proto#L58)

| Field | Nomor | Tipe |
| --- | --- | --- |
| `idempotency_key` | 1 | `string` |
| `workload_type` | 2 | [`WorkloadType`](#workloadtype) |
| `execution_target` | 3 | [`ExecutionTarget`](#executiontarget) |
| `backend_class_id` | 4 | `string` |
| `shots` | 5 | `int32` |
| `max_millicredits_limit` | 6 | `int64` |
| `anonymized_payload_json` | 7 | `string` |
| `requested_by` | 8 | `string` |

### SubmitJobResponse

[`quantum/v1/quantum.proto:69`](https://github.com/WildanFrananda/kinetix-contracts/blob/cf8c783eabc29032adafbfeabcd58c5286e155c0/proto/quantum/v1/quantum.proto#L69)

| Field | Nomor | Tipe |
| --- | --- | --- |
| `job` | 1 | [`QuantumJob`](#quantumjob) |

### GetJobRequest

[`quantum/v1/quantum.proto:73`](https://github.com/WildanFrananda/kinetix-contracts/blob/cf8c783eabc29032adafbfeabcd58c5286e155c0/proto/quantum/v1/quantum.proto#L73)

| Field | Nomor | Tipe |
| --- | --- | --- |
| `job_id` | 1 | `string` |

### GetJobResponse

[`quantum/v1/quantum.proto:77`](https://github.com/WildanFrananda/kinetix-contracts/blob/cf8c783eabc29032adafbfeabcd58c5286e155c0/proto/quantum/v1/quantum.proto#L77)

| Field | Nomor | Tipe |
| --- | --- | --- |
| `job` | 1 | [`QuantumJob`](#quantumjob) |

### ListJobsRequest

[`quantum/v1/quantum.proto:81`](https://github.com/WildanFrananda/kinetix-contracts/blob/cf8c783eabc29032adafbfeabcd58c5286e155c0/proto/quantum/v1/quantum.proto#L81)

| Field | Nomor | Tipe |
| --- | --- | --- |
| `limit` | 1 | `int32` |
| `workload_type` | 2 | [`WorkloadType`](#workloadtype) |
| `status` | 3 | [`JobStatus`](#jobstatus) |

### ListJobsResponse

[`quantum/v1/quantum.proto:87`](https://github.com/WildanFrananda/kinetix-contracts/blob/cf8c783eabc29032adafbfeabcd58c5286e155c0/proto/quantum/v1/quantum.proto#L87)

| Field | Nomor | Tipe |
| --- | --- | --- |
| `jobs` | 1 | `repeated` [`QuantumJob`](#quantumjob) |

### QuantumJob

[`quantum/v1/quantum.proto:91`](https://github.com/WildanFrananda/kinetix-contracts/blob/cf8c783eabc29032adafbfeabcd58c5286e155c0/proto/quantum/v1/quantum.proto#L91)

| Field | Nomor | Tipe |
| --- | --- | --- |
| `job_id` | 1 | `string` |
| `idempotency_key` | 2 | `string` |
| `workload_type` | 3 | [`WorkloadType`](#workloadtype) |
| `execution_target` | 4 | [`ExecutionTarget`](#executiontarget) |
| `backend_class_id` | 5 | `string` |
| `shots` | 6 | `int32` |
| `num_qubits` | 7 | `int32` |
| `status` | 8 | [`JobStatus`](#jobstatus) |
| `outcome` | 9 | [`JobOutcome`](#joboutcome) |
| `max_millicredits_limit` | 10 | `int64` |
| `quoted_millicredits` | 11 | `int64` |
| `spent_millicredits` | 12 | `int64` |
| `openquantum_job_id` | 13 | `string` |
| `qs_sha256` | 14 | `string` |
| `artifact_prefix` | 15 | `string` |
| `metrics_json` | 16 | `string` |
| `error_code` | 17 | `string` |
| `error_message` | 18 | `string` |
| `created_at` | 19 | `string` |
| `updated_at` | 20 | `string` |

### GetBudgetSummaryRequest

[`quantum/v1/quantum.proto:114`](https://github.com/WildanFrananda/kinetix-contracts/blob/cf8c783eabc29032adafbfeabcd58c5286e155c0/proto/quantum/v1/quantum.proto#L114)

Tidak ada field.

### GetBudgetSummaryResponse

[`quantum/v1/quantum.proto:116`](https://github.com/WildanFrananda/kinetix-contracts/blob/cf8c783eabc29032adafbfeabcd58c5286e155c0/proto/quantum/v1/quantum.proto#L116)

| Field | Nomor | Tipe |
| --- | --- | --- |
| `window_id` | 1 | `string` |
| `window_start` | 2 | `string` |
| `window_end` | 3 | `string` |
| `millicredits_allocated` | 4 | `int64` |
| `millicredits_reserved` | 5 | `int64` |
| `millicredits_spent` | 6 | `int64` |
| `millicredits_remaining` | 7 | `int64` |
| `max_millicredits_per_job` | 8 | `int64` |

### ListBackendHealthRequest

[`quantum/v1/quantum.proto:127`](https://github.com/WildanFrananda/kinetix-contracts/blob/cf8c783eabc29032adafbfeabcd58c5286e155c0/proto/quantum/v1/quantum.proto#L127)

Tidak ada field.

### BackendHealthRecord

[`quantum/v1/quantum.proto:129`](https://github.com/WildanFrananda/kinetix-contracts/blob/cf8c783eabc29032adafbfeabcd58c5286e155c0/proto/quantum/v1/quantum.proto#L129)

| Field | Nomor | Tipe |
| --- | --- | --- |
| `backend_class_id` | 1 | `string` |
| `status` | 2 | [`BackendHealthStatus`](#backendhealthstatus) |
| `latest_chsh_s` | 3 | `double` |
| `latest_bell_fidelity` | 4 | `double` |
| `last_probed_at` | 5 | `string` |
| `last_job_id` | 6 | `string` |

### ListBackendHealthResponse

[`quantum/v1/quantum.proto:138`](https://github.com/WildanFrananda/kinetix-contracts/blob/cf8c783eabc29032adafbfeabcd58c5286e155c0/proto/quantum/v1/quantum.proto#L138)

| Field | Nomor | Tipe |
| --- | --- | --- |
| `backends` | 1 | `repeated` [`BackendHealthRecord`](#backendhealthrecord) |

### ReconcileUnknownJobsRequest

[`quantum/v1/quantum.proto:142`](https://github.com/WildanFrananda/kinetix-contracts/blob/cf8c783eabc29032adafbfeabcd58c5286e155c0/proto/quantum/v1/quantum.proto#L142)

| Field | Nomor | Tipe |
| --- | --- | --- |
| `max_jobs` | 1 | `int32` |

### ReconcileUnknownJobsResponse

[`quantum/v1/quantum.proto:146`](https://github.com/WildanFrananda/kinetix-contracts/blob/cf8c783eabc29032adafbfeabcd58c5286e155c0/proto/quantum/v1/quantum.proto#L146)

| Field | Nomor | Tipe |
| --- | --- | --- |
| `reconciled_count` | 1 | `int32` |
| `still_unknown_count` | 2 | `int32` |
| `resolved_job_ids` | 3 | `repeated string` |

## Enum

### ExecutionTarget

[`quantum/v1/quantum.proto:14`](https://github.com/WildanFrananda/kinetix-contracts/blob/cf8c783eabc29032adafbfeabcd58c5286e155c0/proto/quantum/v1/quantum.proto#L14)

| Nama | Nomor |
| --- | --- |
| `EXECUTION_TARGET_UNSPECIFIED` | 0 |
| `EXECUTION_TARGET_LOCAL_SIM` | 1 |
| `EXECUTION_TARGET_REAL_QPU` | 2 |

### WorkloadType

[`quantum/v1/quantum.proto:20`](https://github.com/WildanFrananda/kinetix-contracts/blob/cf8c783eabc29032adafbfeabcd58c5286e155c0/proto/quantum/v1/quantum.proto#L20)

| Nama | Nomor |
| --- | --- |
| `WORKLOAD_TYPE_UNSPECIFIED` | 0 |
| `WORKLOAD_TYPE_CALIBRATION_PROBE` | 1 |
| `WORKLOAD_TYPE_FAIR_TIE_BREAKER` | 2 |
| `WORKLOAD_TYPE_GROVER_PROMO_SEARCH` | 3 |
| `WORKLOAD_TYPE_WAREHOUSE_WAVE_QAOA` | 4 |
| `WORKLOAD_TYPE_MATCHING_DISPATCH_QAOA` | 5 |

### JobStatus

[`quantum/v1/quantum.proto:29`](https://github.com/WildanFrananda/kinetix-contracts/blob/cf8c783eabc29032adafbfeabcd58c5286e155c0/proto/quantum/v1/quantum.proto#L29)

| Nama | Nomor |
| --- | --- |
| `JOB_STATUS_UNSPECIFIED` | 0 |
| `JOB_STATUS_PENDING` | 1 |
| `JOB_STATUS_OPTIMIZING_LOCAL` | 2 |
| `JOB_STATUS_QUOTED` | 3 |
| `JOB_STATUS_SUBMITTED` | 4 |
| `JOB_STATUS_RUNNING_ON_QPU` | 5 |
| `JOB_STATUS_COMPLETED` | 6 |
| `JOB_STATUS_FAILED` | 7 |
| `JOB_STATUS_BUDGET_EXCEEDED` | 8 |
| `JOB_STATUS_SUBMIT_UNKNOWN` | 9 |

### JobOutcome

[`quantum/v1/quantum.proto:42`](https://github.com/WildanFrananda/kinetix-contracts/blob/cf8c783eabc29032adafbfeabcd58c5286e155c0/proto/quantum/v1/quantum.proto#L42)

| Nama | Nomor |
| --- | --- |
| `JOB_OUTCOME_UNSPECIFIED` | 0 |
| `JOB_OUTCOME_COMPLETED` | 1 |
| `JOB_OUTCOME_BUDGET_EXCEEDED` | 2 |
| `JOB_OUTCOME_QPU_UNAVAILABLE` | 3 |
| `JOB_OUTCOME_SUBMIT_UNKNOWN` | 4 |
| `JOB_OUTCOME_FAILED` | 5 |

### BackendHealthStatus

[`quantum/v1/quantum.proto:51`](https://github.com/WildanFrananda/kinetix-contracts/blob/cf8c783eabc29032adafbfeabcd58c5286e155c0/proto/quantum/v1/quantum.proto#L51)

| Nama | Nomor |
| --- | --- |
| `BACKEND_HEALTH_STATUS_UNSPECIFIED` | 0 |
| `BACKEND_HEALTH_STATUS_HEALTHY` | 1 |
| `BACKEND_HEALTH_STATUS_DEGRADED` | 2 |
| `BACKEND_HEALTH_STATUS_UNAVAILABLE` | 3 |

</div>
