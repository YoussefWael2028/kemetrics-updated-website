---
id: building-onboarding
title: Onboarding a building
sidebar_position: 3
---

# Onboarding a building

1. **Create the building:** `POST /building/v1/AddBuilding` (multipart). `buildingName` is required. `buildingCode` must be unique if you set one. The logo goes in field `buildingLogo` (an image, 5 MB or less).
2. **Add customers:** `POST /building/v1/AddUserToBuilding/{buildingId}` with `userName`, `email`, `password`, `mobile` and `roomNumber`. This creates both the `User` and its `Auth` login.
3. **Move existing customers in (optional):** `GET /building/v1/GetUnassignedUsers`, then `POST /building/v1/AssignUserToBuilding` with `{ userId, buildingId }`.
4. **Provision each meter:** see [Device provisioning](./device-provisioning.md).
5. **Give customers their login.** They sign in with the email and password from step 2.

<div className="diagram-frame">

```mermaid
flowchart LR
  B[AddBuilding] --> U[AddUserToBuilding ×N]
  U --> P[GetEngineToken per customer]
  P --> D[Flash meter: topic + token]
  D --> L[Meter publishes readings]
  L --> V[Live on dashboard]
```

</div>

To **remove** a building, first unassign or delete all its customers. `DeleteBuilding` refuses while `userCount > 0`.
