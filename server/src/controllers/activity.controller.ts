
import { Request, Response } from "express";
import { prisma } from "../config/database.js";
import {
  CreateActivityInput,
  UpdateActivityInput,
} from "../validators/activity.validator.js";

// Relations included in Activity responses
const activityInclude = {
  user: {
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
      email: true,
      company: true,
    },
  },
  customer: {
    select: {
      id: true,
      firstName: true,
      lastName: true,
      email: true,
      company: true,
    },
  },
  deal: {
    select: {
      id: true,
      title: true,
      amount: true,
      stage: true,
    },
  },
};

// Check whether a user can access a related lead
const validateLeadAccess = async (
  leadId: string,
  userId: string,
  role: string
): Promise<boolean> => {
  const lead = await prisma.lead.findUnique({
    where: { id: leadId },
    select: {
      id: true,
      assignedToId: true,
    },
  });

  if (!lead) return false;

  if (role === "ADMIN") return true;

  return lead.assignedToId === userId;
};

// Check whether a user can access a related customer
const validateCustomerAccess = async (
  customerId: string,
  userId: string,
  role: string
): Promise<boolean> => {
  const customer = await prisma.customer.findUnique({
    where: { id: customerId },
    select: {
      id: true,
      assignedToId: true,
    },
  });

  if (!customer) return false;

  if (role === "ADMIN") return true;

  return customer.assignedToId === userId;
};

// Check whether a user can access a related deal
const validateDealAccess = async (
  dealId: string,
  userId: string,
  role: string
): Promise<boolean> => {
  const deal = await prisma.deal.findUnique({
    where: { id: dealId },
    select: {
      id: true,
      assignedToId: true,
    },
  });

  if (!deal) return false;

  if (role === "ADMIN") return true;

  return deal.assignedToId === userId;
};

// Validate the activity assignee
const validateAssignee = async (
  userId: string
): Promise<boolean> => {
  const user = await prisma.user.findFirst({
    where: {
      id: userId,
      isActive: true,
      role: "SALES_REP",
    },
    select: {
      id: true,
    },
  });

  return Boolean(user);
};

// CREATE ACTIVITY
export const createActivity = async (
  req: Request,
  res: Response
) => {
  try {
    const currentUser = req.user;

    if (!currentUser) {
      return res.status(401).json({
        success: false,
        message: "Authentication required.",
      });
    }

    const input = req.body as CreateActivityInput;

    // Sales representatives can only assign activities to themselves.
    let assignedUserId = currentUser.userId;

    if (currentUser.role === "ADMIN" && input.userId) {
      const isValidAssignee = await validateAssignee(input.userId);

      if (!isValidAssignee) {
        return res.status(400).json({
          success: false,
          message: "The selected assignee is invalid or inactive.",
        });
      }

      assignedUserId = input.userId;
    }

    // Validate linked records
    if (
      input.leadId &&
      !(await validateLeadAccess(
        input.leadId,
        currentUser.userId,
        currentUser.role
      ))
    ) {
      return res.status(404).json({
        success: false,
        message: "Linked lead not found or access denied.",
      });
    }

    if (
      input.customerId &&
      !(await validateCustomerAccess(
        input.customerId,
        currentUser.userId,
        currentUser.role
      ))
    ) {
      return res.status(404).json({
        success: false,
        message: "Linked customer not found or access denied.",
      });
    }

    if (
      input.dealId &&
      !(await validateDealAccess(
        input.dealId,
        currentUser.userId,
        currentUser.role
      ))
    ) {
      return res.status(404).json({
        success: false,
        message: "Linked deal not found or access denied.",
      });
    }

    const activity = await prisma.activity.create({
      data: {
        type: input.type,
        title: input.title,
        description: input.description || null,
        status: input.status || "PENDING",
        dueDate: input.dueDate ?? null,
        completedAt:
          input.status === "COMPLETED" ? new Date() : null,
        userId: assignedUserId,
        leadId: input.leadId || null,
        customerId: input.customerId || null,
        dealId: input.dealId || null,
      },
      include: activityInclude,
    });

    return res.status(201).json({
      success: true,
      message: "Activity created successfully.",
      data: { activity },
    });
  } catch (error) {
    console.error("Create activity error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to create activity.",
    });
  }
};

// GET ALL ACTIVITIES
export const getAllActivities = async (
  req: Request,
  res: Response
) => {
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
        : { userId: currentUser.userId };

    const activities = await prisma.activity.findMany({
      where,
      include: activityInclude,
      orderBy: {
        createdAt: "desc",
      },
    });

    return res.status(200).json({
      success: true,
      message: "Activities retrieved successfully.",
      data: {
        activities,
        total: activities.length,
      },
    });
  } catch (error) {
    console.error("Get activities error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to retrieve activities.",
    });
  }
};

