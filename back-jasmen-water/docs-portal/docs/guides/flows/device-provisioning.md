---
id: device-provisioning
title: Device provisioning
sidebar_position: 4
---

# Device provisioning

Each customer's meter talks to the MQTT broker on its own topic:

```text
WaterApp/Data/{userId}
```

## Get the meter identity

`GET /admin/v1/GetEngineToken/{userId}` needs the `engine:token` permission (superadmins have it by default).

```json
{
  "userId": "665f1c2ab4e5f2a1c0d9e8b7",
  "userName": "Unit 4B",
  "mqttTopic": "WaterApp/Data/665f1c2ab4e5f2a1c0d9e8b7",
  "engineToken": "eyJ…",
  "note": "Configure the meter/engine with this userId / mqttTopic / engineToken"
}
```

The engine token is valid for 365 days by default.

## What the meter publishes

The meter publishes JSON to its topic at its reporting interval:

```json
{ "state": true, "consumption": 18.4, "limit": 30, "flowRate": 2.1, "reset": false }
```

## What the meter receives

The meter must accept the client commands the backend forwards to the **same** topic:

```json
{ "userId": "665f…", "state": true, "limit": 30 }
{ "userId": "665f…", "state": false }
{ "userId": "665f…", "reset": true }
```

:::note Ignore your own echo
Commands and readings share one topic. A meter that subscribes to its own topic receives its own readings back. Readings have no `userId`; commands always do. Use that to tell them apart.
:::

The broker host and credentials are set per deployment. Ask the backend team for them. They are never published here.
