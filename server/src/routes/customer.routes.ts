import { Router } from "express";

import {
  createCustomer,
  getAllCustomers,
  getCustomerById,
  updateCustomer,
  deleteCustomer,
} from "../controllers/customer.controller.js";

import { authenticate } from "../middleware/auth.middleware.js";
import { validate } from "../middleware/validate.middleware.js";

import {
  createCustomerSchema,
  updateCustomerSchema,
} from "../validators/customer.validator.js";

const router = Router();

// Protect all customer routes
router.use(authenticate);

// Create customer
router.post("/", validate(createCustomerSchema), createCustomer);

// Get all customers
router.get("/", getAllCustomers);

// Get customer by ID
router.get("/:id", getCustomerById);

// Update customer
router.patch("/:id", validate(updateCustomerSchema), updateCustomer);

// Delete customer
router.delete("/:id", deleteCustomer);

export default router;
