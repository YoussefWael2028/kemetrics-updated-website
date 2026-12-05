---
id: authentication
title: Authentication
sidebar_position: 1
---

# Authentication

Jasmen Water uses a JWT, sent in a **custom request header**.

```http
access_token: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

:::warning Not a Bearer token
Don't send `Authorization: Bearer …`. The server reads only the `access_token` header.
:::

## Log in

`POST /auth/v1/Login` with `{ email, password }`.

The token comes back in two places:

- the response body, as `user.token`
- the `access_token` response header

```json
{
  "role": "authenticated",
  "user": {
    "_id": "665f…",
    "userName": "Unit 4B",
    "email": "unit4b@example.com",
    "isAdmin": false,
    "role": "client",
    "permissions": [],
    "token": "eyJ…"
  }
}
```

The token's claims are `{ _id, isAdmin, role, permissions }`. Tokens do **not** expire on a timer. They stop working when they are rotated.

## Which ID is which?

| ID | Where you get it | Use it for |
| --- | --- | --- |
| Auth `_id` | Login / `verfiyUser` response | `LogOut/{id}`, `GetOneUser2/{id}` |
| User `_id` | `GetOneUser2`, building and user lists | Everything customer-scoped: charging, analytics, Socket.IO rooms, MQTT topics |

For a customer, `GetOneUser2/{authId}` returns the `User` document. Keep its `_id` for every later call.

## Session restore {#session-restore}

```mermaid
stateDiagram-v2
  [*] --> CheckStorage
  CheckStorage --> Login: no token
  CheckStorage --> Verify: token found
  Verify --> Home: 200 authenticated
  Verify --> ClearToken: 404 not authenticated
  Verify --> Login: 400 / network error (keep token, retry later)
  ClearToken --> Login
  Login --> Home: POST /auth/v1/Login ok
  Home --> Login: logout
```

`POST /auth/v1/verfiyUser` with `{ token }`:

- **200** `{ role: "authenticated", other: { …account, adminRole, permissions } }`
- **404** `{ role: "not authenticated" }`: the token is stale. **Clear it and stop.** Don't loop.

## When does a token stop working?

| Event | Result |
| --- | --- |
| `LogOut/{id}` | Stored token cleared; `verfiyUser` returns 404 |
| Admin role or permissions changed | Stored token cleared; the admin must log in again |
| Server secret (`kEY_ENCRYPT`) rotated | Every protected call returns 401 `"invalid token"` |

## Auth errors

| Status | Body | Meaning |
| --- | --- | --- |
| 400 | `"access denied"` | Header missing |
| 401 | `"invalid token"` | Signature invalid or token malformed |
| 403 | `"you are  not autherized as admin"` | Valid token, but not an admin |
| 403 | `{ error: "Missing permission", required, role }` | Admin lacks a specific permission |

On a 401, clear the token and send the user to login. A 403 means you should hide or disable that feature.
