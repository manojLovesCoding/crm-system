
import { Request, Response } from "express";
import { prisma } from "../config/database.js";

type ReportAccess = {
  isAdmin: boolean;
  userIds: string[];
};

// Determine which Sales Representatives' data the current user can access.
const getReportAccess = async (
  req: Request
): Promise<ReportAccess | null> => {
  if (!req.user) {
    return null;
  }

  if (req.user.role === "ADMIN") {
    return {
      isAdmin: true,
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

  // Sub Sales Representatives can access only their own reports.
  if (currentUser.managerId !== null) {
    return {
      isAdmin: false,
      userIds: [currentUser.id],
    };
  }

  // Main Sales Representatives can access their own reports
  // and reports belonging to their direct Sub Sales Representatives.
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
    userIds: [
      currentUser.id,
      ...subordinates.map((member) => member.id),
    ],
  };
};

// REPORT OVERVIEW
export const getReportOverview = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const access = await getReportAccess(req);

    if (!access) {
      res.status(401).json({
        success: false,
        message: "Unauthorized.",
      });
      return;
    }

    const dealWhere = access.isAdmin
      ? {}
      : {
          assignedToId: {
            in: access.userIds,
          },
        };

    const leadWhere = access.isAdmin
      ? {}
      : {
          assignedToId: {
            in: access.userIds,
          },
        };

    const customerWhere = access.isAdmin
      ? {}
      : {
          assignedToId: {
            in: access.userIds,
          },
        };

    const [
      totalLeads,
      totalCustomers,
      totalDeals,
      wonDeals,
      lostDeals,
      activeDeals,
      totalRevenue,
      pipelineValue,
    ] = await Promise.all([
      prisma.lead.count({
        where: leadWhere,
      }),

      prisma.customer.count({
        where: customerWhere,
      }),

      prisma.deal.count({
        where: dealWhere,
      }),

      prisma.deal.count({
        where: {
          ...dealWhere,
          stage: "WON",
        },
      }),

      prisma.deal.count({
        where: {
          ...dealWhere,
          stage: "LOST",
        },
      }),

      prisma.deal.count({
        where: {
          ...dealWhere,
          stage: {
            notIn: ["WON", "LOST"],
          },
        },
      }),

      prisma.deal.aggregate({
        where: {
          ...dealWhere,
          stage: "WON",
        },
        _sum: {
          amount: true,
        },
      }),

      prisma.deal.aggregate({
        where: {
          ...dealWhere,
          stage: {
            notIn: ["WON", "LOST"],
          },
        },
        _sum: {
          amount: true,
        },
      }),
    ]);

    res.status(200).json({
      success: true,
      message: "Report overview fetched successfully.",
      data: {
        summary: {
          totalLeads,
          totalCustomers,
          totalDeals,
          wonDeals,
          lostDeals,
          activeDeals,
          totalRevenue: Number(totalRevenue._sum.amount ?? 0),
          pipelineValue: Number(pipelineValue._sum.amount ?? 0),
        },
      },
    });
  } catch (error) {
    console.error("Report overview error:", error);

    res.status(500).json({
      success: false,
      message: "Something went wrong while fetching report overview.",
    });
  }
};

// LEAD REPORT
export const getLeadReport = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const access = await getReportAccess(req);

    if (!access) {
      res.status(401).json({
        success: false,
        message: "Unauthorized.",
      });
      return;
    }

    const leadWhere = access.isAdmin
      ? {}
      : {
          assignedToId: {
            in: access.userIds,
          },
        };

    const [
      totalLeads,
      leadsByStatus,
      leadsBySource,
    ] = await Promise.all([
      prisma.lead.count({
        where: leadWhere,
      }),

      prisma.lead.groupBy({
        by: ["status"],
        where: leadWhere,
        _count: {
          _all: true,
        },
      }),

      prisma.lead.groupBy({
        by: ["source"],
        where: leadWhere,
        _count: {
          _all: true,
        },
      }),
    ]);

    const statusSummary = {
      NEW: 0,
      CONTACTED: 0,
      QUALIFIED: 0,
      UNQUALIFIED: 0,
      CONVERTED: 0,
    };

    leadsByStatus.forEach((item) => {
      statusSummary[item.status] = item._count._all;
    });

    const sourceSummary = leadsBySource.map((item) => ({
      source: item.source || "Unknown",
      count: item._count._all,
    }));

    res.status(200).json({
      success: true,
      message: "Lead report fetched successfully.",
      data: {
        totalLeads,
        leadsByStatus: statusSummary,
        leadsBySource: sourceSummary,
      },
    });
  } catch (error) {
    console.error("Lead report error:", error);

    res.status(500).json({
      success: false,
      message: "Something went wrong while fetching lead report.",
    });
  }
};

