import { Router } from "express";
import {
  createBodyWeight,
  deleteBodyWeight,
  listBodyWeights,
  updateBodyWeight
} from "../controllers/bodyweight.controller.js";
import { requireAuth } from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { idParamsSchema } from "../validation/common.schema.js";
import { bodyWeightCreateSchema, bodyWeightUpdateSchema } from "../validation/bodyweight.schema.js";

export const bodyWeightRoutes = Router();

bodyWeightRoutes.use(asyncHandler(requireAuth));
bodyWeightRoutes.get("/", asyncHandler(listBodyWeights));
bodyWeightRoutes.post("/", validate({ body: bodyWeightCreateSchema }), asyncHandler(createBodyWeight));
bodyWeightRoutes.put(
  "/:id",
  validate({ params: idParamsSchema, body: bodyWeightUpdateSchema }),
  asyncHandler(updateBodyWeight)
);
bodyWeightRoutes.delete("/:id", validate({ params: idParamsSchema }), asyncHandler(deleteBodyWeight));
