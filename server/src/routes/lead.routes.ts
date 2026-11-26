
import { Router } from "express";

import {
  createLead,
  getAllLeads,
  getLeadById,
  updateLead,
  deleteLead,
} from "../controllers/lead.controller.js";

import { authenticate } from "../middleware/auth.middleware.js";
import { validate } from "../middleware/validate.middleware.js";

import {
  createLeadSchema,
  updateLeadSchema,
} from "../validators/lead.validator.js";

const router = Router();

// All lead routes require authentication
router.use(authenticate);

// Create a lead
router.post("/", validate(createLeadSchema), createLead);

// Get all leads
router.get("/", getAllLeads);

// Get a single lead
router.get("/:id", getLeadById);

// Update a lead
router.patch("/:id", validate(updateLeadSchema), updateLead);

// Delete a lead
router.delete("/:id", deleteLead);

export default router;
