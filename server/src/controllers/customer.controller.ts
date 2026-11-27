import { Request, Response } from "express";
import { prisma } from "../config/database.js";
import type {
  CreateCustomerInput,
  UpdateCustomerInput,
} from "../validators/customer.validator.js";

// CREATE CUSTOMER
export const createCustomer = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    const user = req.user;

    if (!user) {
      res.status(401).json({
        success: false,
        message: "Authentication required.",
      });
      return;
    }

    const input = req.body as CreateCustomerInput;

    let assignedToId = input.assignedToId || null;

    // Sales representatives are automatically assigned to themselves.
    if (user.role === "SALES_REP") {
      assignedToId = user.userId;
    }

    // Validate assigned user.
    if (assignedToId) {
      const assignedUser = await prisma.user.findUnique({
        where: { id: assignedToId },
        select: {
          id: true,
          role: true,
          isActive: true,
        },
      });

      if (
        !assignedUser ||
        !assignedUser.isActive ||
        assignedUser.role !== "SALES_REP"
      ) {
        res.status(400).json({
          success: false,
          message: "Invalid or inactive sales representative.",
        });
        return;
      }
    }

    const customer = await prisma.customer.create({
      data: {
        firstName: input.firstName,
        lastName: input.lastName,
        email: input.email || null,
        phone: input.phone || null,
        company: input.company || null,
        jobTitle: input.jobTitle || null,
        address: input.address || null,
        city: input.city || null,
        state: input.state || null,
        country: input.country || null,
        status: input.status || "ACTIVE",
        notes: input.notes || null,
        assignedToId,
        createdById: user.userId,
      },
      include: {
        assignedTo: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
        createdBy: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
    });

    res.status(201).json({
      success: true,
      message: "Customer created successfully.",
      data: { customer },
    });
  } catch (error) {
    console.error("Create customer error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to create customer.",
    });
  }
};

// GET ALL CUSTOMERS
export const getAllCustomers = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    const user = req.user;

    if (!user) {
      res.status(401).json({
        success: false,
        message: "Authentication required.",
      });
      return;
    }

    const where = user.role === "ADMIN" ? {} : { assignedToId: user.userId };

    const customers = await prisma.customer.findMany({
      where,
      include: {
        assignedTo: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
        createdBy: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    res.status(200).json({
      success: true,
      message: "Customers retrieved successfully.",
      data: {
        customers,
        total: customers.length,
      },
    });
  } catch (error) {
    console.error("Get customers error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to retrieve customers.",
    });
  }
};

// GET CUSTOMER BY ID
export const getCustomerById = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    const user = req.user;
    const id = req.params.id as string;

    if (!user) {
      res.status(401).json({
        success: false,
        message: "Authentication required.",
      });
      return;
    }

    const where =
      user.role === "ADMIN" ? { id } : { id, assignedToId: user.userId };

    const customer = await prisma.customer.findFirst({
      where,
      include: {
        assignedTo: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
        createdBy: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
        lead: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
          },
        },
      },
    });

    if (!customer) {
      res.status(404).json({
        success: false,
        message: "Customer not found.",
      });
      return;
    }

    res.status(200).json({
      success: true,
      message: "Customer retrieved successfully.",
      data: { customer },
    });
  } catch (error) {
    console.error("Get customer error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to retrieve customer.",
    });
  }
};

// UPDATE CUSTOMER
export const updateCustomer = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    const user = req.user;
    const id = req.params.id as string;
    const input = req.body as UpdateCustomerInput;

    if (!user) {
      res.status(401).json({
        success: false,
        message: "Authentication required.",
      });
      return;
    }

    const where =
      user.role === "ADMIN" ? { id } : { id, assignedToId: user.userId };

    const existingCustomer = await prisma.customer.findFirst({
      where,
    });

    if (!existingCustomer) {
      res.status(404).json({
        success: false,
        message: "Customer not found.",
      });
      return;
    }

    let assignedToId: string | null | undefined = input.assignedToId;

    if (user.role === "SALES_REP") {
      assignedToId = undefined;
    }

    if (assignedToId) {
      const assignedUser = await prisma.user.findUnique({
        where: { id: assignedToId },
        select: {
          id: true,
          role: true,
          isActive: true,
        },
      });

      if (
        !assignedUser ||
        !assignedUser.isActive ||
        assignedUser.role !== "SALES_REP"
      ) {
        res.status(400).json({
          success: false,
          message: "Invalid or inactive sales representative.",
        });
        return;
      }
    }

    const customer = await prisma.customer.update({
      where: { id },
      data: {
        ...(input.firstName !== undefined && {
          firstName: input.firstName,
        }),
        ...(input.lastName !== undefined && {
          lastName: input.lastName,
        }),
        ...(input.email !== undefined && {
          email: input.email || null,
        }),
        ...(input.phone !== undefined && {
          phone: input.phone || null,
        }),
        ...(input.company !== undefined && {
          company: input.company || null,
        }),
        ...(input.jobTitle !== undefined && {
          jobTitle: input.jobTitle || null,
        }),
        ...(input.address !== undefined && {
          address: input.address || null,
        }),
        ...(input.city !== undefined && {
          city: input.city || null,
        }),
        ...(input.state !== undefined && {
          state: input.state || null,
        }),
        ...(input.country !== undefined && {
          country: input.country || null,
        }),
        ...(input.status !== undefined && {
          status: input.status,
        }),
        ...(input.notes !== undefined && {
          notes: input.notes || null,
        }),
        ...(assignedToId !== undefined && {
          assignedToId,
        }),
      },
      include: {
        assignedTo: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
        createdBy: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
    });

    res.status(200).json({
      success: true,
      message: "Customer updated successfully.",
      data: { customer },
    });
  } catch (error) {
    console.error("Update customer error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to update customer.",
    });
  }
};

// DELETE CUSTOMER
export const deleteCustomer = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    const user = req.user;
    const id = req.params.id as string;

    if (!user) {
      res.status(401).json({
        success: false,
        message: "Authentication required.",
      });
      return;
    }

    const where =
      user.role === "ADMIN" ? { id } : { id, assignedToId: user.userId };

    const existingCustomer = await prisma.customer.findFirst({
      where,
    });

    if (!existingCustomer) {
      res.status(404).json({
        success: false,
        message: "Customer not found.",
      });
      return;
    }

    await prisma.customer.delete({
      where: { id },
    });

    res.status(200).json({
      success: true,
      message: "Customer deleted successfully.",
    });
  } catch (error) {
    console.error("Delete customer error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to delete customer.",
    });
  }
};
