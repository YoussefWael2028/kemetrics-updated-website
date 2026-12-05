---
id: state-machines
title: State machines
sidebar_position: 2
---

# State machines

## Valve / customer meter {#valve}

<div className="diagram-frame">

```mermaid
stateDiagram-v2
  [*] --> Closed: customer created (status=false, limit=0)
  Closed --> Open: AddChargeToUser + SendInitialLimit
  Open --> Open: reading (consumption < limit)
  Open --> Closed: meter reaches limit (state=false)
  Open --> Closed: admin closes (UpdateUser status=false + SendStatusClose)
  Closed --> Open: admin opens (UpdateUser status=true + SendStatusClose)
  Open --> Reset: UpdateUser limit=0,consumption=0 + SendInitialReset
  Closed --> Reset: UpdateUser limit=0,consumption=0 + SendInitialReset
  Reset --> Closed: meter reports counter cleared
```

</div>

The **meter is authoritative.** The `status` stored in the database records the last command or reading. The next MQTT reading overwrites it.

## Session

<div className="diagram-frame">

```mermaid
stateDiagram-v2
  [*] --> Anonymous
  Anonymous --> Authenticated: Login 200 (token stored)
  Authenticated --> Authenticated: verfiyUser 200 on app start
  Authenticated --> Anonymous: LogOut
  Authenticated --> Stale: role/permissions changed or logged out elsewhere
  Stale --> Anonymous: verfiyUser 404 → clear token
  Authenticated --> Anonymous: any 401 invalid token → clear token
```

</div>

## Socket connection

<div className="diagram-frame">

```mermaid
stateDiagram-v2
  [*] --> Offline
  Offline --> Connected: connect (auth.token)
  Connected --> Connected: viewUserProfile(id) for each watched id
  Connected --> Reconnecting: transport closed / network lost
  Reconnecting --> Connected: reconnect → re-emit viewUserProfile for all ids
  Reconnecting --> Offline: logout / gave up
  Connected --> Offline: logout
```

</div>

## Admin role lifecycle

<div className="diagram-frame">

```mermaid
stateDiagram-v2
  [*] --> client
  client --> admin: AssignAdminRole (admins:manage)
  admin --> superadmin: UpdateAdmin role=superadmin (superadmin only)
  superadmin --> admin: UpdateAdmin role=admin (not the last superadmin)
  admin --> admin: UpdateAdmin permissions=[…] (forces re-login)
```

</div>
