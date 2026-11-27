
import { Router } from "express";

import {
  createDeal,
  getAllDeals,
  getDealById,
  updateDeal,
  deleteDeal,
} from "../controllers/deal.controller.js";

import { authenticate } from "../middleware/auth.middleware.js";
import { validate } from "../middleware/validate.middleware.js";

import {
  createDealSchema,
  updateDealSchema,
} from "../validators/deal.validator.js";

const router = Router();

// All deal routes require authentication
router.use(authenticate);

// Create Deal
router.post("/", validate(createDealSchema), createDeal);

// Get All Deals
router.get("/", getAllDeals);

// Get Deal By ID
router.get("/:id", getDealById);

// Update Deal
router.patch("/:id", validate(updateDealSchema), updateDeal);

// Delete Deal
router.delete("/:id", deleteDeal);

export default router;
