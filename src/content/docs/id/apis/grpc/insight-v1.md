---
title: "insight.v1"
description: "Paket gRPC insight.v1 di kinetix-contracts 1.16.0: service, message, dan enum-nya."
editUrl: false
sourceHash: "3c910aca3331"
---

<div class="grpc-reference">

Dibuat otomatis dari rilis [1.16.0](https://www.npmjs.com/package/kinetix-contracts/v/1.16.0) kinetix-contracts: [`insight/v1/insight.proto`](https://github.com/WildanFrananda/kinetix-contracts/blob/cf8c783eabc29032adafbfeabcd58c5286e155c0/proto/insight/v1/insight.proto). Server dan pemanggil diambil dari [peta sistem](/id/architecture/system-map/); tanda pisah berarti peta tidak mencatat apa pun.

## Service

### InsightService

[`insight/v1/insight.proto:7`](https://github.com/WildanFrananda/kinetix-contracts/blob/cf8c783eabc29032adafbfeabcd58c5286e155c0/proto/insight/v1/insight.proto#L7)

| RPC | Request → response | Dilayani oleh | Dipanggil oleh |
| --- | --- | --- | --- |
| [`ParseAddress`](https://github.com/WildanFrananda/kinetix-contracts/blob/cf8c783eabc29032adafbfeabcd58c5286e155c0/proto/insight/v1/insight.proto#L8) | [`ParseAddressRequest`](#parseaddressrequest) → [`ParseAddressResponse`](#parseaddressresponse) | — | — |
| [`EstimateShippingWeight`](https://github.com/WildanFrananda/kinetix-contracts/blob/cf8c783eabc29032adafbfeabcd58c5286e155c0/proto/insight/v1/insight.proto#L9) | [`EstimateShippingWeightRequest`](#estimateshippingweightrequest) → [`EstimateShippingWeightResponse`](#estimateshippingweightresponse) | — | — |
| [`SuggestCategory`](https://github.com/WildanFrananda/kinetix-contracts/blob/cf8c783eabc29032adafbfeabcd58c5286e155c0/proto/insight/v1/insight.proto#L10) | [`SuggestCategoryRequest`](#suggestcategoryrequest) → [`SuggestCategoryResponse`](#suggestcategoryresponse) | — | — |
| [`ClassifyReviewEmotion`](https://github.com/WildanFrananda/kinetix-contracts/blob/cf8c783eabc29032adafbfeabcd58c5286e155c0/proto/insight/v1/insight.proto#L11) | [`ClassifyReviewEmotionRequest`](#classifyreviewemotionrequest) → [`ClassifyReviewEmotionResponse`](#classifyreviewemotionresponse) | — | — |
| [`ForecastDemand`](https://github.com/WildanFrananda/kinetix-contracts/blob/cf8c783eabc29032adafbfeabcd58c5286e155c0/proto/insight/v1/insight.proto#L12) | [`ForecastDemandRequest`](#forecastdemandrequest) → [`ForecastDemandResponse`](#forecastdemandresponse) | — | — |

## Message

### ParsedAddress

[`insight/v1/insight.proto:27`](https://github.com/WildanFrananda/kinetix-contracts/blob/cf8c783eabc29032adafbfeabcd58c5286e155c0/proto/insight/v1/insight.proto#L27)

| Field | Nomor | Tipe |
| --- | --- | --- |
| `street` | 1 | `string` |
| `number` | 2 | `string` |
| `rt` | 3 | `string` |
| `rw` | 4 | `string` |
| `village` | 5 | `string` |
| `district` | 6 | `string` |
| `city` | 7 | `string` |
| `province` | 8 | `string` |
| `postal_code` | 9 | `string` |

### ParseAddressRequest

[`insight/v1/insight.proto:39`](https://github.com/WildanFrananda/kinetix-contracts/blob/cf8c783eabc29032adafbfeabcd58c5286e155c0/proto/insight/v1/insight.proto#L39)

| Field | Nomor | Tipe |
| --- | --- | --- |
| `raw_address` | 1 | `string` |

### ParseAddressResponse

[`insight/v1/insight.proto:43`](https://github.com/WildanFrananda/kinetix-contracts/blob/cf8c783eabc29032adafbfeabcd58c5286e155c0/proto/insight/v1/insight.proto#L43)

| Field | Nomor | Tipe |
| --- | --- | --- |
| `outcome` | 1 | [`ScoringOutcome`](#scoringoutcome) |
| `unscored_reason` | 2 | [`UnscoredReason`](#unscoredreason) |
| `model_id` | 3 | `string` |
| `model_version` | 4 | `string` |
| `parsed` | 5 | [`ParsedAddress`](#parsedaddress) |
| `confidence` | 6 | `double` |

### ShippingWeightEstimate

[`insight/v1/insight.proto:52`](https://github.com/WildanFrananda/kinetix-contracts/blob/cf8c783eabc29032adafbfeabcd58c5286e155c0/proto/insight/v1/insight.proto#L52)

| Field | Nomor | Tipe |
| --- | --- | --- |
| `lower_grams` | 1 | `int32` |
| `median_grams` | 2 | `int32` |
| `upper_grams` | 3 | `int32` |

### EstimateShippingWeightRequest

[`insight/v1/insight.proto:58`](https://github.com/WildanFrananda/kinetix-contracts/blob/cf8c783eabc29032adafbfeabcd58c5286e155c0/proto/insight/v1/insight.proto#L58)

| Field | Nomor | Tipe |
| --- | --- | --- |
| `title` | 1 | `string` |
| `description` | 2 | `string` |
| `category_slug` | 3 | `string` |
| `length_mm` | 4 | `int32` |
| `width_mm` | 5 | `int32` |
| `height_mm` | 6 | `int32` |

### EstimateShippingWeightResponse

[`insight/v1/insight.proto:67`](https://github.com/WildanFrananda/kinetix-contracts/blob/cf8c783eabc29032adafbfeabcd58c5286e155c0/proto/insight/v1/insight.proto#L67)

| Field | Nomor | Tipe |
| --- | --- | --- |
| `outcome` | 1 | [`ScoringOutcome`](#scoringoutcome) |
| `unscored_reason` | 2 | [`UnscoredReason`](#unscoredreason) |
| `model_id` | 3 | `string` |
| `model_version` | 4 | `string` |
| `estimate` | 5 | [`ShippingWeightEstimate`](#shippingweightestimate) |
| `confidence` | 6 | `double` |

### CategoryCandidate

[`insight/v1/insight.proto:76`](https://github.com/WildanFrananda/kinetix-contracts/blob/cf8c783eabc29032adafbfeabcd58c5286e155c0/proto/insight/v1/insight.proto#L76)

| Field | Nomor | Tipe |
| --- | --- | --- |
| `category_slug` | 1 | `string` |
| `category_name` | 2 | `string` |
| `probability` | 3 | `double` |

### SuggestCategoryRequest

[`insight/v1/insight.proto:82`](https://github.com/WildanFrananda/kinetix-contracts/blob/cf8c783eabc29032adafbfeabcd58c5286e155c0/proto/insight/v1/insight.proto#L82)

| Field | Nomor | Tipe |
| --- | --- | --- |
| `title` | 1 | `string` |
| `description` | 2 | `string` |
| `length_mm` | 3 | `int32` |
| `width_mm` | 4 | `int32` |
| `height_mm` | 5 | `int32` |
| `top_k` | 6 | `int32` |

### SuggestCategoryResponse

[`insight/v1/insight.proto:91`](https://github.com/WildanFrananda/kinetix-contracts/blob/cf8c783eabc29032adafbfeabcd58c5286e155c0/proto/insight/v1/insight.proto#L91)

| Field | Nomor | Tipe |
| --- | --- | --- |
| `outcome` | 1 | [`ScoringOutcome`](#scoringoutcome) |
| `unscored_reason` | 2 | [`UnscoredReason`](#unscoredreason) |
| `model_id` | 3 | `string` |
| `model_version` | 4 | `string` |
| `suggestions` | 5 | `repeated` [`CategoryCandidate`](#categorycandidate) |

### EmotionScore

[`insight/v1/insight.proto:99`](https://github.com/WildanFrananda/kinetix-contracts/blob/cf8c783eabc29032adafbfeabcd58c5286e155c0/proto/insight/v1/insight.proto#L99)

| Field | Nomor | Tipe |
| --- | --- | --- |
| `emotion` | 1 | `string` |
| `probability` | 2 | `double` |

### ClassifyReviewEmotionRequest

[`insight/v1/insight.proto:104`](https://github.com/WildanFrananda/kinetix-contracts/blob/cf8c783eabc29032adafbfeabcd58c5286e155c0/proto/insight/v1/insight.proto#L104)

| Field | Nomor | Tipe |
| --- | --- | --- |
| `review_text` | 1 | `string` |

### ClassifyReviewEmotionResponse

[`insight/v1/insight.proto:108`](https://github.com/WildanFrananda/kinetix-contracts/blob/cf8c783eabc29032adafbfeabcd58c5286e155c0/proto/insight/v1/insight.proto#L108)

| Field | Nomor | Tipe |
| --- | --- | --- |
| `outcome` | 1 | [`ScoringOutcome`](#scoringoutcome) |
| `unscored_reason` | 2 | [`UnscoredReason`](#unscoredreason) |
| `model_id` | 3 | `string` |
| `model_version` | 4 | `string` |
| `top_emotion` | 5 | `string` |
| `sentiment` | 6 | `string` |
| `confidence` | 7 | `double` |
| `scores` | 8 | `repeated` [`EmotionScore`](#emotionscore) |

### DemandForecastPoint

[`insight/v1/insight.proto:119`](https://github.com/WildanFrananda/kinetix-contracts/blob/cf8c783eabc29032adafbfeabcd58c5286e155c0/proto/insight/v1/insight.proto#L119)

| Field | Nomor | Tipe |
| --- | --- | --- |
| `day_offset` | 1 | `int32` |
| `forecast_date` | 2 | `string` |
| `lower_units` | 3 | `double` |
| `median_units` | 4 | `double` |
| `upper_units` | 5 | `double` |

### ForecastDemandRequest

[`insight/v1/insight.proto:127`](https://github.com/WildanFrananda/kinetix-contracts/blob/cf8c783eabc29032adafbfeabcd58c5286e155c0/proto/insight/v1/insight.proto#L127)

| Field | Nomor | Tipe |
| --- | --- | --- |
| `sku` | 1 | `string` |
| `category_slug` | 2 | `string` |
| `horizon_days` | 3 | `int32` |
| `recent_daily_units` | 4 | `repeated double` |
| `unit_price` | 5 | [`common.v1.Money`](/id/apis/grpc/common-v1/#money) |
| `planned_discount_rate` | 6 | `double` |
| `start_date` | 7 | `string` |
| `is_flash_sale_planned` | 8 | `bool` |

### ForecastDemandResponse

[`insight/v1/insight.proto:138`](https://github.com/WildanFrananda/kinetix-contracts/blob/cf8c783eabc29032adafbfeabcd58c5286e155c0/proto/insight/v1/insight.proto#L138)

| Field | Nomor | Tipe |
| --- | --- | --- |
| `outcome` | 1 | [`ScoringOutcome`](#scoringoutcome) |
| `unscored_reason` | 2 | [`UnscoredReason`](#unscoredreason) |
| `model_id` | 3 | `string` |
| `model_version` | 4 | `string` |
| `forecasts` | 5 | `repeated` [`DemandForecastPoint`](#demandforecastpoint) |
| `confidence` | 6 | `double` |

## Enum

### ScoringOutcome

[`insight/v1/insight.proto:15`](https://github.com/WildanFrananda/kinetix-contracts/blob/cf8c783eabc29032adafbfeabcd58c5286e155c0/proto/insight/v1/insight.proto#L15)

| Nama | Nomor |
| --- | --- |
| `SCORING_OUTCOME_UNSPECIFIED` | 0 |
| `SCORING_OUTCOME_SCORED` | 1 |
| `SCORING_OUTCOME_UNSCORED` | 2 |

### UnscoredReason

[`insight/v1/insight.proto:21`](https://github.com/WildanFrananda/kinetix-contracts/blob/cf8c783eabc29032adafbfeabcd58c5286e155c0/proto/insight/v1/insight.proto#L21)

| Nama | Nomor |
| --- | --- |
| `UNSCORED_REASON_UNSPECIFIED` | 0 |
| `UNSCORED_REASON_MODEL_UNAVAILABLE` | 1 |
| `UNSCORED_REASON_EMPTY_INPUT` | 2 |

</div>
