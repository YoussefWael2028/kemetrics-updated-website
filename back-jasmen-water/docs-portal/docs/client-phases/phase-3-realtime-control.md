---
id: phase-3-realtime-control
title: "Phase 3 · Realtime & meter control"
sidebar_position: 3
---

# Phase 3 · Realtime & meter control

**Goal:** live meter readings appear without refreshing. Admins can top up, open or close the valve, and reset a meter.

## Build it

1. **Connect Socket.IO** once per session. See the [Realtime quickstart](/docs/guides/realtime-quickstart).
2. **Watch** each customer on screen with `viewUserProfile(userId)`. Re-emit for every watched id after a reconnect.
3. **Render** `userConsumptionUpdate`. `{ error: "User not found" }` means "no live reading since the server started". Show the last REST values instead.
4. **Commands** always go REST first, then the socket event:

| Action | REST (must succeed first) | Then emit |
| --- | --- | --- |
| Top up | `POST /user/v1/AddChargeToUser/{id}` `{ money, limit }` | `SendInitialLimit { userId, state: true, limit }` |
| Close valve | `PATCH /user/v1/UpdateUser/{id}` `{ status: false }` | `SendStatusClose { userId, state: false }` |
| Open valve | `PATCH /user/v1/UpdateUser/{id}` `{ status: true }` | `SendStatusClose { userId, state: true }` |
| Reset | `PATCH /user/v1/UpdateUser/{id}` `{ limit: 0, consumption: 0 }` | `SendInitialReset { userId, reset: true }` |

## Connection state UI

Show one of: **Connected**, **Reconnecting…** or **Offline**. When the connection is not up, disable the command buttons. The REST write would still succeed, but the meter would never receive the command.

## Done when

- [ ] A reading published to `WaterApp/Data/{userId}` shows up on screen within about 1 second.
- [ ] Toggling airplane mode shows Reconnecting, then resubscribes automatically.
- [ ] A failed REST call never emits the socket event.
