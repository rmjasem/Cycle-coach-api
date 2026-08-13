// models.js
// Complete Mongoose schema/model definitions for the Cycle Coach app.
// Usage: const { User, WorkoutLog, NutritionPlan, ChatMessage } = require("./models");

const mongoose = require("mongoose");
const { Schema } = mongoose;

// ---------------------------------------------------------------- users --
const userSchema = new Schema(
  {
    email: { type: String, unique: true, sparse: true },
    bodyweight: Number,
    snatch: Number,
    cleanJerk: Number,
    backSquat: Number,
    frontSquat: Number,
    deadlift: Number,
    strictPress: Number,
    goal: String,
    activityLevel: {
      type: String,
      enum: ["moderate", "high", "veryHigh"],
      default: "high",
    },
    foodLikes: String,
    foodDislikes: String,
    weekNumber: { type: Number, default: 1 },
  },
  { timestamps: true }
);

// -------------------------------------------------------- workout_logs --
const workoutLogSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    weekNumber: { type: Number, required: true },
    dow: { type: String, required: true },
    dayKey: { type: String, required: true },
    weight: String,
    rpe: Number,
    notes: String,
  },
  { timestamps: { createdAt: "loggedAt", updatedAt: "updatedAt" } }
);

workoutLogSchema.index(
  { userId: 1, weekNumber: 1, dayKey: 1 },
  { unique: true }
);

// ------------------------------------------------------ nutrition_plans --
const nutritionPlanSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    weekNumber: { type: Number, required: true },
    dow: { type: String, required: true },
    dayType: { type: String, enum: ["rest", "normal", "hard"] },
    isCheatDay: { type: Boolean, default: false },
    macros: {
      calories: Number,
      proteinG: Number,
      carbsG: Number,
      fatG: Number,
    },
    planText: String,
  },
  { timestamps: { createdAt: "generatedAt", updatedAt: "updatedAt" } }
);

nutritionPlanSchema.index(
  { userId: 1, weekNumber: 1, dow: 1 },
  { unique: true }
);

// -------------------------------------------------------- chat_messages --
const chatMessageSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    role: { type: String, enum: ["user", "assistant"], required: true },
    content: { type: String, required: true },
  },
  { timestamps: { createdAt: "createdAt", updatedAt: false } }
);

chatMessageSchema.index({ userId: 1, createdAt: 1 });

// ------------------------------------------------------------- exports --
const User = mongoose.model("User", userSchema);
const WorkoutLog = mongoose.model("WorkoutLog", workoutLogSchema);
const NutritionPlan = mongoose.model("NutritionPlan", nutritionPlanSchema);
const ChatMessage = mongoose.model("ChatMessage", chatMessageSchema);

module.exports = { User, WorkoutLog, NutritionPlan, ChatMessage };
