---
id: errors
title: Errors
sidebar_position: 3
---

# Errors

The API has grown over time, so error bodies come in **four shapes**. Normalise them in one place in your HTTP layer.

| Shape | Example | Typical source |
| --- | --- | --- |
| `{ "error": string }` | `{ "error": "User not found" }` | Buildings, consumption, analytics, admin |
| `{ "message": string }` | `{ "message": "Invalid money value" }` | Charging, taxes, settings, logout |
| `{ "msg": string }` | `{ "msg": "password not valid" }` | Login |
| bare JSON string | `"invalid token"` | Auth guards, sign-up duplicate |

Permission failures add fields: `{ "error": "Missing permission", "required": "settings:write", "role": "admin" }`.

## Normaliser

```ts
export function apiErrorMessage(status: number, body: unknown): string {
  if (typeof body === 'string') return body;
  if (body && typeof body === 'object') {
    const b = body as Record<string, unknown>;
    return String(b.error ?? b.message ?? b.msg ?? `Request failed (${status})`);
  }
  return `Request failed (${status})`;
}
```

```dart
String apiErrorMessage(int status, dynamic body) {
  if (body is String) return body;
  if (body is Map) return (body['error'] ?? body['message'] ?? body['msg'] ?? 'Request failed ($status)').toString();
  return 'Request failed ($status)';
}
```

## Status codes

| Code | Meaning in this API | Client action |
| --- | --- | --- |
| 200 / 201 | Success | — |
| 400 | Validation failed **or** missing `access_token` **or** an unexpected server error in many handlers | Show the message |
| 401 | Invalid token, wrong password, or duplicate sign-up email | Wrong password: show inline. Invalid token: log out. |
| 402 | Token has no subject (rare) | Log out |
| 403 | Not an admin, or a permission is missing | Hide or disable the feature |
| 404 | Not found, unknown email, or stale token at `verfiyUser` | Show an empty state or redirect |
| 500 | Server error | Retry with backoff; report it |

:::info Analytics "no data" is not an error
Analytics routes return **200** with `hasData: false` and a `message` when nothing is in range.
:::
