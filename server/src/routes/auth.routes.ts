import { Router } from "express";
import { registerAdmin, login, logout, getCurrentUser } from "../controllers/auth.controller.js";

import { validate } from "../middleware/validate.middleware.js";

import {
  adminRegisterSchema,
  loginSchema,
} from "../validators/auth.validator.js";
import { authenticate } from "../middleware/auth.middleware.js";

const router = Router();

// Initial Admin registration
router.post("/register-admin", validate(adminRegisterSchema), registerAdmin);

// User login
router.post("/login", validate(loginSchema), login);

router.get("/me", authenticate, getCurrentUser);

router.post("/logout", authenticate, logout);

export default router;
