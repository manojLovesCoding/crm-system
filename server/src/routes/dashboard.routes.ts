
import { Router } from "express";
import { getDashboardOverview } from "../controllers/dashboard.controller.js";
import { authenticate } from "../middleware/auth.middleware.js";

const router = Router();

// Get dashboard overview for the logged-in user.
router.get(
  "/overview",
  authenticate,
  getDashboardOverview
);

export default router;
