
import { Router } from "express";

import {
  getReportOverview,
  getLeadReport,
  getDealReport,
  getActivityReport,
  getPerformanceReport,
} from "../controllers/report.controller.js";

import { authenticate } from "../middleware/auth.middleware.js";

const router = Router();

router.use(authenticate);

router.get("/overview", getReportOverview);
router.get("/leads", getLeadReport);
router.get("/deals", getDealReport);
router.get("/activities", getActivityReport);
router.get("/performance", getPerformanceReport);

export default router;
