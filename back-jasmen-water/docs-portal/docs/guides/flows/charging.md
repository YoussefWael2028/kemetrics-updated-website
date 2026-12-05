---
id: charging
title: Charging a meter (top-up)
sidebar_position: 1
---

# Charging a meter (top-up)

Jasmen Water meters are **prepaid**. When a customer pays, an admin charges their account. Charging records the payment, sets a new consumption `limit` and opens the valve. The meter then enforces that limit by itself.

## Pricing

`meterPrice` comes from `GET /setting/v1/GetSetting`. The dashboard computes:

```text
money    = metersPurchased × meterPrice
newLimit = currentLimit + metersPurchased   // limit is cumulative
```

## Sequence

<div className="diagram-frame">

```mermaid
sequenceDiagram
  autonumber
  actor Admin
  participant C as Client (web / mobile)
  participant API as Backend REST
  participant IO as Socket.IO
  participant Q as MQTT broker
  participant M as Meter

  Admin->>C: Enter meters purchased
  C->>API: GET /setting/v1/GetSetting
  API-->>C: { meterPrice }
  C->>API: POST /user/v1/AddChargeToUser/{id} { money, limit }
  API->>API: push charging[], status=true, limit=newLimit
  API-->>C: 200 updated user
  API--)Admin: (email) "Charge added to your account"
  C->>IO: emit SendInitialLimit { userId, state: true, limit }
  IO->>Q: publish WaterApp/Data/{userId}
  Q->>M: command
  M->>Q: next reading { state: true, limit, consumption, flowRate }
  Q->>API: WaterApp/Data/{userId}
  API->>IO: userConsumptionUpdate → room {userId}
  IO-->>C: live state confirms the new limit
```

</div>

## Rules

- **REST first.** Emit `SendInitialLimit` only after the 200. If the emit fails, the database is still correct, and the meter picks up the limit on the next command.
- `money` must be greater than 0. `limit` must be 0 or more. Otherwise you get 400 `{ message }`.
- To undo a mistaken charge, call `DELETE /user/v1/ClearUserCharges/{id}/charge/{chargeId}`. This removes the payment record only. It does **not** lower the limit on the meter.
