
import { Request, Response } from "express";
import { prisma } from "../config/database.js";
import {
  CreateLeadInput,
  UpdateLeadInput,
} from "../validators/lead.validator.js";

// Create a new lead
export const createLead = async (
  req: Request,
  res: Response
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

    // Sales representatives automatically receive their own leads.
    const assignedToId =
      req.user.role === "SALES_REP"
        ? req.user.userId
        : input.assignedToId || null;

    // Check whether the assigned user exists and is active.
    if (assignedToId) {
      const assignedUser = await prisma.user.findFirst({
        where: {
          id: assignedToId,
          isActive: true,
        },
        select: {
          id: true,
        },
      });

      if (!assignedUser) {
        res.status(400).json({
          success: false,
          message: "Assigned user does not exist or is inactive.",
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

// Get all leads
export const getAllLeads = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({
        success: false,
        message: "Authentication required.",
      });
      return;
    }

    const where =
      req.user.role === "ADMIN"
        ? {}
        : { assignedToId: req.user.userId };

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

// Get a single lead
export const getLeadById = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({
        success: false,
        message: "Authentication required.",
      });
      return;
    }

    const leadId = String(req.params.id);

    const where =
      req.user.role === "ADMIN"
        ? { id: leadId }
        : {
            id: leadId,
            assignedToId: req.user.userId,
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

// Update a lead
export const updateLead = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({
        success: false,
        message: "Authentication required.",
      });
      return;
    }

    const leadId = String(req.params.id);
    const input = req.body as UpdateLeadInput;

    const where =
      req.user.role === "ADMIN"
        ? { id: leadId }
        : {
            id: leadId,
            assignedToId: req.user.userId,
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

    // Only administrators can change lead assignments.
    if (req.user.role === "ADMIN" && input.assignedToId) {
      const assignedUser = await prisma.user.findFirst({
        where: {
          id: input.assignedToId,
          isActive: true,
        },
        select: {
          id: true,
        },
      });

      if (!assignedUser) {
        res.status(400).json({
          success: false,
          message: "Assigned user does not exist or is inactive.",
        });
        return;
      }
    }

    const {
      assignedToId,
      ...leadData
    } = input;

    const updateData = {
      ...leadData,
      ...(req.user.role === "ADMIN" && assignedToId !== undefined
        ? { assignedToId: assignedToId || null }
        : {}),
    };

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

// Delete a lead
export const deleteLead = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({
        success: false,
        message: "Authentication required.",
      });
      return;
    }

    const leadId = String(req.params.id);

    const where =
      req.user.role === "ADMIN"
        ? { id: leadId }
        : {
            id: leadId,
            assignedToId: req.user.userId,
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
