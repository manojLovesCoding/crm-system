import { Request, Response } from "express";
import { prisma } from "../config/database.js";
import { hashPassword } from "../utils/password.js";
import {
  CreateSalesRepInput,
  UpdateSalesRepInput,
} from "../validators/team.validator.js";

// Check whether the logged-in user can manage a team.
const getManagerAccess = async (req: Request) => {
  if (!req.user) {
    return null;
  }

  if (req.user.role === "ADMIN") {
    return {
      role: "ADMIN" as const,
      userId: req.user.userId,
    };
  }

  const currentUser = await prisma.user.findUnique({
    where: {
      id: req.user.userId,
    },
    select: {
      id: true,
      role: true,
      managerId: true,
    },
  });

  // Only Main Sales Representatives can manage a team.
  if (
    !currentUser ||
    currentUser.role !== "SALES_REP" ||
    currentUser.managerId !== null
  ) {
    return null;
  }

  return {
    role: "MAIN_SALES_REP" as const,
    userId: currentUser.id,
  };
};

// Get all accessible Sales Representatives.
export const getAllTeamMembers = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    const access = await getManagerAccess(req);

    if (!access) {
      res.status(403).json({
        success: false,
        message: "You are not authorized to manage team members.",
      });
      return;
    }

    const where =
      access.role === "ADMIN"
        ? { role: "SALES_REP" as const }
        : {
            role: "SALES_REP" as const,
            managerId: access.userId,
          };

    const teamMembers = await prisma.user.findMany({
      where,
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        managerId: true,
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

// Get a Sales Representative by ID.
export const getTeamMemberById = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    const access = await getManagerAccess(req);

    if (!access) {
      res.status(403).json({
        success: false,
        message: "You are not authorized to view team members.",
      });
      return;
    }

    const id = req.params.id as string;

    const where =
      access.role === "ADMIN"
        ? {
            id,
            role: "SALES_REP" as const,
          }
        : {
            id,
            role: "SALES_REP" as const,
            managerId: access.userId,
          };

    const teamMember = await prisma.user.findFirst({
      where,
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        managerId: true,
        manager: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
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

// Create a Main or Sub Sales Representative.
export const createTeamMember = async (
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

    const { name, email, password } = req.body as CreateSalesRepInput;

    let managerId: string | null = null;

    if (req.user.role === "SALES_REP") {
      const access = await getManagerAccess(req);

      if (!access || access.role !== "MAIN_SALES_REP") {
        res.status(403).json({
          success: false,
          message:
            "Only Main Sales Representatives can create Sub Sales Representatives.",
        });
        return;
      }

      managerId = access.userId;
    }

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
        managerId,
      },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        managerId: true,
        isActive: true,
        createdAt: true,
      },
    });

    res.status(201).json({
      success: true,
      message:
        managerId === null
          ? "Main Sales Representative created successfully."
          : "Sub Sales Representative created successfully.",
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

// Update a Sales Representative.
export const updateTeamMember = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    const access = await getManagerAccess(req);

    if (!access) {
      res.status(403).json({
        success: false,
        message: "You are not authorized to update team members.",
      });
      return;
    }

    const id = req.params.id as string;

    const { name, email, isActive } = req.body as UpdateSalesRepInput;

    const where =
      access.role === "ADMIN"
        ? {
            id,
            role: "SALES_REP" as const,
          }
        : {
            id,
            role: "SALES_REP" as const,
            managerId: access.userId,
          };

    const existingMember = await prisma.user.findFirst({
      where,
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

    const activeStatusChanged =
      isActive !== undefined && isActive !== existingMember.isActive;

    const teamMember = await prisma.user.update({
      where: { id },
      data: {
        ...(name !== undefined && { name }),
        ...(email !== undefined && { email }),
        ...(isActive !== undefined && { isActive }),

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
        managerId: true,
        isActive: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    res.status(200).json({
      success: true,
      message:
        "Team member updated successfully. Existing sessions have been invalidated if their account status changed.",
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
