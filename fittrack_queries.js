// Query 1
printjson(db.workouts.aggregate([{ $match: { userId: "U02" } }, { $unwind: "$exercises" }, { $group: { _id: "$exercises.exercise", maxKg: { $max: "$exercises.kg" } } }, { $sort: { maxKg: -1 } }]).toArray());

// Query 2 
printjson(db.workouts.aggregate([{ $match: { userId: "U02" } }, { $unwind: "$exercises" }, { $group: { _id: { $week: "$date" }, totalKg: { $sum: { $multiply: ["$exercises.sets", "$exercises.reps", "$exercises.kg"] } } } }, { $sort: { _id: 1 } }]).toArray());

// Query 3
printjson(db.workouts.find({ exercises: { $elemMatch: { exercise: "bench_press", kg: { $gte: 75 } } } }, { _id: 0, userId: 1, date: 1 }).toArray());

// Query 4
var c1 = db.challenges.findOne({ _id: "C1" });
printjson(db.workouts.aggregate([{ $match: { type: "run", userId: { $in: c1.participants }, date: { $gte: c1.start, $lt: c1.end } } }, { $group: { _id: "$userId", km: { $sum: "$distanceKm" }, runs: { $sum: 1 } } }, { $set: { km: { $round: ["$km", 1] } } }, { $sort: { km: -1 } }]).toArray());

// Query 5
printjson(db.workouts.aggregate([{ $unwind: "$exercises" }, { $lookup: { from: "exercises", localField: "exercises.exercise", foreignField: "_id", as: "ex" } }, { $unwind: "$ex" }, { $unwind: "$ex.muscles" }, { $group: { _id: "$ex.muscles", sets: { $sum: "$exercises.sets" } } }, { $sort: { sets: -1 } }]).toArray());

// Query 6
printjson(db.workouts.aggregate([{ $group: { _id: "$userId", lastWorkout: { $max: "$date" } } }, { $match: { lastWorkout: { $lt: ISODate("2026-11-01") } } }, { $lookup: { from: "users", localField: "_id", foreignField: "_id", as: "user" } }, { $unwind: "$user" }, { $project: { lastWorkout: 1, name: "$user.name", email: "$user.email", membership: "$user.membership" } }]).toArray());

// Query 7
printjson(db.body_metrics.find({ userId: { $in: ["U02", "U06"] } }, { _id: 0, userId: 1, ts: 1, restingHr: 1 }).sort({ userId: 1, ts: 1 }).toArray());

// Query 8
var u01 = db.users.findOne({ _id: "U01" });
printjson(db.workouts.find({ userId: { $in: u01.following } }, { _id: 0, userId: 1, type: 1, date: 1 }).sort({ date: -1 }).limit(5).toArray());

// Query 9 
printjson(db.workouts.distinct("type"));
printjson(db.workouts.aggregate([{ $group: { _id: "$type", count: { $sum: 1 } } }]).toArray());

// index check
printjson(db.workouts.find({ userId: "U02" }).explain().queryPlanner.winningPlan);