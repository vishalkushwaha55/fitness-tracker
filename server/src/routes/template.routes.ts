import { Router } from "express";
import {
  createTemplate,
  deleteTemplate,
  listTemplates,
  updateTemplate
} from "../controllers/template.controller.js";
import { requireAuth } from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { idParamsSchema } from "../validation/common.schema.js";
import { templateCreateSchema, templateUpdateSchema } from "../validation/template.schema.js";

export const templateRoutes = Router();

templateRoutes.use(asyncHandler(requireAuth));
templateRoutes.get("/", asyncHandler(listTemplates));
templateRoutes.post("/", validate({ body: templateCreateSchema }), asyncHandler(createTemplate));
templateRoutes.put(
  "/:id",
  validate({ params: idParamsSchema, body: templateUpdateSchema }),
  asyncHandler(updateTemplate)
);
templateRoutes.delete("/:id", validate({ params: idParamsSchema }), asyncHandler(deleteTemplate));
