---
id: phase-4-analytics
title: "Phase 4 · Analytics & insights"
sidebar_position: 4
---

# Phase 4 · Analytics & insights

**Goal:** charts, forecasts, leak alerts and pump health for each customer.

## Endpoints

All of these take `{userId}` (the `User` id) and share the look-back parameters `period`, `count`, `startDate` and `endDate`. `startDate` and `endDate` must be sent together, and they override `period`.

| Widget | Endpoint | Typical query |
| --- | --- | --- |
| Usage chart | `GetConsumptionByPeriod/{userId}` | `?period=day&startDate=2026-11-01&endDate=2026-11-30` |
| Period comparison | `GetConsumptionAnalysis/{userId}` | `?comparePeriod=week&compareCount=4` |
| Forecast | `GetConsumptionForecast/{userId}` | `?forecastPeriods=7` |
| Leak alarm | `GetLeakDetectionAnalysis/{userId}` | `?period=week` |
| Pump health | `GetPumpHealthMonitoring/{userId}` | `?period=month` |
| Risk badge | `GetConsumptionRiskAssessment/{userId}` | `?period=month` |
| Benchmark | `GetConsumptionBenchmark/{userId}` | `?compareWith=all` |

All paths are under `/consumption/v1/`.

## Empty states

Analytics endpoints return **200** with `hasData: false` and a human-readable `message` when there is nothing in range. Render that message. Don't treat it as an error.

```ts
const r = await api.get(`/consumption/v1/GetLeakDetectionAnalysis/${userId}`, { params: { period: 'week' } });
if (!r.data.hasData) return <Empty text={r.data.message} />;
```

## Freshness

Daily records are produced by a **midnight roll-up** (server time) from the previous day's live readings. Today's usage is not in analytics until tomorrow. Use the live `consumption` value for "today".

## Done when

- [ ] Every widget handles `hasData: false`.
- [ ] Recommendations strings render as-is. Some include emoji.
