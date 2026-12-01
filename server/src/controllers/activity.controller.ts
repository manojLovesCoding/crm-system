
import { Request, Response } from "express";
import { prisma } from "../config/database.js";
import type {
  CreateActivityInput,
  UpdateActivityInput,
} from "../validators/activity.validator.js";

type ActivityAccess = {
  isAdmin: boolean;
  isMainSalesRep: boolean;
  userIds: string[];
};

// Relations included in Activity responses.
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

// Get the activities accessible to the authenticated user.
const getActivityAccess = async (
  req: Request
): Promise<ActivityAccess | null> => {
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

  // Sub Sales Representatives can access only their own activities.
  if (currentUser.managerId !== null) {
    return {
      isAdmin: false,
      isMainSalesRep: false,
      userIds: [currentUser.id],
    };
  }

  // Main Sales Representatives can access their own activities
  // and activities assigned to their direct Sub Sales Representatives.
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

// Check access to a linked lead.
const validateLeadAccess = async (
  leadId: string,
  access: ActivityAccess
): Promise<boolean> => {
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

// Check access to a linked customer.
const validateCustomerAccess = async (
  customerId: string,
  access: ActivityAccess
): Promise<boolean> => {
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

// Check access to a linked deal.
const validateDealAccess = async (
  dealId: string,
  access: ActivityAccess
): Promise<boolean> => {
  const where = access.isAdmin
    ? { id: dealId }
    : {
        id: dealId,
        assignedToId: {
          in: access.userIds,
        },
      };

  const deal = await prisma.deal.findFirst({
    where,
    select: {
      id: true,
    },
  });

  return Boolean(deal);
};

// Validate the activity assignee.
const validateAssignee = async (
  userId: string,
  allowedUserIds: string[] | null
): Promise<boolean> => {
  const user = await prisma.user.findFirst({
    where: {
      id: userId,
      isActive: true,
      role: "SALES_REP",
      ...(allowedUserIds !== null && {
        id: {
          in: allowedUserIds,
        },
      }),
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

    const access = await getActivityAccess(req);

    if (!access) {
      res.status(401).json({
        success: false,
        message: "User account not found.",
      });
      return;
    }

    const input = req.body as CreateActivityInput;

    let assignedUserId = currentUser.userId;

    if (access.isAdmin && input.userId) {
      const isValidAssignee = await validateAssignee(
        input.userId,
        null
      );

      if (!isValidAssignee) {
        res.status(400).json({
          success: false,
          message: "The selected assignee is invalid or inactive.",
        });
        return;
      }

      assignedUserId = input.userId;
    }

    if (access.isMainSalesRep && input.userId) {
      const isValidAssignee = await validateAssignee(
        input.userId,
        access.userIds
      );

      if (!isValidAssignee) {
        res.status(400).json({
          success: false,
          message:
            "You can assign activities only to yourself or your own Sub Sales Representatives.",
        });
        return;
      }

      assignedUserId = input.userId;
    }

    // Sub Sales Representatives can assign activities only to themselves.

    // Validate linked records.
    if (
      input.leadId &&
      !(await validateLeadAccess(input.leadId, access))
    ) {
      res.status(404).json({
        success: false,
        message: "Linked lead not found or access denied.",
      });
      return;
    }

    if (
      input.customerId &&
      !(await validateCustomerAccess(input.customerId, access))
    ) {
      res.status(404).json({
        success: false,
        message: "Linked customer not found or access denied.",
      });
      return;
    }

    if (
      input.dealId &&
      !(await validateDealAccess(input.dealId, access))
    ) {
      res.status(404).json({
        success: false,
        message: "Linked deal not found or access denied.",
      });
      return;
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

    res.status(201).json({
      success: true,
      message: "Activity created successfully.",
      data: { activity },
    });
  } catch (error) {
    console.error("Create activity error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to create activity.",
    });
  }
};

// GET ALL ACTIVITIES
export const getAllActivities = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const access = await getActivityAccess(req);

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
          userId: {
            in: access.userIds,
          },
        };

    const activities = await prisma.activity.findMany({
      where,
      include: activityInclude,
      orderBy: {
        createdAt: "desc",
      },
    });

    res.status(200).json({
      success: true,
      message: "Activities retrieved successfully.",
      data: {
        activities,
        total: activities.length,
      },
    });
  } catch (error) {
    console.error("Get activities error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to retrieve activities.",
    });
  }
};

// GET ACTIVITY BY ID
export const getActivityById = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const access = await getActivityAccess(req);

    if (!access) {
      res.status(401).json({
        success: false,
        message: "Authentication required.",
      });
      return;
    }

    const id = String(req.params.id);

    const where = access.isAdmin
      ? { id }
      : {
          id,
          userId: {
            in: access.userIds,
          },
        };

    const activity = await prisma.activity.findFirst({
      where,
      include: activityInclude,
    });

    if (!activity) {
      res.status(404).json({
        success: false,
        message: "Activity not found.",
      });
      return;
    }

    res.status(200).json({
      success: true,
      message: "Activity retrieved successfully.",
      data: { activity },
    });
  } catch (error) {
    console.error("Get activity error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to retrieve activity.",
    });
  }
};

