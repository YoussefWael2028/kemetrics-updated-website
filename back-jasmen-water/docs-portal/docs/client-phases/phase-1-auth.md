---
id: phase-1-auth
title: "Phase 1 · Auth & session"
sidebar_position: 1
---

# Phase 1 · Auth & session

**Goal:** a user can log in, stay logged in across restarts, and land on the right home screen for their role.

## Endpoints

| Call | Purpose |
| --- | --- |
| `POST /auth/v1/Login` | Exchange email and password for a token and account |
| `POST /auth/v1/verfiyUser` | Restore a session from a stored token |
| `POST /auth/v1/LogOut/{id}` | Clear the server-side token (`id` = the Auth account `_id`) |
| `GET /setting/v1/GetSetting` | Public settings (contact links, `meterPrice`); safe to call before login |

## Build it

1. **Login form:** on success, store `user.token` securely (see the table below) and the account `_id`.
2. **HTTP client:** add the `access_token: <token>` header to every request. See [Authentication](/docs/guides/authentication).
3. **App start:** if a token is stored, call `verfiyUser`.
   - **200** → route by role.
   - **404** → delete the token and show login. Never retry.
4. **Route by role:** `role === 'client'` goes to the customer dashboard. `admin` or `superadmin` goes to the admin dashboard. Hide admin features the account lacks permissions for (see [Roles & permissions](/docs/guides/roles-permissions)).
5. **Logout:** call `LogOut/{id}`, then clear local storage, even if the call fails.

| Platform | Token storage |
| --- | --- |
| Web (React) | `localStorage` (current dashboard) or an httpOnly cookie behind a BFF |
| Flutter | `flutter_secure_storage` |

```dart
final dio = Dio(BaseOptions(baseUrl: 'https://jasmen-full-production.up.railway.app'));
dio.interceptors.add(InterceptorsWrapper(onRequest: (o, h) async {
  final token = await secureStorage.read(key: 'access_token');
  if (token != null) o.headers['access_token'] = token;
  h.next(o);
}));
```

## Done when

- [ ] A wrong password shows "password not valid" (401) and an unknown email shows "email not valid" (404).
- [ ] Killing and reopening the app keeps the user logged in.
- [ ] Changing an admin's role on the server forces that admin back to login on their next start.
