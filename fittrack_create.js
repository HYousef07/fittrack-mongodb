db.dropDatabase();

db.createCollection("workouts", { validator: { $jsonSchema: { required: ["userId", "type", "date", "durationMin"], properties: { type: { enum: ["strength", "run", "cycle", "swim"] }, durationMin: { bsonType: "number", minimum: 1 } } } } });
db.createCollection("body_metrics", { timeseries: { timeField: "ts", metaField: "userId" } });

db.users.createIndex({ email: 1 }, { unique: true });
db.workouts.createIndex({ userId: 1, date: -1 });
db.workouts.createIndex({ type: 1, date: -1 });