// UPDATE ACTIVITY
export const updateActivity = async (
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

    const access = await getActivityAccess(req);

    if (!access) {
      res.status(401).json({
        success: false,
        message: "User account not found.",
      });
      return;
    }

    const id = String(req.params.id);
    const input = req.body as UpdateActivityInput;

    const where = access.isAdmin
      ? { id }
      : {
          id,
          userId: {
            in: access.userIds,
          },
        };

    const existingActivity = await prisma.activity.findFirst({
      where,
    });

    if (!existingActivity) {
      res.status(404).json({
        success: false,
        message: "Activity not found.",
      });
      return;
    }

    let assignedUserId = existingActivity.userId;

    // Admin can reassign activities to any active Sales Representative.
    if (access.isAdmin && input.userId !== undefined) {
      if (!input.userId) {
        res.status(400).json({
          success: false,
          message: "A valid assignee is required.",
        });
        return;
      }

      const isValidAssignee = await validateAssignee(
        input.userId,
        null
      );

      if (!isValidAssignee) {
        res.status(400).json({
          success: false,
          message: "The selected assignee is invalid or inactive.",
        });
        return;
      }

      assignedUserId = input.userId;
    }

    // Main Sales Representatives can reassign activities
    // only to themselves or their own active Sub Sales Representatives.
    if (access.isMainSalesRep && input.userId !== undefined) {
      if (!input.userId) {
        res.status(400).json({
          success: false,
          message: "A valid assignee is required.",
        });
        return;
      }

      const isValidAssignee = await validateAssignee(
        input.userId,
        access.userIds
      );

      if (!isValidAssignee) {
        res.status(400).json({
          success: false,
          message:
            "You can assign activities only to yourself or your own Sub Sales Representatives.",
        });
        return;
      }

      assignedUserId = input.userId;
    }

    // Sub Sales Representatives cannot reassign activities.

    // Validate linked records when they are being updated.
    if (
      input.leadId &&
      !(await validateLeadAccess(input.leadId, access))
    ) {
      res.status(404).json({
        success: false,
        message: "Linked lead not found or access denied.",
      });
      return;
    }

    if (
      input.customerId &&
      !(await validateCustomerAccess(input.customerId, access))
    ) {
      res.status(404).json({
        success: false,
        message: "Linked customer not found or access denied.",
      });
      return;
    }

    if (
      input.dealId &&
      !(await validateDealAccess(input.dealId, access))
    ) {
      res.status(404).json({
        success: false,
        message: "Linked deal not found or access denied.",
      });
      return;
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

    res.status(200).json({
      success: true,
      message: "Activity updated successfully.",
      data: { activity },
    });
  } catch (error) {
    console.error("Update activity error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to update activity.",
    });
  }
};

// DELETE ACTIVITY
export const deleteActivity = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const access = await getActivityAccess(req);

    if (!access) {
      res.status(401).json({
        success: false,
        message: "Authentication required.",
      });
      return;
    }

    const id = String(req.params.id);

    const where = access.isAdmin
      ? { id }
      : {
          id,
          userId: {
            in: access.userIds,
          },
        };

    const existingActivity = await prisma.activity.findFirst({
      where,
      select: {
        id: true,
      },
    });

    if (!existingActivity) {
      res.status(404).json({
        success: false,
        message: "Activity not found.",
      });
      return;
    }

    await prisma.activity.delete({
      where: { id },
    });

    res.status(200).json({
      success: true,
      message: "Activity deleted successfully.",
    });
  } catch (error) {
    console.error("Delete activity error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to delete activity.",
    });
  }
};
