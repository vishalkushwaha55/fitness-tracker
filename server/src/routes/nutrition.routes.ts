import { Router } from "express";
import {
  createNutrition,
  deleteNutrition,
  listNutrition,
  updateNutrition
} from "../controllers/nutrition.controller.js";
import { requireAuth } from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { idParamsSchema } from "../validation/common.schema.js";
import { nutritionCreateSchema, nutritionUpdateSchema } from "../validation/nutrition.schema.js";

export const nutritionRoutes = Router();

nutritionRoutes.use(asyncHandler(requireAuth));
nutritionRoutes.get("/", asyncHandler(listNutrition));
nutritionRoutes.post("/", validate({ body: nutritionCreateSchema }), asyncHandler(createNutrition));
nutritionRoutes.put(
  "/:id",
  validate({ params: idParamsSchema, body: nutritionUpdateSchema }),
  asyncHandler(updateNutrition)
);
nutritionRoutes.delete("/:id", validate({ params: idParamsSchema }), asyncHandler(deleteNutrition));
