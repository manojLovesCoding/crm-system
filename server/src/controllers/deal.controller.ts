
import { Request, Response } from "express";
import { prisma } from "../config/database.js";
import type {
  CreateDealInput,
  UpdateDealInput,
} from "../validators/deal.validator.js";

type DealAccess = {
  isAdmin: boolean;
  isMainSalesRep: boolean;
  userIds: string[];
};

// Get the deals accessible to the authenticated user.
const getDealAccess = async (
  req: Request
): Promise<DealAccess | null> => {
  if (!req.user) {
    return null;
  }

  if (req.user.role === "ADMIN") {
    return {
      isAdmin: true,
      isMainSalesRep: false,
      userIds: [],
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

  // Sub Sales Representatives can access only their own deals.
  if (currentUser.managerId !== null) {
    return {
      isAdmin: false,
      isMainSalesRep: false,
      userIds: [currentUser.id],
    };
  }

  // Main Sales Representatives can access their own deals
  // and deals assigned to their direct Sub Sales Representatives.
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

// Validate access to a linked customer.
const validateCustomerAccess = async (
  customerId: string | null | undefined,
  access: DealAccess
): Promise<boolean> => {
  if (!customerId) {
    return true;
  }

  const where = access.isAdmin
    ? { id: customerId }
    : {
        id: customerId,
        assignedToId: {
          in: access.userIds,
        },
      };

  const customer = await prisma.customer.findFirst({
    where,
    select: {
      id: true,
    },
  });

  return Boolean(customer);
};

// Validate access to a linked lead.
const validateLeadAccess = async (
  leadId: string | null | undefined,
  access: DealAccess
): Promise<boolean> => {
  if (!leadId) {
    return true;
  }

  const where = access.isAdmin
    ? { id: leadId }
    : {
        id: leadId,
        assignedToId: {
          in: access.userIds,
        },
      };

  const lead = await prisma.lead.findFirst({
    where,
    select: {
      id: true,
    },
  });

  return Boolean(lead);
};

// Validate whether a user can receive a deal assignment.
const isValidDealAssignee = async (
  assignedToId: string,
  allowedUserIds: string[] | null
): Promise<boolean> => {
  const assignedUser = await prisma.user.findFirst({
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

  return Boolean(assignedUser);
};

// CREATE DEAL
export const createDeal = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const currentUser = req.user;

    if (!currentUser) {
      res.status(401).json({
        success: false,
        message: "Authentication required.",
      });
      return;
    }

    const access = await getDealAccess(req);

    if (!access) {
      res.status(401).json({
        success: false,
        message: "User account not found.",
      });
      return;
    }

    const input = req.body as CreateDealInput;

    const isCustomerAccessible = await validateCustomerAccess(
      input.customerId,
      access
    );

    if (!isCustomerAccessible) {
      res.status(404).json({
        success: false,
        message: "Customer not found or access denied.",
      });
      return;
    }

    const isLeadAccessible = await validateLeadAccess(
      input.leadId,
      access
    );

    if (!isLeadAccessible) {
      res.status(404).json({
        success: false,
        message: "Lead not found or access denied.",
      });
      return;
    }

    let assignedToId: string | null = null;

    if (access.isAdmin) {
      assignedToId = input.assignedToId || null;
    } else if (access.isMainSalesRep) {
      assignedToId = input.assignedToId || currentUser.userId;
    } else {
      assignedToId = currentUser.userId;
    }

    if (assignedToId) {
      const validAssignee = await isValidDealAssignee(
        assignedToId,
        access.isAdmin ? null : access.userIds
      );

      if (!validAssignee) {
        res.status(400).json({
          success: false,
          message: "You cannot assign this deal to the selected user.",
        });
        return;
      }
    }

    const deal = await prisma.deal.create({
      data: {
        title: input.title,
        description: input.description || null,
        amount: input.amount ?? 0,
        stage: input.stage ?? "PROSPECTING",
        expectedCloseDate: input.expectedCloseDate ?? null,
        actualCloseDate: input.actualCloseDate ?? null,
        customerId: input.customerId || null,
        leadId: input.leadId || null,
        assignedToId,
        createdById: currentUser.userId,
      },
      include: {
        customer: true,
        lead: true,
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
      message: "Deal created successfully.",
      data: { deal },
    });
  } catch (error) {
    console.error("Create deal error:", error);

    res.status(500).json({
      success: false,
      message: "Something went wrong while creating the deal.",
    });
  }
};

// GET ALL DEALS
export const getAllDeals = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const access = await getDealAccess(req);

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

    const deals = await prisma.deal.findMany({
      where,
      include: {
        customer: true,
        lead: true,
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
      message: "Deals retrieved successfully.",
      data: {
        deals,
        total: deals.length,
      },
    });
  } catch (error) {
    console.error("Get deals error:", error);

    res.status(500).json({
      success: false,
      message: "Something went wrong while retrieving deals.",
    });
  }
};

// GET DEAL BY ID
export const getDealById = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const access = await getDealAccess(req);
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

    const deal = await prisma.deal.findFirst({
      where,
      include: {
        customer: true,
        lead: true,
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

    if (!deal) {
      res.status(404).json({
        success: false,
        message: "Deal not found.",
      });
      return;
    }

    res.status(200).json({
      success: true,
      message: "Deal retrieved successfully.",
      data: { deal },
    });
  } catch (error) {
    console.error("Get deal error:", error);

    res.status(500).json({
      success: false,
      message: "Something went wrong while retrieving the deal.",
    });
  }
};

// UPDATE DEAL
export const updateDeal = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const currentUser = req.user;
    const id = String(req.params.id);

    if (!currentUser) {
      res.status(401).json({
        success: false,
        message: "Authentication required.",
      });
      return;
    }

    const access = await getDealAccess(req);

    if (!access) {
      res.status(401).json({
        success: false,
        message: "User account not found.",
      });
      return;
    }

    const input = req.body as UpdateDealInput;

    const where = access.isAdmin
      ? { id }
      : {
          id,
          assignedToId: {
            in: access.userIds,
          },
        };

    const existingDeal = await prisma.deal.findFirst({
      where,
    });

    if (!existingDeal) {
      res.status(404).json({
        success: false,
        message: "Deal not found.",
      });
      return;
    }

    if (input.customerId !== undefined) {
      const isCustomerAccessible = await validateCustomerAccess(
        input.customerId,
        access
      );

      if (!isCustomerAccessible) {
        res.status(404).json({
          success: false,
          message: "Customer not found or access denied.",
        });
        return;
      }
    }

    if (input.leadId !== undefined) {
      const isLeadAccessible = await validateLeadAccess(
        input.leadId,
        access
      );

      if (!isLeadAccessible) {
        res.status(404).json({
          success: false,
          message: "Lead not found or access denied.",
        });
        return;
      }
    }

    let assignedToId: string | null | undefined;

    // Admin can assign deals to any active Sales Representative
    // or remove the assignment.
    if (access.isAdmin && input.assignedToId !== undefined) {
      if (input.assignedToId === null || input.assignedToId === "") {
        assignedToId = null;
      } else {
        const validAssignee = await isValidDealAssignee(
          input.assignedToId,
          null
        );

        if (!validAssignee) {
          res.status(400).json({
            success: false,
            message: "Invalid or inactive sales representative.",
          });
          return;
        }

        assignedToId = input.assignedToId;
      }
    }

    // Main Sales Representative can assign deals only
    // to themselves or their own active Sub Sales Representatives.
    if (access.isMainSalesRep && input.assignedToId !== undefined) {
      if (!input.assignedToId) {
        res.status(400).json({
          success: false,
          message: "Please select yourself or a team member for assignment.",
        });
        return;
      }

      const validAssignee = await isValidDealAssignee(
        input.assignedToId,
        access.userIds
      );

      if (!validAssignee) {
        res.status(400).json({
          success: false,
          message:
            "You can assign deals only to yourself or your own Sub Sales Representatives.",
        });
        return;
      }

      assignedToId = input.assignedToId;
    }

    // Sub Sales Representatives cannot change deal assignments.

    const deal = await prisma.deal.update({
      where: { id },
      data: {
        title: input.title,
        description:
          input.description === undefined
            ? undefined
            : input.description || null,
        amount: input.amount,
        stage: input.stage,
        expectedCloseDate: input.expectedCloseDate,
        actualCloseDate: input.actualCloseDate,
        customerId:
          input.customerId === undefined
            ? undefined
            : input.customerId || null,
        leadId:
          input.leadId === undefined
            ? undefined
            : input.leadId || null,
        assignedToId,
      },
      include: {
        customer: true,
        lead: true,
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
      message: "Deal updated successfully.",
      data: { deal },
    });
  } catch (error) {
    console.error("Update deal error:", error);

    res.status(500).json({
      success: false,
      message: "Something went wrong while updating the deal.",
    });
  }
};

// DELETE DEAL
export const deleteDeal = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const access = await getDealAccess(req);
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

    const existingDeal = await prisma.deal.findFirst({
      where,
      select: {
        id: true,
      },
    });

    if (!existingDeal) {
      res.status(404).json({
        success: false,
        message: "Deal not found.",
      });
      return;
    }

    await prisma.deal.delete({
      where: { id },
    });

    res.status(200).json({
      success: true,
      message: "Deal deleted successfully.",
    });
  } catch (error) {
    console.error("Delete deal error:", error);

    res.status(500).json({
      success: false,
      message: "Something went wrong while deleting the deal.",
    });
  }
};
