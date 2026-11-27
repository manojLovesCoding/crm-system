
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
import { authenticate, authorizeRoles } from "../middleware/auth.middleware.js";
import { validate } from "../middleware/validate.middleware.js";

const router = Router();

// All team routes require Admin authentication.
router.use(authenticate);
router.use(authorizeRoles("ADMIN"));

// Get all Sales Representatives.
router.get("/", getAllTeamMembers);

// Create a Sales Representative.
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
