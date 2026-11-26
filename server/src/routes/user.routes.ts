import { Router } from "express";
import { createUser, getAllUsers, getUserById, updateUser, updateUserStatus } from "../controllers/user.controller.js";
import { authenticate, authorizeRoles } from "../middleware/auth.middleware.js";
import { validate } from "../middleware/validate.middleware.js";
import { createUserSchema, updateUserSchema, updateUserStatusSchema } from "../validators/user.validator.js";

const router = Router();

// Only Admin can create employees.
router.post(
  "/",
  authenticate,
  authorizeRoles("ADMIN"),
  validate(createUserSchema),
  createUser
);

router.get(
  "/",
  authenticate,
  authorizeRoles("ADMIN"),
  getAllUsers
);

router.get(
  "/:id",
  authenticate,
  authorizeRoles("ADMIN"),
  getUserById
);

router.patch(
  "/:id",
  authenticate,
  authorizeRoles("ADMIN"),
  validate(updateUserSchema),
  updateUser
);

router.patch(
  "/:id/status",
  authenticate,
  authorizeRoles("ADMIN"),
  validate(updateUserStatusSchema),
  updateUserStatus
);

export default router;