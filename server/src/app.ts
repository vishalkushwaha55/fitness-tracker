import cors from "cors";
import express from "express";
import helmet from "helmet";
import morgan from "morgan";
import { errorHandler } from "./middleware/errorHandler.js";
import { analysisRoutes } from "./routes/analysis.routes.js";
import { authRoutes } from "./routes/auth.routes.js";
import { bodyWeightRoutes } from "./routes/bodyweight.routes.js";
import { dashboardRoutes } from "./routes/dashboard.routes.js";
import { measurementRoutes } from "./routes/measurement.routes.js";
import { nutritionRoutes } from "./routes/nutrition.routes.js";
import { photoRoutes } from "./routes/photo.routes.js";
import { profileRoutes } from "./routes/profile.routes.js";
import { progressRoutes } from "./routes/progress.routes.js";
import { recordRoutes } from "./routes/record.routes.js";
import { templateRoutes } from "./routes/template.routes.js";
import { workoutRoutes } from "./routes/workout.routes.js";
import { config } from "./config.js";

export const app = express();

app.use(helmet());
app.use(
  cors({
    origin: config.corsOrigin,
    credentials: true
  })
);
app.use(express.json({ limit: "15mb" }));
app.use(morgan(config.nodeEnv === "production" ? "combined" : "dev"));

app.get("/health", (_req, res) => {
  res.json({ status: "ok", timestamp: new Date().toISOString() });
});

app.use("/api/auth", authRoutes);
app.use("/api/profile", profileRoutes);
app.use("/api/workouts", workoutRoutes);
app.use("/api/templates", templateRoutes);
app.use("/api/nutrition", nutritionRoutes);
app.use("/api/bodyweight", bodyWeightRoutes);
app.use("/api/measurements", measurementRoutes);
app.use("/api/photos", photoRoutes);
app.use("/api/records", recordRoutes);
app.use("/api/dashboard", dashboardRoutes);
app.use("/api/progress", progressRoutes);
app.use("/api/analysis", analysisRoutes);

app.use(errorHandler);
