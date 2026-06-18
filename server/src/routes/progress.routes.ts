import { Router } from "express";
import { getProgress } from "../controllers/progress.controller.js";
import { requireAuth } from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { progressQuerySchema } from "../validation/common.schema.js";

export const progressRoutes = Router();

progressRoutes.use(asyncHandler(requireAuth));
progressRoutes.get("/", validate({ query: progressQuerySchema }), asyncHandler(getProgress));
