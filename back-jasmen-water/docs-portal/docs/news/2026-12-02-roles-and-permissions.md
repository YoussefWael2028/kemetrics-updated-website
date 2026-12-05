---
id: 2026-12-02-roles-and-permissions
title: "2026-12-02 · Role-based admin permissions"
sidebar_label: "Dec 2 · Roles & permissions"
---

# Role-based admin permissions and engine tokens

**Date:** 2026-12-02 · **Affects:** admin clients

- Accounts now have a `role` (`client`, `admin` or `superadmin`) and a `permissions` array. The legacy `isAdmin` flag is still returned, so older clients keep working.
- New `/admin/v1` routes cover the permission catalog, admin CRUD and role assignment.
- `GET /admin/v1/GetEngineToken/{userId}` returns the MQTT topic and a signed token for provisioning a customer's meter. It requires the `engine:token` permission.
- Permission checks read **live** claims from the database. Changing an admin's role or permissions clears their stored token, so they must log in again.

Read [Roles & permissions](/docs/guides/roles-permissions) to see which UI to show for which permission.
