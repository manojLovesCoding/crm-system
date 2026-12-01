
import { Request, Response } from "express";
import { prisma } from "../config/database.js";

export const getDashboardOverview = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({
        success: false,
        message: "Unauthorized.",
      });
      return;
    }

    const isAdmin = req.user.role === "ADMIN";

    let accessibleUserIds: string[] = [];

    if (!isAdmin) {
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
        res.status(401).json({
          success: false,
          message: "User account not found.",
        });
        return;
      }

      // Sub Sales Representatives see only their own records.
      if (currentUser.managerId !== null) {
        accessibleUserIds = [currentUser.id];
      } else {
        // Main Sales Representatives see their own records
        // and records belonging to their direct Sub Sales Representatives.
        const subordinates = await prisma.user.findMany({
          where: {
            managerId: currentUser.id,
            role: "SALES_REP",
          },
          select: {
            id: true,
          },
        });

        accessibleUserIds = [
          currentUser.id,
          ...subordinates.map((member) => member.id),
        ];
      }
    }

    // Admin sees all records.
    // Main Sales Representatives see their team's records.
    // Sub Sales Representatives see only their own records.
    const leadWhere = isAdmin
      ? {}
      : {
          assignedToId: {
            in: accessibleUserIds,
          },
        };

    const customerWhere = isAdmin
      ? {}
      : {
          assignedToId: {
            in: accessibleUserIds,
          },
        };

    const dealWhere = isAdmin
      ? {}
      : {
          assignedToId: {
            in: accessibleUserIds,
          },
        };

    const activityWhere = isAdmin
      ? {}
      : {
          userId: {
            in: accessibleUserIds,
          },
        };

    // Active pipeline excludes WON and LOST deals.
    const activeDealWhere = {
      ...dealWhere,
      stage: {
        notIn: ["WON", "LOST"] as ("WON" | "LOST")[],
      },
    };

    const [
      totalLeads,
      totalCustomers,
      activeDeals,
      pipelineValue,
      leadsByStatus,
      recentActivities,
    ] = await Promise.all([
      prisma.lead.count({
        where: leadWhere,
      }),

      prisma.customer.count({
        where: customerWhere,
      }),

      prisma.deal.count({
        where: activeDealWhere,
      }),

      prisma.deal.aggregate({
        where: activeDealWhere,
        _sum: {
          amount: true,
        },
      }),

      prisma.lead.groupBy({
        by: ["status"],
        where: leadWhere,
        _count: {
          _all: true,
        },
      }),

      prisma.activity.findMany({
        where: activityWhere,
        orderBy: {
          createdAt: "desc",
        },
        take: 5,
        select: {
          id: true,
          type: true,
          title: true,
          status: true,
          dueDate: true,
          createdAt: true,
          user: {
            select: {
              id: true,
              name: true,
            },
          },
          lead: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
            },
          },
          customer: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
            },
          },
          deal: {
            select: {
              id: true,
              title: true,
            },
          },
        },
      }),
    ]);

    const leadStatusSummary = {
      NEW: 0,
      CONTACTED: 0,
      QUALIFIED: 0,
      UNQUALIFIED: 0,
      CONVERTED: 0,
    };

    leadsByStatus.forEach((item) => {
      leadStatusSummary[item.status] = item._count._all;
    });

    res.status(200).json({
      success: true,
      message: "Dashboard overview fetched successfully.",
      data: {
        summary: {
          totalLeads,
          totalCustomers,
          activeDeals,
          pipelineValue: Number(
            pipelineValue._sum?.amount ?? 0
          ),
        },
        leadsByStatus: leadStatusSummary,
        recentActivities,
      },
    });
  } catch (error) {
    console.error("Dashboard overview error:", error);

    res.status(500).json({
      success: false,
      message:
        "Something went wrong while fetching dashboard data.",
    });
  }
};
