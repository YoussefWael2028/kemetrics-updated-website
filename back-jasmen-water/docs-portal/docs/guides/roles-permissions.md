---
id: roles-permissions
title: Roles & permissions
sidebar_position: 2
---

# Roles & permissions

Every account has a `role` and a `permissions` array. Both are in the login and `verfiyUser` responses. The full catalog is at `GET /admin/v1/permissions`.

| Role | Who | Permissions |
| --- | --- | --- |
| `client` | A water customer | none (`[]`) |
| `admin` | Building staff | Custom list; when empty, the limited default below |
| `superadmin` | Platform owner | All of them, always |

## Permission catalog

| Permission | Limited admin default | Unlocks |
| --- | :-: | --- |
| `users:read` / `users:write` / `users:delete` | ✅ | Customer management |
| `buildings:read` / `buildings:write` / `buildings:delete` | ✅ | Building management |
| `consumption:read` / `consumption:write` | ✅ | Consumption records |
| `billing:write` | ✅ | Charging and taxes |
| `settings:read` | ✅ | Viewing settings |
| `dashboard:read` | ✅ | Admin dashboard |
| `settings:write` | — | `AddSetting`, `UpdateSetting` |
| `engine:token` | — | `GetEngineToken` (meter provisioning) |
| `admins:manage` | — | `/admin/v1` admin CRUD and role assignment |

## How the server enforces it

```mermaid
flowchart TD
  R[Request] --> H{access_token header?}
  H -- no --> E400[400 access denied]
  H -- yes --> V{JWT valid?}
  V -- no --> E401[401 invalid token]
  V -- yes --> L[Load live role + permissions from DB]
  L --> G{Route guard}
  G -- verfiyUser --> OK[Handler]
  G -- verfiyAdmin --> A{admin or superadmin?}
  A -- no --> E403a[403 not admin]
  A -- yes --> OK
  G -- verfiyPermission(p) --> P{superadmin or has p?}
  P -- no --> E403b["403 { error: Missing permission, required: p }"]
  P -- yes --> OK
```

Most `/user`, `/building` and `/consumption` admin routes check **admin role** only. `/setting` writes and `/admin` routes check **specific permissions**. The REST reference marks these routes with `x-required-role` and `x-required-permission`.

## Client guidance

- Drive UI visibility from `permissions`, not `isAdmin`. `isAdmin` exists only for backward compatibility.
- Only a superadmin can create or assign another superadmin. The last superadmin cannot be demoted.
- After an admin's permissions change, their next `verfiyUser` returns 404. Send them to login.
