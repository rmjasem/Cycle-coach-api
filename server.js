// server.js
// Backend API for the Cycle Coach app. Single-user by design (no auth) —
// every request operates on one "default" user document, auto-created on
// first use, so the frontend never has to manage a userId.

require("dotenv").config();
const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");
const { User, WorkoutLog, NutritionPlan, ChatMessage } = require("./models");

const app = express();
app.use(cors()); // allow the artifact / any frontend origin to call this API
app.use(express.json());

const PORT = process.env.PORT || 3000;
const MONGODB_URI = process.env.MONGODB_URI;

if (!MONGODB_URI) {
  console.error("Missing MONGODB_URI in environment. Set it in .env or your host's env vars.");
  process.exit(1);
}

mongoose
  .connect(MONGODB_URI, { dbName: "Crossfit_coach" })
  .then(() => console.log("Connected to MongoDB"))
  .catch((err) => {
    console.error("MongoDB connection failed:", err.message);
    process.exit(1);
  });

// ---------------------------------------------------------- default user --
const DEFAULT_USER_FILTER = { email: "default@app" };

async function getOrCreateUser() {
  let user = await User.findOne(DEFAULT_USER_FILTER);
  if (!user) {
    user = await User.create({ ...DEFAULT_USER_FILTER, weekNumber: 1 });
  }
  return user;
}

// -------------------------------------------------------------- profile --
app.get("/api/profile", async (req, res) => {
  try {
    const user = await getOrCreateUser();
    res.json(user);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

app.put("/api/profile", async (req, res) => {
  try {
    const {
      bodyweight, snatch, cleanJerk, backSquat, frontSquat, deadlift,
      strictPress, goal, activityLevel, foodLikes, foodDislikes,
    } = req.body;
    const user = await User.findOneAndUpdate(
      DEFAULT_USER_FILTER,
      {
        $set: {
          bodyweight, snatch, cleanJerk, backSquat, frontSquat, deadlift,
          strictPress, goal, activityLevel, foodLikes, foodDislikes,
        },
      },
      { new: true, upsert: true }
    );
    res.json(user);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

app.put("/api/week", async (req, res) => {
  try {
    const { weekNumber } = req.body;
    const user = await User.findOneAndUpdate(
      DEFAULT_USER_FILTER,
      { $set: { weekNumber } },
      { new: true, upsert: true }
    );
    res.json(user);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// ----------------------------------------------------------------- logs --
app.get("/api/logs", async (req, res) => {
  try {
    const user = await getOrCreateUser();
    const logs = await WorkoutLog.find({ userId: user._id });
    res.json(logs);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

app.put("/api/logs", async (req, res) => {
  try {
    const user = await getOrCreateUser();
    const { weekNumber, dow, dayKey, weight, rpe, notes } = req.body;
    const log = await WorkoutLog.findOneAndUpdate(
      { userId: user._id, weekNumber, dayKey },
      { $set: { dow, weight, rpe, notes } },
      { new: true, upsert: true }
    );
    res.json(log);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// ------------------------------------------------------------ nutrition --
app.get("/api/nutrition", async (req, res) => {
  try {
    const user = await getOrCreateUser();
    const plans = await NutritionPlan.find({ userId: user._id });
    res.json(plans);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

app.put("/api/nutrition", async (req, res) => {
  try {
    const user = await getOrCreateUser();
    const { weekNumber, dow, dayType, isCheatDay, macros, planText } = req.body;
    const plan = await NutritionPlan.findOneAndUpdate(
      { userId: user._id, weekNumber, dow },
      { $set: { dayType, isCheatDay, macros, planText } },
      { new: true, upsert: true }
    );
    res.json(plan);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// ----------------------------------------------------------------- chat --
app.get("/api/chat", async (req, res) => {
  try {
    const user = await getOrCreateUser();
    const messages = await ChatMessage.find({ userId: user._id }).sort({ createdAt: 1 });
    res.json(messages);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

app.post("/api/chat", async (req, res) => {
  try {
    const user = await getOrCreateUser();
    const { role, content } = req.body;
    const message = await ChatMessage.create({ userId: user._id, role, content });
    res.json(message);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// ---------------------------------------------------------------- health --
app.get("/", (req, res) =>
  res.json({ message: "Cycle Coach API is running. Try /api/health or /api/profile." })
);

app.get("/api/health", (req, res) => res.json({ ok: true }));

app.listen(PORT, () => console.log(`API listening on port ${PORT}`));