// GET ACTIVITY BY ID
export const getActivityById = async (
  req: Request,
  res: Response
) => {
  try {
    const currentUser = req.user;

    if (!currentUser) {
      return res.status(401).json({
        success: false,
        message: "Authentication required.",
      });
    }

    const id = req.params.id as string;

    const where =
      currentUser.role === "ADMIN"
        ? { id }
        : { id, userId: currentUser.userId };

    const activity = await prisma.activity.findFirst({
      where,
      include: activityInclude,
    });

    if (!activity) {
      return res.status(404).json({
        success: false,
        message: "Activity not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Activity retrieved successfully.",
      data: { activity },
    });
  } catch (error) {
    console.error("Get activity error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to retrieve activity.",
    });
  }
};

// UPDATE ACTIVITY
export const updateActivity = async (
  req: Request,
  res: Response
) => {
  try {
    const currentUser = req.user;

    if (!currentUser) {
      return res.status(401).json({
        success: false,
        message: "Authentication required.",
      });
    }

    const id = req.params.id as string;
    const input = req.body as UpdateActivityInput;

    const where =
      currentUser.role === "ADMIN"
        ? { id }
        : { id, userId: currentUser.userId };

    const existingActivity = await prisma.activity.findFirst({
      where,
    });

    if (!existingActivity) {
      return res.status(404).json({
        success: false,
        message: "Activity not found.",
      });
    }

    // Only admins can reassign an activity.
    let assignedUserId = existingActivity.userId;

    if (currentUser.role === "ADMIN" && input.userId !== undefined) {
      if (input.userId === "") {
        return res.status(400).json({
          success: false,
          message: "A valid assignee is required.",
        });
      }

      const isValidAssignee = await validateAssignee(input.userId);

      if (!isValidAssignee) {
        return res.status(400).json({
          success: false,
          message: "The selected assignee is invalid or inactive.",
        });
      }

      assignedUserId = input.userId;
    }

    // Validate linked records when they are being updated.
    if (
      input.leadId &&
      !(await validateLeadAccess(
        input.leadId,
        currentUser.userId,
        currentUser.role
      ))
    ) {
      return res.status(404).json({
        success: false,
        message: "Linked lead not found or access denied.",
      });
    }

    if (
      input.customerId &&
      !(await validateCustomerAccess(
        input.customerId,
        currentUser.userId,
        currentUser.role
      ))
    ) {
      return res.status(404).json({
        success: false,
        message: "Linked customer not found or access denied.",
      });
    }

    if (
      input.dealId &&
      !(await validateDealAccess(
        input.dealId,
        currentUser.userId,
        currentUser.role
      ))
    ) {
      return res.status(404).json({
        success: false,
        message: "Linked deal not found or access denied.",
      });
    }

    let completedAt = existingActivity.completedAt;

    if (input.status === "COMPLETED") {
      completedAt = existingActivity.completedAt || new Date();
    } else if (
      input.status === "PENDING" ||
      input.status === "CANCELLED"
    ) {
      completedAt = null;
    }

    const activity = await prisma.activity.update({
      where: { id },
      data: {
        ...(input.type !== undefined && { type: input.type }),
        ...(input.title !== undefined && { title: input.title }),
        ...(input.description !== undefined && {
          description: input.description || null,
        }),
        ...(input.status !== undefined && {
          status: input.status,
          completedAt,
        }),
        ...(input.dueDate !== undefined && {
          dueDate: input.dueDate,
        }),
        ...(input.leadId !== undefined && {
          leadId: input.leadId || null,
        }),
        ...(input.customerId !== undefined && {
          customerId: input.customerId || null,
        }),
        ...(input.dealId !== undefined && {
          dealId: input.dealId || null,
        }),
        userId: assignedUserId,
      },
      include: activityInclude,
    });

    return res.status(200).json({
      success: true,
      message: "Activity updated successfully.",
      data: { activity },
    });
  } catch (error) {
    console.error("Update activity error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to update activity.",
    });
  }
};

// DELETE ACTIVITY
export const deleteActivity = async (
  req: Request,
  res: Response
) => {
  try {
    const currentUser = req.user;

    if (!currentUser) {
      return res.status(401).json({
        success: false,
        message: "Authentication required.",
      });
    }

    const id = req.params.id as string;

    const where =
      currentUser.role === "ADMIN"
        ? { id }
        : { id, userId: currentUser.userId };

    const existingActivity = await prisma.activity.findFirst({
      where,
      select: {
        id: true,
      },
    });

    if (!existingActivity) {
      return res.status(404).json({
        success: false,
        message: "Activity not found.",
      });
    }

    await prisma.activity.delete({
      where: { id },
    });

    return res.status(200).json({
      success: true,
      message: "Activity deleted successfully.",
    });
  } catch (error) {
    console.error("Delete activity error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to delete activity.",
    });
  }
};
