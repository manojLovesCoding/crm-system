
import { Request, Response } from "express";
import { prisma } from "../config/database.js";

export const getReportOverview = async (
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

    const dealWhere = isAdmin
      ? {}
      : { assignedToId: req.user.userId };

    const leadWhere = isAdmin
      ? {}
      : { assignedToId: req.user.userId };

    const customerWhere = isAdmin
      ? {}
      : { assignedToId: req.user.userId };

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


export const getLeadReport = async (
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

    const leadWhere = isAdmin
      ? {}
      : { assignedToId: req.user.userId };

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


export const getDealReport = async (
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

    const dealWhere = isAdmin
      ? {}
      : { assignedToId: req.user.userId };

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


export const getActivityReport = async (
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

    const activityWhere = isAdmin
      ? {}
      : { userId: req.user.userId };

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


export const getPerformanceReport = async (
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

    // Only Admin can view team performance.
    if (req.user.role !== "ADMIN") {
      res.status(403).json({
        success: false,
        message: "Only administrators can access performance reports.",
      });
      return;
    }

    const salesReps = await prisma.user.findMany({
      where: {
        role: "SALES_REP",
        isActive: true,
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


