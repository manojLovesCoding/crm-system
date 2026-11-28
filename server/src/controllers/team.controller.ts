
import { Request, Response } from "express";
import { prisma } from "../config/database.js";
import { hashPassword } from "../utils/password.js";
import {
  CreateSalesRepInput,
  UpdateSalesRepInput,
} from "../validators/team.validator.js";

// Get all Sales Representatives
export const getAllTeamMembers = async (
  _req: Request,
  res: Response
): Promise<void> => {
  try {
    const teamMembers = await prisma.user.findMany({
      where: {
        role: "SALES_REP",
      },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        isActive: true,
        createdAt: true,
        updatedAt: true,
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    res.status(200).json({
      success: true,
      message: "Team members fetched successfully.",
      data: {
        teamMembers,
        total: teamMembers.length,
      },
    });
  } catch (error) {
    console.error("Get team members error:", error);

    res.status(500).json({
      success: false,
      message: "Something went wrong while fetching team members.",
    });
  }
};

// Get a Sales Representative by ID
export const getTeamMemberById = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const id = req.params.id as string;

    const teamMember = await prisma.user.findFirst({
      where: {
        id,
        role: "SALES_REP",
      },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        isActive: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    if (!teamMember) {
      res.status(404).json({
        success: false,
        message: "Team member not found.",
      });
      return;
    }

    res.status(200).json({
      success: true,
      message: "Team member fetched successfully.",
      data: {
        teamMember,
      },
    });
  } catch (error) {
    console.error("Get team member error:", error);

    res.status(500).json({
      success: false,
      message: "Something went wrong while fetching the team member.",
    });
  }
};

// Create a Sales Representative
export const createTeamMember = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const { name, email, password } =
      req.body as CreateSalesRepInput;

    const existingUser = await prisma.user.findUnique({
      where: { email },
      select: { id: true },
    });

    if (existingUser) {
      res.status(409).json({
        success: false,
        message: "An account with this email already exists.",
      });
      return;
    }

    const hashedPassword = await hashPassword(password);

    const teamMember = await prisma.user.create({
      data: {
        name,
        email,
        password: hashedPassword,
        role: "SALES_REP",
      },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        isActive: true,
        createdAt: true,
      },
    });

    res.status(201).json({
      success: true,
      message: "Sales Representative created successfully.",
      data: {
        teamMember,
      },
    });
  } catch (error) {
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === "P2002"
    ) {
      res.status(409).json({
        success: false,
        message: "An account with this email already exists.",
      });
      return;
    }

    console.error("Create team member error:", error);

    res.status(500).json({
      success: false,
      message: "Something went wrong while creating the team member.",
    });
  }
};

// Update a Sales Representative
export const updateTeamMember = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const id = req.params.id as string;

    const { name, email, isActive } =
      req.body as UpdateSalesRepInput;

    const existingMember = await prisma.user.findFirst({
      where: {
        id,
        role: "SALES_REP",
      },
      select: {
        id: true,
        isActive: true,
      },
    });

    if (!existingMember) {
      res.status(404).json({
        success: false,
        message: "Team member not found.",
      });
      return;
    }

    // Check whether the employee's active status is changing.
    const activeStatusChanged =
      isActive !== undefined &&
      isActive !== existingMember.isActive;

    const teamMember = await prisma.user.update({
      where: { id },
      data: {
        ...(name !== undefined && { name }),
        ...(email !== undefined && { email }),
        ...(isActive !== undefined && { isActive }),

        // Invalidate existing sessions when active status changes.
        ...(activeStatusChanged && {
          tokenVersion: {
            increment: 1,
          },
        }),
      },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        isActive: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    res.status(200).json({
      success: true,
      message: "Team member updated successfully. Existing sessions have been invalidated if their account status changed.",
      data: {
        teamMember,
      },
    });
  } catch (error) {
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === "P2002"
    ) {
      res.status(409).json({
        success: false,
        message: "An account with this email already exists.",
      });
      return;
    }

    console.error("Update team member error:", error);

    res.status(500).json({
      success: false,
      message: "Something went wrong while updating the team member.",
    });
  }
};
