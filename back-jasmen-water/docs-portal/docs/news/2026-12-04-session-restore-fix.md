---
id: 2026-12-04-session-restore-fix
title: "2026-12-04 · Session restore: clear stale tokens on 404"
sidebar_label: "Dec 4 · Session restore fix"
---

# Session restore: clear stale tokens on 404

**Date:** 2026-12-04 · **Affects:** web, mobile

`POST /auth/v1/verfiyUser` returns **404** `{ "role": "not authenticated" }` when the stored token no longer belongs to any account. That happens after a logout elsewhere, after an admin role change, or after a database reseed.

Before this fix, the web dashboard retried this call in a loop. Clients must now:

1. Treat 404 from `verfiyUser` as final.
2. Delete the locally stored token.
3. Send the user to the login screen.

```ts
const res = await api.post('/auth/v1/verfiyUser', { token });
if (res.status === 404) {
  storage.removeToken();
  router.replace('/login');
}
```

See [Authentication › Session restore](/docs/guides/authentication#session-restore).