// DEAL REPORT
export const getDealReport = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const access = await getReportAccess(req);

    if (!access) {
      res.status(401).json({
        success: false,
        message: "Unauthorized.",
      });
      return;
    }

    const dealWhere = access.isAdmin
      ? {}
      : {
          assignedToId: {
            in: access.userIds,
          },
        };

    const [
      totalDeals,
      dealsByStage,
      dealAmounts,
    ] = await Promise.all([
      prisma.deal.count({
        where: dealWhere,
      }),

      prisma.deal.groupBy({
        by: ["stage"],
        where: dealWhere,
        _count: {
          _all: true,
        },
        _sum: {
          amount: true,
        },
      }),

      prisma.deal.aggregate({
        where: dealWhere,
        _sum: {
          amount: true,
        },
        _avg: {
          amount: true,
        },
      }),
    ]);

    const stageSummary = {
      PROSPECTING: { count: 0, amount: 0 },
      QUALIFICATION: { count: 0, amount: 0 },
      PROPOSAL: { count: 0, amount: 0 },
      NEGOTIATION: { count: 0, amount: 0 },
      WON: { count: 0, amount: 0 },
      LOST: { count: 0, amount: 0 },
    };

    dealsByStage.forEach((item) => {
      stageSummary[item.stage] = {
        count: item._count._all,
        amount: Number(item._sum.amount ?? 0),
      };
    });

    res.status(200).json({
      success: true,
      message: "Deal report fetched successfully.",
      data: {
        totalDeals,
        dealsByStage: stageSummary,
        totalDealValue: Number(dealAmounts._sum.amount ?? 0),
        averageDealValue: Number(dealAmounts._avg.amount ?? 0),
      },
    });
  } catch (error) {
    console.error("Deal report error:", error);

    res.status(500).json({
      success: false,
      message: "Something went wrong while fetching deal report.",
    });
  }
};

// ACTIVITY REPORT
export const getActivityReport = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const access = await getReportAccess(req);

    if (!access) {
      res.status(401).json({
        success: false,
        message: "Unauthorized.",
      });
      return;
    }

    const activityWhere = access.isAdmin
      ? {}
      : {
          userId: {
            in: access.userIds,
          },
        };

    const [
      totalActivities,
      activitiesByType,
      activitiesByStatus,
    ] = await Promise.all([
      prisma.activity.count({
        where: activityWhere,
      }),

      prisma.activity.groupBy({
        by: ["type"],
        where: activityWhere,
        _count: {
          _all: true,
        },
      }),

      prisma.activity.groupBy({
        by: ["status"],
        where: activityWhere,
        _count: {
          _all: true,
        },
      }),
    ]);

    const typeSummary = {
      CALL: 0,
      EMAIL: 0,
      MEETING: 0,
      TASK: 0,
      NOTE: 0,
    };

    const statusSummary = {
      PENDING: 0,
      COMPLETED: 0,
      CANCELLED: 0,
    };

    activitiesByType.forEach((item) => {
      typeSummary[item.type] = item._count._all;
    });

    activitiesByStatus.forEach((item) => {
      statusSummary[item.status] = item._count._all;
    });

    res.status(200).json({
      success: true,
      message: "Activity report fetched successfully.",
      data: {
        totalActivities,
        activitiesByType: typeSummary,
        activitiesByStatus: statusSummary,
      },
    });
  } catch (error) {
    console.error("Activity report error:", error);

    res.status(500).json({
      success: false,
      message: "Something went wrong while fetching activity report.",
    });
  }
};

// SALES REPRESENTATIVE PERFORMANCE REPORT
export const getPerformanceReport = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const access = await getReportAccess(req);

    if (!access) {
      res.status(401).json({
        success: false,
        message: "Unauthorized.",
      });
      return;
    }

    // Admin sees all active Sales Representatives.
    // Main Sales Representatives see themselves and their direct Sub Sales Representatives.
    // Sub Sales Representatives see only themselves.
    const salesReps = await prisma.user.findMany({
      where: {
        role: "SALES_REP",
        isActive: true,
        ...(access.isAdmin
          ? {}
          : {
              id: {
                in: access.userIds,
              },
            }),
      },
      select: {
        id: true,
        name: true,
        email: true,
      },
      orderBy: {
        name: "asc",
      },
    });

    const performance = await Promise.all(
      salesReps.map(async (salesRep) => {
        const [
          totalLeads,
          totalCustomers,
          totalDeals,
          wonDeals,
          totalActivities,
          revenue,
          pipeline,
        ] = await Promise.all([
          prisma.lead.count({
            where: {
              assignedToId: salesRep.id,
            },
          }),

          prisma.customer.count({
            where: {
              assignedToId: salesRep.id,
            },
          }),

          prisma.deal.count({
            where: {
              assignedToId: salesRep.id,
            },
          }),

          prisma.deal.count({
            where: {
              assignedToId: salesRep.id,
              stage: "WON",
            },
          }),

          prisma.activity.count({
            where: {
              userId: salesRep.id,
            },
          }),

          prisma.deal.aggregate({
            where: {
              assignedToId: salesRep.id,
              stage: "WON",
            },
            _sum: {
              amount: true,
            },
          }),

          prisma.deal.aggregate({
            where: {
              assignedToId: salesRep.id,
              stage: {
                notIn: ["WON", "LOST"],
              },
            },
            _sum: {
              amount: true,
            },
          }),
        ]);

        return {
          user: salesRep,
          totalLeads,
          totalCustomers,
          totalDeals,
          wonDeals,
          totalActivities,
          totalRevenue: Number(revenue._sum.amount ?? 0),
          pipelineValue: Number(pipeline._sum.amount ?? 0),
        };
      })
    );

    res.status(200).json({
      success: true,
      message: "Performance report fetched successfully.",
      data: {
        performance,
      },
    });
  } catch (error) {
    console.error("Performance report error:", error);

    res.status(500).json({
      success: false,
      message: "Something went wrong while fetching performance report.",
    });
  }
};
