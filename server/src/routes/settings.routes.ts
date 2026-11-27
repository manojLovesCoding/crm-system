
import { Router } from "express";
import {
  getProfile,
  updateProfile,
  changePassword,
} from "../controllers/settings.controller.js";
import {
  updateProfileSchema,
  changePasswordSchema,
} from "../validators/settings.validator.js";
import { authenticate } from "../middleware/auth.middleware.js";
import { validate } from "../middleware/validate.middleware.js";

const router = Router();

router.use(authenticate);

router.get("/profile", getProfile);

router.patch(
  "/profile",
  validate(updateProfileSchema),
  updateProfile
);

router.patch(
  "/change-password",
  validate(changePasswordSchema),
  changePassword
);

export default router;
