import { Router } from "express";
import {
  createMeasurement,
  deleteMeasurement,
  listMeasurements,
  updateMeasurement
} from "../controllers/measurement.controller.js";
import { requireAuth } from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { idParamsSchema } from "../validation/common.schema.js";
import { measurementCreateSchema, measurementUpdateSchema } from "../validation/measurement.schema.js";

export const measurementRoutes = Router();

measurementRoutes.use(asyncHandler(requireAuth));
measurementRoutes.get("/", asyncHandler(listMeasurements));
measurementRoutes.post("/", validate({ body: measurementCreateSchema }), asyncHandler(createMeasurement));
measurementRoutes.put(
  "/:id",
  validate({ params: idParamsSchema, body: measurementUpdateSchema }),
  asyncHandler(updateMeasurement)
);
measurementRoutes.delete("/:id", validate({ params: idParamsSchema }), asyncHandler(deleteMeasurement));
