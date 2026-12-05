---
id: realtime-quickstart
title: Realtime quickstart
sidebar_position: 5
---

# Realtime quickstart

Live meter data reaches clients over **Socket.IO v4**, on the same origin as the REST API. The full event list is on the [Realtime reference](/realtime).

## 1. Connect

```ts
import { io } from 'socket.io-client';

const socket = io('https://jasmen-full-production.up.railway.app', {
  transports: ['websocket'],
  withCredentials: true,
  auth: { token },          // JWT from login
  reconnection: true,
  reconnectionDelay: 1000,
  reconnectionDelayMax: 10000,
});

socket.on('hello', (msg) => console.log(msg)); // "Socket connected successfully"
```

```dart
// socket_io_client: ^3.0.0
final socket = IO.io(apiOrigin, IO.OptionBuilder()
    .setTransports(['websocket'])
    .setAuth({'token': token})
    .enableReconnection()
    .build());
```

## 2. Watch a customer

```ts
const watched = new Set<string>();

function watch(userId: string) {
  watched.add(userId);
  socket.emit('viewUserProfile', userId);   // payload is the bare id string
}

// Rooms are lost on reconnect, so re-join them.
socket.on('connect', () => watched.forEach((id) => socket.emit('viewUserProfile', id)));
```

## 3. Receive updates

```ts
socket.on('userConsumptionUpdate', (u) => {
  if ('error' in u) return;            // no live reading since the server started
  store.update(u.userId, {
    consumption: u.consumption,        // liters since last reset
    limit: u.consumptionLimit,
    flowRate: u.flowRate,
    valveOpen: u.state,
  });
});
```

:::tip Merge, don't replace
Right after a command, the backend can push an update that carries only the command's fields (for example `state` and `limit`) and leaves the others `undefined`. When you apply an update, skip fields that are `undefined`.
:::

## 4. Send commands (after REST succeeds)

```ts
await api.post(`/user/v1/AddChargeToUser/${userId}`, { money, limit });
socket.emit('SendInitialLimit', { userId, state: true, limit });
```

| Event | Payload |
| --- | --- |
| `SendInitialLimit` | `{ userId, state: true, limit }` |
| `SendStatusClose` | `{ userId, state }` (`false` closes the valve, `true` opens it) |
| `SendInitialReset` | `{ userId, reset: true }` |

The server forwards each command, unchanged, to MQTT topic `WaterApp/Data/{userId}`. Commands are **fire-and-forget**: there is no acknowledgement. To confirm a command worked, watch the next `userConsumptionUpdate` (for example, `state` flipping to `false`).

:::caution Commands are silently dropped when MQTT is down
If the backend's MQTT connection is down, commands are logged and dropped. For anything critical, check the next reading before telling the user it worked.
:::
