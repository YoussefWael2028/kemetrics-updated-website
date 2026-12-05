---
id: system-overview
title: System overview
sidebar_position: 1
---

# System overview

<div className="diagram-frame">

```mermaid
flowchart LR
  subgraph Clients
    WEB["Web dashboard<br/>React + Vite · Vercel"]
    MOB["Mobile app<br/>Flutter"]
  end

  subgraph Railway["Backend · Railway (always-on)"]
    API["Express REST<br/>/auth /user /building<br/>/consumption /setting /admin"]
    SIO["Socket.IO server"]
    BRIDGE["MQTT client<br/>sub WaterApp/Data/+"]
    CRON["Nightly roll-up<br/>00:00 server time"]
    UP[("/uploads volume<br/>building logos")]
  end

  DB[("MongoDB<br/>Auth · User · Building<br/>RealTimeReading · Consumption · Setting")]
  BROKER{{"MQTT broker<br/>HiveMQ / EMQX / Mosquitto"}}
  METERS["Smart meters<br/>valve + flow sensor"]
  MAIL["Gmail SMTP<br/>alerts + receipts"]
  AI["AI leak model<br/>(Python, optional)"]

  WEB -- HTTPS + access_token --> API
  MOB -- HTTPS + access_token --> API
  WEB <-- WSS --> SIO
  MOB <-- WSS --> SIO

  API --> DB
  API --> UP
  API --> MAIL
  SIO <--> BRIDGE
  BRIDGE <--> BROKER
  BROKER <--> METERS
  BRIDGE --> DB
  CRON --> DB
  AI -.-> DB
```

</div>

## Components

| Component | Responsibility |
| --- | --- |
| **Express REST** | CRUD for accounts, customers, buildings, settings and admins; analytics computed on request from daily `Consumption` records |
| **Socket.IO** | Pushes `userConsumptionUpdate` to rooms keyed by `userId`; accepts meter commands from clients |
| **MQTT bridge** | Subscribes to `WaterApp/Data/+`. On each reading it updates the `User`, saves a `RealTimeReading` and emails alerts at 80 L and 100 L. It republishes client commands to the meter's topic. |
| **Nightly roll-up** | Turns yesterday's `RealTimeReading`s into one `Consumption` record per customer (min, max, avg, flow, resets, status changes), then deletes the raw readings |
| **MongoDB** | System of record |
| **Uploads volume** | Building logos, served at `/uploads/...` |

## Data model

<div className="diagram-frame">

```mermaid
erDiagram
  AUTH ||--o| USER : "same email (login ↔ meter data)"
  BUILDING ||--o{ USER : contains
  USER ||--o{ CHARGE : "charging[]"
  USER ||--o{ TAX : "tax[]"
  USER ||--o{ REALTIME_READING : "today's raw readings"
  USER ||--o{ CONSUMPTION : "one per day"

  AUTH {
    ObjectId _id
    string email
    string role
    string[] permissions
    string token
  }
  USER {
    ObjectId _id
    string userName
    number roomNumber
    number consumption
    number limit
    boolean status
    ObjectId building
  }
  BUILDING {
    ObjectId _id
    string buildingName
    string buildingCode
    string buildingLogo
  }
  REALTIME_READING {
    ObjectId userId
    number consumption
    number flowRate
    boolean state
    date readingTime
  }
  CONSUMPTION {
    ObjectId userId
    date date
    number dailyConsumption
    number avgFlowRate
    number resetCount
  }
```

</div>

## Why the backend runs on Railway, not Vercel

The backend holds a long-lived MQTT connection and Socket.IO sockets, and runs a timer for the nightly roll-up. Serverless functions can do none of these. This docs portal and the web dashboard are static, so they live on Vercel.
