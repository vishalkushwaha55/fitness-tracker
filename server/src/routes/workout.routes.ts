import { Router } from "express";
import {
  createWorkout,
  deleteWorkout,
  listWorkouts,
  updateWorkout
} from "../controllers/workout.controller.js";
import { requireAuth } from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { idParamsSchema } from "../validation/common.schema.js";
import { workoutCreateSchema, workoutUpdateSchema } from "../validation/workout.schema.js";

export const workoutRoutes = Router();

workoutRoutes.use(asyncHandler(requireAuth));
workoutRoutes.get("/", asyncHandler(listWorkouts));
workoutRoutes.post("/", validate({ body: workoutCreateSchema }), asyncHandler(createWorkout));
workoutRoutes.put(
  "/:id",
  validate({ params: idParamsSchema, body: workoutUpdateSchema }),
  asyncHandler(updateWorkout)
);
workoutRoutes.delete("/:id", validate({ params: idParamsSchema }), asyncHandler(deleteWorkout));
