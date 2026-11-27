
import { Router } from "express";

import {
  createActivity,
  getAllActivities,
  getActivityById,
  updateActivity,
  deleteActivity,
} from "../controllers/activity.controller.js";

import { authenticate } from "../middleware/auth.middleware.js";
import { validate } from "../middleware/validate.middleware.js";

import {
  createActivitySchema,
  updateActivitySchema,
} from "../validators/activity.validator.js";

const router = Router();

router.use(authenticate);

router.post("/", validate(createActivitySchema), createActivity);

router.get("/", getAllActivities);

router.get("/:id", getActivityById);

router.patch("/:id", validate(updateActivitySchema), updateActivity);

router.delete("/:id", deleteActivity);

export default router;
