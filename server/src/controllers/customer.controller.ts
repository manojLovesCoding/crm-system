
import { Request, Response } from "express";
import { prisma } from "../config/database.js";
import type {
  CreateCustomerInput,
  UpdateCustomerInput,
} from "../validators/customer.validator.js";

// Get the customers accessible to the authenticated user.
const getCustomerAccess = async (req: Request) => {
  if (!req.user) {
    return null;
  }

  if (req.user.role === "ADMIN") {
    return {
      isAdmin: true,
      isMainSalesRep: false,
      userIds: [] as string[],
    };
  }

  const currentUser = await prisma.user.findUnique({
    where: {
      id: req.user.userId,
    },
    select: {
      id: true,
      managerId: true,
    },
  });

  if (!currentUser) {
    return null;
  }

  // Sub Sales Representatives can access only their own customers.
  if (currentUser.managerId !== null) {
    return {
      isAdmin: false,
      isMainSalesRep: false,
      userIds: [currentUser.id],
    };
  }

  // Main Sales Representatives can access their own
  // customers and their direct Sub Sales Representatives' customers.
  const subordinates = await prisma.user.findMany({
    where: {
      managerId: currentUser.id,
      role: "SALES_REP",
    },
    select: {
      id: true,
    },
  });

  return {
    isAdmin: false,
    isMainSalesRep: true,
    userIds: [
      currentUser.id,
      ...subordinates.map((member) => member.id),
    ],
  };
};

// Validate whether a user can receive a customer assignment.
const isValidCustomerAssignee = async (
  assignedToId: string,
  allowedUserIds: string[] | null
): Promise<boolean> => {
  const user = await prisma.user.findFirst({
    where: {
      role: "SALES_REP",
      isActive: true,
      id:
        allowedUserIds === null
          ? assignedToId
          : {
              equals: assignedToId,
              in: allowedUserIds,
            },
    },
    select: {
      id: true,
    },
  });

  return Boolean(user);
};

// CREATE CUSTOMER
export const createCustomer = async (
  req: Request,
  res: Response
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

    const access = await getCustomerAccess(req);

    if (!access) {
      res.status(401).json({
        success: false,
        message: "User account not found.",
      });
      return;
    }

    const input = req.body as CreateCustomerInput;

    let assignedToId: string | null = null;

    if (access.isAdmin) {
      assignedToId = input.assignedToId || null;
    } else if (access.isMainSalesRep) {
      assignedToId = input.assignedToId || user.userId;
    } else {
      assignedToId = user.userId;
    }

    if (assignedToId) {
      const validAssignee = await isValidCustomerAssignee(
        assignedToId,
        access.isAdmin ? null : access.userIds
      );

      if (!validAssignee) {
        res.status(400).json({
          success: false,
          message: "You cannot assign this customer to the selected user.",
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
  res: Response
): Promise<void> => {
  try {
    const access = await getCustomerAccess(req);

    if (!access) {
      res.status(401).json({
        success: false,
        message: "Authentication required.",
      });
      return;
    }

    const where = access.isAdmin
      ? {}
      : {
          assignedToId: {
            in: access.userIds,
          },
        };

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
  res: Response
): Promise<void> => {
  try {
    const access = await getCustomerAccess(req);
    const id = String(req.params.id);

    if (!access) {
      res.status(401).json({
        success: false,
        message: "Authentication required.",
      });
      return;
    }

    const where = access.isAdmin
      ? { id }
      : {
          id,
          assignedToId: {
            in: access.userIds,
          },
        };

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
  res: Response
): Promise<void> => {
  try {
    const user = req.user;
    const id = String(req.params.id);

    if (!user) {
      res.status(401).json({
        success: false,
        message: "Authentication required.",
      });
      return;
    }

    const access = await getCustomerAccess(req);

    if (!access) {
      res.status(401).json({
        success: false,
        message: "User account not found.",
      });
      return;
    }

    const input = req.body as UpdateCustomerInput;

    const where = access.isAdmin
      ? { id }
      : {
          id,
          assignedToId: {
            in: access.userIds,
          },
        };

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

    const {
      assignedToId,
      ...customerData
    } = input;

    const updateData = {
      ...customerData,
    } as typeof customerData & {
      assignedToId?: string | null;
    };

    // Admin can assign customers to any active Sales Representative.
    if (access.isAdmin && assignedToId !== undefined) {
      if (assignedToId) {
        const validAssignee = await isValidCustomerAssignee(
          assignedToId,
          null
        );

        if (!validAssignee) {
          res.status(400).json({
            success: false,
            message: "Assigned user does not exist or is inactive.",
          });
          return;
        }
      }

      updateData.assignedToId = assignedToId || null;
    }

    // Main Sales Representatives can assign customers
    // to themselves or their own active Sub Sales Representatives.
    if (access.isMainSalesRep && assignedToId !== undefined) {
      if (!assignedToId) {
        res.status(400).json({
          success: false,
          message: "Please select yourself or a team member for assignment.",
        });
        return;
      }

      const validAssignee = await isValidCustomerAssignee(
        assignedToId,
        access.userIds
      );

      if (!validAssignee) {
        res.status(400).json({
          success: false,
          message:
            "You can assign customers only to yourself or your own Sub Sales Representatives.",
        });
        return;
      }

      updateData.assignedToId = assignedToId;
    }

    // Sub Sales Representatives cannot change customer assignments.

    const customer = await prisma.customer.update({
      where: { id },
      data: updateData,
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
  res: Response
): Promise<void> => {
  try {
    const access = await getCustomerAccess(req);
    const id = String(req.params.id);

    if (!access) {
      res.status(401).json({
        success: false,
        message: "Authentication required.",
      });
      return;
    }

    const where = access.isAdmin
      ? { id }
      : {
          id,
          assignedToId: {
            in: access.userIds,
          },
        };

    const existingCustomer = await prisma.customer.findFirst({
      where,
      select: {
        id: true,
      },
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
