---
id: pagination
title: Pagination
sidebar_position: 4
---

# Pagination

List endpoints use **page-number** pagination. `page` starts at 1.

| Endpoint | Page size | Total field |
| --- | --- | --- |
| `GET /user/v1/GetAllUser?page=` | fixed **7** | `totalUsers` |
| `GET /building/v1/GetBuildingUsers/{id}?page=&limit=` | `limit`, default 10 | `totalUsers` |
| `GET /building/v1/GetUnassignedUsers?page=&limit=` | `limit`, default 10 | `totalUnassignedUsers` |
| `GET /consumption/v1/GetAllConsumptions?page=&limit=` | `limit`, default 20 | `totalConsumptions` |
| `GET /consumption/v1/GetConsumptionsByUser/{userId}?page=&limit=` | `limit`, default 20 | `totalConsumptions` |
| `GET /consumption/v1/GetConsumptionsByDate?page=&limit=` | `limit`, default 20 | `totalConsumptions` |

Every paged response includes `currentPage` and `totalPages`. The item array's name depends on the resource: `users` or `consumptions`.

```ts
async function* allPages<T>(fetchPage: (page: number) => Promise<{ items: T[]; totalPages: number }>) {
  let page = 1, total = 1;
  do {
    const { items, totalPages } = await fetchPage(page);
    total = totalPages;
    yield* items;
  } while (++page <= total);
}
```

`GetAllBuildings` and the dashboard tiles (`LastFiveUsersAdded`, `HighFiveUsersCharging`) are **not** paged.
