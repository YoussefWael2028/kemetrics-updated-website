---
id: sequence-diagrams
title: Sequence diagrams
sidebar_position: 3
---

# Sequence diagrams

## Live reading: meter → dashboard

<div className="diagram-frame">

```mermaid
sequenceDiagram
  autonumber
  participant M as Meter
  participant Q as MQTT broker
  participant B as Backend (MQTT bridge)
  participant DB as MongoDB
  participant IO as Socket.IO
  participant C as Client
  C->>IO: viewUserProfile(userId)
  IO-->>C: userConsumptionUpdate (cached) or { error }
  M->>Q: publish WaterApp/Data/{userId} { state, consumption, limit, flowRate, reset }
  Q->>B: message
  B->>B: cache latest per userId
  B->>IO: emit userConsumptionUpdate → room userId
  IO-->>C: userConsumptionUpdate
  B->>DB: User.$set { consumption, status, limit }
  B->>DB: insert RealTimeReading
  opt consumption ≈ 80 L or 100 L
    B->>B: send alert email to customer
  end
```

</div>

## Nightly roll-up

<div className="diagram-frame">

```mermaid
sequenceDiagram
  autonumber
  participant T as Timer (00:00)
  participant B as Backend
  participant DB as MongoDB
  T->>B: processDailyConsumption()
  loop every User
    B->>DB: find RealTimeReading where readingTime in [yesterday, today)
    alt has readings
      B->>B: daily = max − min, avg/min/max flow, resets, status changes
      B->>DB: upsert Consumption { userId, date: yesterday, … }
      B->>DB: delete yesterday's RealTimeReadings
    else none
      B->>B: skip
    end
  end
```

</div>

## Login and session restore

<div className="diagram-frame">

```mermaid
sequenceDiagram
  autonumber
  participant C as Client
  participant API as REST
  participant DB as MongoDB
  C->>API: POST /auth/v1/Login { email, password }
  API->>DB: find Auth by email (fallback: User)
  API->>API: bcrypt compare; reuse or re-sign JWT
  API->>DB: persist token on Auth
  API-->>C: 200 { user: { token, role, permissions } } + access_token header
  Note over C: later — app restart
  C->>API: POST /auth/v1/verfiyUser { token }
  alt token stored on an account
    API-->>C: 200 { role: authenticated, other }
  else stale token
    API-->>C: 404 { role: not authenticated }
    C->>C: clear token → login screen
  end
```

</div>
