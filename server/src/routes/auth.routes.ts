import { Router } from "express";
import { login, me, register } from "../controllers/auth.controller.js";
import { requireAuth } from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { loginSchema, registerSchema } from "../validation/auth.schema.js";

export const authRoutes = Router();

authRoutes.post("/register", validate({ body: registerSchema }), asyncHandler(register));
authRoutes.post("/login", validate({ body: loginSchema }), asyncHandler(login));
authRoutes.get("/me", asyncHandler(requireAuth), asyncHandler(me));
