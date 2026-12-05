---
id: valve-and-reset
title: Valve control & reset
sidebar_position: 2
---

# Valve control & reset

## Open or close the valve

1. `PATCH /user/v1/UpdateUser/{id}` with `{ "status": false }` to close, or `true` to open.
2. On success, emit `SendStatusClose` with `{ userId, state }`. The event name is historical: it carries both open and close.

## Reset the counter

1. `PATCH /user/v1/UpdateUser/{id}` with `{ "limit": 0, "consumption": 0 }`.
2. On success, emit `SendInitialReset` with `{ userId, reset: true }`.

<div className="diagram-frame">

```mermaid
sequenceDiagram
  autonumber
  participant C as Client
  participant API as REST
  participant IO as Socket.IO
  participant M as Meter (via MQTT)
  C->>API: PATCH /user/v1/UpdateUser/{id} { status:false }
  API-->>C: 200
  C->>IO: SendStatusClose { userId, state:false }
  IO->>M: WaterApp/Data/{userId}
  M-->>IO: reading { state:false, … }
  IO-->>C: userConsumptionUpdate (valve closed)
```

</div>

The meter also closes the valve **on its own** when `consumption` reaches `limit`. Your UI should treat `state` in `userConsumptionUpdate` as the truth, not the last command you sent. See the [valve state machine](/docs/architecture/state-machines#valve).
