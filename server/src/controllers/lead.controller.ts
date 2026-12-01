import { Request, Response } from "express";
import { prisma } from "../config/database.js";
import {
  CreateLeadInput,
  UpdateLeadInput,
} from "../validators/lead.validator.js";

// Get the records accessible to the authenticated user.
const getLeadAccess = async (req: Request) => {
  if (!req.user) {
    return null;
  }

  // Admin can access all leads.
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

  // Sub Sales Representative can access only their own records.
  if (currentUser.managerId !== null) {
    return {
      isAdmin: false,
      isMainSalesRep: false,
      userIds: [currentUser.id],
    };
  }

  // Main Sales Representative can access their own
  // records and records belonging to their subordinates.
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
    userIds: [currentUser.id, ...subordinates.map((member) => member.id)],
  };
};

// Validate whether a user can receive a lead assignment.

const isValidLeadAssignee = async (
  assignedToId: string,
  allowedUserIds: string[] | null,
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

// Create a new lead.
export const createLead = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({
        success: false,
        message: "Authentication required.",
      });
      return;
    }

    const input = req.body as CreateLeadInput;
    const access = await getLeadAccess(req);

    if (!access) {
      res.status(401).json({
        success: false,
        message: "User account not found.",
      });
      return;
    }

    let assignedToId: string | null = null;

    if (access.isAdmin) {
      assignedToId = input.assignedToId || null;
    } else if (access.isMainSalesRep) {
      assignedToId = input.assignedToId || req.user.userId;
    } else {
      // Sub Sales Representatives can assign leads only to themselves.
      assignedToId = req.user.userId;
    }

    if (assignedToId) {
      const allowedUserIds = access.isAdmin ? null : access.userIds;

      const validAssignee = await isValidLeadAssignee(
        assignedToId,
        allowedUserIds,
      );

      if (!validAssignee) {
        res.status(400).json({
          success: false,
          message: "You cannot assign this lead to the selected user.",
        });
        return;
      }
    }

    const lead = await prisma.lead.create({
      data: {
        firstName: input.firstName,
        lastName: input.lastName,
        email: input.email || null,
        phone: input.phone || null,
        company: input.company || null,
        jobTitle: input.jobTitle || null,
        source: input.source || null,
        status: input.status || "NEW",
        notes: input.notes || null,
        assignedToId,
        createdById: req.user.userId,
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
      message: "Lead created successfully.",
      data: {
        lead,
      },
    });
  } catch (error) {
    console.error("Create lead error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to create lead.",
    });
  }
};

// Get all accessible leads.
export const getAllLeads = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    const access = await getLeadAccess(req);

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

    const leads = await prisma.lead.findMany({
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
      message: "Leads fetched successfully.",
      data: {
        leads,
        total: leads.length,
      },
    });
  } catch (error) {
    console.error("Get all leads error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to fetch leads.",
    });
  }
};

// Get a single lead.
export const getLeadById = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    const access = await getLeadAccess(req);

    if (!access) {
      res.status(401).json({
        success: false,
        message: "Authentication required.",
      });
      return;
    }

    const leadId = String(req.params.id);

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

    if (!lead) {
      res.status(404).json({
        success: false,
        message: "Lead not found.",
      });
      return;
    }

    res.status(200).json({
      success: true,
      message: "Lead fetched successfully.",
      data: {
        lead,
      },
    });
  } catch (error) {
    console.error("Get lead error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to fetch lead.",
    });
  }
};

// Update a lead.
export const updateLead = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({
        success: false,
        message: "Authentication required.",
      });
      return;
    }

    const access = await getLeadAccess(req);

    if (!access) {
      res.status(401).json({
        success: false,
        message: "User account not found.",
      });
      return;
    }

    const leadId = String(req.params.id);
    const input = req.body as UpdateLeadInput;

    const where = access.isAdmin
      ? { id: leadId }
      : {
          id: leadId,
          assignedToId: {
            in: access.userIds,
          },
        };

    const existingLead = await prisma.lead.findFirst({
      where,
      select: {
        id: true,
      },
    });

    if (!existingLead) {
      res.status(404).json({
        success: false,
        message: "Lead not found.",
      });
      return;
    }

    const { assignedToId, ...leadData } = input;

    const updateData = {
      ...leadData,
    } as typeof leadData & {
      assignedToId?: string | null;
    };

    // Admin can assign to any active Sales Representative.
    if (access.isAdmin && assignedToId !== undefined) {
      if (assignedToId) {
        const validAssignee = await isValidLeadAssignee(assignedToId, null);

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

    // Main Sales Representative can assign only to themselves
    // or their own active Sub Sales Representatives.
    if (access.isMainSalesRep && assignedToId !== undefined) {
      if (!assignedToId) {
        res.status(400).json({
          success: false,
          message: "Please select yourself or a team member for assignment.",
        });
        return;
      }

      const validAssignee = await isValidLeadAssignee(
        assignedToId,
        access.userIds,
      );

      if (!validAssignee) {
        res.status(400).json({
          success: false,
          message:
            "You can assign leads only to yourself or your own Sub Sales Representatives.",
        });
        return;
      }

      updateData.assignedToId = assignedToId;
    }

    // Sub Sales Representatives cannot change lead assignments.

    const updatedLead = await prisma.lead.update({
      where: {
        id: leadId,
      },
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
      message: "Lead updated successfully.",
      data: {
        lead: updatedLead,
      },
    });
  } catch (error) {
    console.error("Update lead error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to update lead.",
    });
  }
};

// Delete a lead.
export const deleteLead = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    const access = await getLeadAccess(req);

    if (!access) {
      res.status(401).json({
        success: false,
        message: "Authentication required.",
      });
      return;
    }

    const leadId = String(req.params.id);

    const where = access.isAdmin
      ? { id: leadId }
      : {
          id: leadId,
          assignedToId: {
            in: access.userIds,
          },
        };

    const existingLead = await prisma.lead.findFirst({
      where,
      select: {
        id: true,
      },
    });

    if (!existingLead) {
      res.status(404).json({
        success: false,
        message: "Lead not found.",
      });
      return;
    }

    await prisma.lead.delete({
      where: {
        id: leadId,
      },
    });

    res.status(200).json({
      success: true,
      message: "Lead deleted successfully.",
    });
  } catch (error) {
    console.error("Delete lead error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to delete lead.",
    });
  }
};
