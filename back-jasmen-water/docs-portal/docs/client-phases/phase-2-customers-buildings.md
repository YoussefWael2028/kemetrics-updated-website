---
id: phase-2-customers-buildings
title: "Phase 2 · Customers & buildings"
sidebar_position: 2
---

# Phase 2 · Customers & buildings

**Goal:** admins can manage buildings and customers. Customers can see their own profile, balance and taxes.

## Admin screens

| Screen | Endpoints |
| --- | --- |
| Buildings list | `GET /building/v1/GetAllBuildings` (includes `userCount`) |
| Building detail | `GET /building/v1/GetBuildingUsers/{id}?page=&limit=` |
| Create / edit building | `POST /building/v1/AddBuilding`, `PATCH /building/v1/UpdateBuilding/{id}` (multipart, logo field `buildingLogo`, ≤ 5 MB) |
| Customers list | `GET /user/v1/GetAllUser?page=` (fixed page size of 7) |
| Add customer to building | `POST /building/v1/AddUserToBuilding/{buildingId}` |
| Unassigned customers | `GET /building/v1/GetUnassignedUsers` and `POST /building/v1/AssignUserToBuilding` |
| Taxes / fees | `POST /user/v1/AddTaxToUser/{id}`, `PATCH /user/v1/UpdateTaxToUser/{UserId}/{TaxId}`, `DELETE /user/v1/DeleteTaxafromUser/{UserId}/{TaxId}` |
| Dashboard tiles | `GET /user/v1/LastFiveUsersAdded`, `GET /user/v1/HighFiveUsersCharging` |

## Customer screens

| Screen | Endpoint |
| --- | --- |
| My profile and balance | `GET /user/v1/GetOneUser2/{authId}`. Accepts the Auth `_id` you got at login and returns `totalMoney`. |

## Notes

- **Logos** come back as relative paths such as `uploads/buildings/…png`. Prefix them with the API origin.
- **Deleting a building** fails with 400 while any customer is still assigned. Offer "reassign customers" first.
- Customers are **two records**: `User` (meter data) and `Auth` (login). The API keeps them in sync. Never create one without the other.

## Done when

- [ ] Paging works on every list (see [Pagination](/docs/guides/pagination)).
- [ ] A logo upload over 5 MB shows the server's error message.
- [ ] A customer account sees only its own profile.
