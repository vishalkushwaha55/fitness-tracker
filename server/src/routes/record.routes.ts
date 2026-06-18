import { Router } from "express";
import { createRecord, deleteRecord, listRecords, updateRecord } from "../controllers/record.controller.js";
import { requireAuth } from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { idParamsSchema } from "../validation/common.schema.js";
import { recordCreateSchema, recordUpdateSchema } from "../validation/record.schema.js";

export const recordRoutes = Router();

recordRoutes.use(asyncHandler(requireAuth));
recordRoutes.get("/", asyncHandler(listRecords));
recordRoutes.post("/", validate({ body: recordCreateSchema }), asyncHandler(createRecord));
recordRoutes.put(
  "/:id",
  validate({ params: idParamsSchema, body: recordUpdateSchema }),
  asyncHandler(updateRecord)
);
recordRoutes.delete("/:id", validate({ params: idParamsSchema }), asyncHandler(deleteRecord));
