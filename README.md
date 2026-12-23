# FitTrack – MongoDB database for a fitness tracking app

Advanced Databases CA2, TU Dublin (Year 3) – Hady Yousef

FitTrack is the data layer for a fitness tracking app, similar to Strava or Hevy. Members log gym sessions, runs, swims and bike rides, sync smartwatch readings, follow friends and join monthly challenges.

Workouts come in very different shapes. A strength session has exercises with sets, reps and weights, a run has distance and time, and a swim has laps. A document database stores each workout as one document in the shape the app uses, so there are no empty columns and no joins to load a session.

## Design

| Collection | What it holds |
|---|---|
| `users` | Member profile, membership, fitness goal, who they follow |
| `exercises` | Exercise catalogue with muscles worked and equipment |
| `workouts` | One document per session; strength exercises embedded |
| `challenges` | Monthly challenges with dates, goals and participants |
| `body_metrics` | Time series collection of resting heart rate and sleep |

- **Schema validation:** a `$jsonSchema` validator on `workouts` requires `userId`, `type`, `date` and `durationMin`, allows only the four workout types and rejects durations under one minute.
- **Indexes:** unique index on `users.email`, compound indexes on `workouts` `{userId, date}` and `{type, date}`.
- **Time series:** `body_metrics` uses `ts` as the time field and `userId` as the meta field.
- **Scaling plan:** shard `workouts` and `body_metrics` on `userId`, so one member's data stays on one shard and heavy reports can read from a secondary.

## Business queries

`fittrack_queries.js` answers the questions the business cares about, using aggregation pipelines (`$match`, `$group`, `$unwind`, `$lookup`, `$sort`):

- A member's personal bests and weekly training volume
- Who has benched 75 kg or more (`$elemMatch` on embedded exercises)
- The November 50 km run challenge leaderboard
- Training volume by muscle group (`$lookup` to the exercise catalogue)
- Members who have stopped training (churn risk)
- Resting heart rate trends from the time series collection
- An activity feed from the people a member follows
- Workout counts by type, plus an `explain()` check that the `{userId, date}` index is used

## Setup

Runs on a MongoDB Atlas M0 cluster (MongoDB 8.0) with `mongosh` from Google Cloud Shell.

```
mongosh "mongodb+srv://<cluster-host>/" --apiVersion 1 --username <user>
use fittrack
load("fittrack_create.js")   // collections, validator, indexes
load("fittrack_insert.js")   // 243 sample documents
load("fittrack_queries.js")  // business queries
```

The sample data covers 10 members from 1 October to 14 November 2026 (12 exercises, 10 users, 159 workouts, 2 challenges, 60 body metric readings).
