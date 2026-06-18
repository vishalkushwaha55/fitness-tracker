import { Router } from "express";
import { getProfile, updateProfile } from "../controllers/profile.controller.js";
import { requireAuth } from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { profileSchema } from "../validation/profile.schema.js";

export const profileRoutes = Router();

profileRoutes.use(asyncHandler(requireAuth));
profileRoutes.get("/", asyncHandler(getProfile));
profileRoutes.put("/", validate({ body: profileSchema }), asyncHandler(updateProfile));
