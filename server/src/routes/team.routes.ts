
import { Router } from "express";
import {
  getAllTeamMembers,
  getTeamMemberById,
  createTeamMember,
  updateTeamMember,
} from "../controllers/team.controller.js";
import {
  createSalesRepSchema,
  updateSalesRepSchema,
} from "../validators/team.validator.js";
import { authenticate } from "../middleware/auth.middleware.js";
import { validate } from "../middleware/validate.middleware.js";

const router = Router();

// All team routes require authentication.
// Admin and Main Sales Rep permissions are checked
// inside the controller.
router.use(authenticate);

// Get team members based on the logged-in user's role.
router.get("/", getAllTeamMembers);

// Create a Main or Sub Sales Representative.
router.post(
  "/",
  validate(createSalesRepSchema),
  createTeamMember
);

// Get a Sales Representative by ID.
router.get("/:id", getTeamMemberById);

// Update a Sales Representative.
router.patch(
  "/:id",
  validate(updateSalesRepSchema),
  updateTeamMember
);

export default router;
