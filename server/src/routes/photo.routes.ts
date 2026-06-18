import { Router } from "express";
import { createPhoto, deletePhoto, listPhotos, updatePhoto } from "../controllers/photo.controller.js";
import { requireAuth } from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { idParamsSchema } from "../validation/common.schema.js";
import { photoCreateSchema, photoUpdateSchema } from "../validation/photo.schema.js";

export const photoRoutes = Router();

photoRoutes.use(asyncHandler(requireAuth));
photoRoutes.get("/", asyncHandler(listPhotos));
photoRoutes.post("/", validate({ body: photoCreateSchema }), asyncHandler(createPhoto));
photoRoutes.put(
  "/:id",
  validate({ params: idParamsSchema, body: photoUpdateSchema }),
  asyncHandler(updatePhoto)
);
photoRoutes.delete("/:id", validate({ params: idParamsSchema }), asyncHandler(deletePhoto));
