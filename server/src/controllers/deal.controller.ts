
import { Request, Response } from "express";
import { prisma } from "../config/database.js";
import type {
  CreateDealInput,
  UpdateDealInput,
} from "../validators/deal.validator.js";

// Helper: Validate that a customer belongs to the current sales representative.
const validateCustomerAccess = async (
  customerId: string | null | undefined,
  userId: string,
  role: "ADMIN" | "SALES_REP"
): Promise<boolean> => {
  if (!customerId) return true;

  const customer = await prisma.customer.findUnique({
    where: { id: customerId },
    select: { id: true, assignedToId: true },
  });

  if (!customer) return false;

  return role === "ADMIN" || customer.assignedToId === userId;
};

// Helper: Validate that a lead belongs to the current sales representative.
const validateLeadAccess = async (
  leadId: string | null | undefined,
  userId: string,
  role: "ADMIN" | "SALES_REP"
): Promise<boolean> => {
  if (!leadId) return true;

  const lead = await prisma.lead.findUnique({
    where: { id: leadId },
    select: { id: true, assignedToId: true },
  });

  if (!lead) return false;

  return role === "ADMIN" || lead.assignedToId === userId;
};

// Create Deal
export const createDeal = async (req: Request, res: Response) => {
  try {
    const currentUser = req.user;

    if (!currentUser) {
      return res.status(401).json({
        success: false,
        message: "Authentication required.",
      });
    }

    const input = req.body as CreateDealInput;

    const isCustomerAccessible = await validateCustomerAccess(
      input.customerId,
      currentUser.userId,
      currentUser.role
    );

    if (!isCustomerAccessible) {
      return res.status(404).json({
        success: false,
        message: "Customer not found or access denied.",
      });
    }

    const isLeadAccessible = await validateLeadAccess(
      input.leadId,
      currentUser.userId,
      currentUser.role
    );

    if (!isLeadAccessible) {
      return res.status(404).json({
        success: false,
        message: "Lead not found or access denied.",
      });
    }

    let assignedToId: string | null = currentUser.userId;

    if (currentUser.role === "ADMIN" && input.assignedToId) {
      const assignedUser = await prisma.user.findFirst({
        where: {
          id: input.assignedToId,
          role: "SALES_REP",
          isActive: true,
        },
      });

      if (!assignedUser) {
        return res.status(400).json({
          success: false,
          message: "Invalid or inactive sales representative.",
        });
      }

      assignedToId = assignedUser.id;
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

    return res.status(201).json({
      success: true,
      message: "Deal created successfully.",
      data: { deal },
    });
  } catch (error) {
    console.error("Create deal error:", error);

    return res.status(500).json({
      success: false,
      message: "Something went wrong while creating the deal.",
    });
  }
};

// Get All Deals
export const getAllDeals = async (req: Request, res: Response) => {
  try {
    const currentUser = req.user;

    if (!currentUser) {
      return res.status(401).json({
        success: false,
        message: "Authentication required.",
      });
    }

    const where =
      currentUser.role === "ADMIN"
        ? {}
        : { assignedToId: currentUser.userId };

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

    return res.status(200).json({
      success: true,
      message: "Deals retrieved successfully.",
      data: {
        deals,
        total: deals.length,
      },
    });
  } catch (error) {
    console.error("Get deals error:", error);

    return res.status(500).json({
      success: false,
      message: "Something went wrong while retrieving deals.",
    });
  }
};

// Get Deal By ID
export const getDealById = async (req: Request, res: Response) => {
  try {
    const currentUser = req.user;
    const id = req.params.id as string;

    if (!currentUser) {
      return res.status(401).json({
        success: false,
        message: "Authentication required.",
      });
    }

    const where =
      currentUser.role === "ADMIN"
        ? { id }
        : { id, assignedToId: currentUser.userId };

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
      return res.status(404).json({
        success: false,
        message: "Deal not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Deal retrieved successfully.",
      data: { deal },
    });
  } catch (error) {
    console.error("Get deal error:", error);

    return res.status(500).json({
      success: false,
      message: "Something went wrong while retrieving the deal.",
    });
  }
};

// Update Deal
export const updateDeal = async (req: Request, res: Response) => {
  try {
    const currentUser = req.user;
    const id = req.params.id as string;

    if (!currentUser) {
      return res.status(401).json({
        success: false,
        message: "Authentication required.",
      });
    }

    const input = req.body as UpdateDealInput;

    const where =
      currentUser.role === "ADMIN"
        ? { id }
        : { id, assignedToId: currentUser.userId };

    const existingDeal = await prisma.deal.findFirst({
      where,
    });

    if (!existingDeal) {
      return res.status(404).json({
        success: false,
        message: "Deal not found.",
      });
    }

    const isCustomerAccessible = await validateCustomerAccess(
      input.customerId,
      currentUser.userId,
      currentUser.role
    );

    if (!isCustomerAccessible) {
      return res.status(404).json({
        success: false,
        message: "Customer not found or access denied.",
      });
    }

    const isLeadAccessible = await validateLeadAccess(
      input.leadId,
      currentUser.userId,
      currentUser.role
    );

    if (!isLeadAccessible) {
      return res.status(404).json({
        success: false,
        message: "Lead not found or access denied.",
      });
    }

    let assignedToId: string | null | undefined;

    if (currentUser.role === "ADMIN" && input.assignedToId !== undefined) {
      if (input.assignedToId === null || input.assignedToId === "") {
        assignedToId = null;
      } else {
        const assignedUser = await prisma.user.findFirst({
          where: {
            id: input.assignedToId,
            role: "SALES_REP",
            isActive: true,
          },
        });

        if (!assignedUser) {
          return res.status(400).json({
            success: false,
            message: "Invalid or inactive sales representative.",
          });
        }

        assignedToId = assignedUser.id;
      }
    }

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

    return res.status(200).json({
      success: true,
      message: "Deal updated successfully.",
      data: { deal },
    });
  } catch (error) {
    console.error("Update deal error:", error);

    return res.status(500).json({
      success: false,
      message: "Something went wrong while updating the deal.",
    });
  }
};

// Delete Deal
export const deleteDeal = async (req: Request, res: Response) => {
  try {
    const currentUser = req.user;
    const id = req.params.id as string;

    if (!currentUser) {
      return res.status(401).json({
        success: false,
        message: "Authentication required.",
      });
    }

    const where =
      currentUser.role === "ADMIN"
        ? { id }
        : { id, assignedToId: currentUser.userId };

    const existingDeal = await prisma.deal.findFirst({
      where,
    });

    if (!existingDeal) {
      return res.status(404).json({
        success: false,
        message: "Deal not found.",
      });
    }

    await prisma.deal.delete({
      where: { id },
    });

    return res.status(200).json({
      success: true,
      message: "Deal deleted successfully.",
    });
  } catch (error) {
    console.error("Delete deal error:", error);

    return res.status(500).json({
      success: false,
      message: "Something went wrong while deleting the deal.",
    });
  }
};
