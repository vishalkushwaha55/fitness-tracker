import { Router } from "express";
import { getWeeklyAnalysis } from "../controllers/analysis.controller.js";
import { requireAuth } from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { weekQuerySchema } from "../validation/common.schema.js";

export const analysisRoutes = Router();

analysisRoutes.use(asyncHandler(requireAuth));
analysisRoutes.get("/weekly", validate({ query: weekQuerySchema }), asyncHandler(getWeeklyAnalysis));
