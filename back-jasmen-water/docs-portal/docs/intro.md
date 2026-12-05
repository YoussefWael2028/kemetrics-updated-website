---
id: intro
title: Getting started
sidebar_position: 1
slug: /intro
---

# Getting started

Jasmen Water is a prepaid smart-water platform. Every **customer** is one metered unit inside a **building**. Admins top up a customer's balance, and that sets a consumption **limit** that the physical meter enforces by closing its valve. Meters stream readings over MQTT. The backend stores them, rolls them up nightly into daily records, and pushes them live to dashboards over Socket.IO.

This portal is for teams building clients on that backend: the React web dashboard, the Flutter mobile app, and any integration scripts.

## Base URLs

| Environment | REST + Socket.IO origin |
| --- | --- |
| Production | `https://jasmen-full-production.up.railway.app` |
| Local | `http://localhost:3000` |

REST routes are versioned per resource: `/auth/v1`, `/user/v1`, `/building/v1`, `/consumption/v1`, `/setting/v1` and `/admin/v1`. Building logos are served from `/uploads/...` on the same origin.

## Your first call

```bash
# 1. Log in. The token comes back in the body and in the access_token response header.
curl -s -X POST https://jasmen-full-production.up.railway.app/auth/v1/Login \
  -H 'Content-Type: application/json' \
  -d '{"email":"you@example.com","password":"…"}'

# 2. Call a protected route. The header is "access_token", NOT "Authorization: Bearer".
curl -s https://jasmen-full-production.up.railway.app/building/v1/GetAllBuildings \
  -H "access_token: $TOKEN"
```

Ask a backend admin for an account. Demo credentials are never published in this portal.

## What's where

| You need… | Go to |
| --- | --- |
| Every REST endpoint, with schemas and a request runner | [REST API](/api-reference) |
| Socket.IO events and MQTT payloads | [Realtime](/realtime) |
| A step-by-step plan for building a client | [Client build phases](/docs/client-phases) |
| Auth, roles, error shapes, paging | [Guides](/docs/guides/authentication) |
| How the system fits together | [Architecture](/docs/architecture/system-overview) |
| What changed recently | [News](/docs/news/overview) |

## Ground rules for clients

1. **Route names are part of the contract.** `GetAllUser`, `verfiyUser` and `DeleteTaxafromUser` are spelled exactly as shown. Don't "fix" them in your client.
2. **REST first, then realtime.** Meter commands (limit, valve, reset) are two steps. First persist the change over REST. Then, only if that succeeds, emit the matching Socket.IO event. See [Charging](/docs/guides/flows/charging).
3. **Error bodies vary.** Some routes return `{ error }`, some return `{ message }` or `{ msg }`, and a few return a bare JSON string. Use the [Errors guide](/docs/guides/errors) to normalise them in one place.
4. **The specs are the source of truth.** If this portal and the backend disagree, report it so the backend's `openapi.yaml` or `asyncapi.yaml` gets fixed.
