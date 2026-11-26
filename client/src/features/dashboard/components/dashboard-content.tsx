
"use client";

import { useEffect, useState } from "react";
import {
  Users,
  UserRoundCheck,
  Handshake,
  IndianRupee,
  Phone,
  Mail,
  CalendarDays,
  CheckSquare,
  StickyNote,
  AlertCircle,
  RefreshCw,
  TrendingUp,
} from "lucide-react";

import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

import {
  getDashboardOverview,
  type DashboardOverview,
  type ActivityType,
  type LeadStatus,
} from "@/services/dashboard.service";

const statusColors: Record<LeadStatus, string> = {
  NEW: "#527C61",
  CONTACTED: "#D6A45D",
  QUALIFIED: "#244B3C",
  UNQUALIFIED: "#D97757",
  CONVERTED: "#A8BDA5",
};

const statusLabels: Record<LeadStatus, string> = {
  NEW: "New",
  CONTACTED: "Contacted",
  QUALIFIED: "Qualified",
  UNQUALIFIED: "Unqualified",
  CONVERTED: "Converted",
};

const activityIcons: Record<ActivityType, typeof Phone> = {
  CALL: Phone,
  EMAIL: Mail,
  MEETING: CalendarDays,
  TASK: CheckSquare,
  NOTE: StickyNote,
};

const formatCurrency = (amount: number) => {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);
};

const formatDate = (date: string) => {
  return new Date(date).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

const formatLabel = (value: string) => {
  return value.charAt(0) + value.slice(1).toLowerCase();
};

export default function DashboardContent() {
  const [dashboard, setDashboard] =
    useState<DashboardOverview | null>(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchDashboard = async () => {
    try {
      setLoading(true);
      setError("");

      const data = await getDashboardOverview();
      setDashboard(data);
    } catch (err) {
      console.error("Dashboard fetch error:", err);
      setError(
        "Unable to load dashboard data. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void fetchDashboard();
  }, []);

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="h-10 w-10 animate-spin rounded-full border-4 border-[#A8BDA5] border-t-[#244B3C]" />
          <p className="text-sm text-gray-500">
            Loading your dashboard...
          </p>
        </div>
      </div>
    );
  }

  if (error || !dashboard) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center gap-4">
        <AlertCircle className="h-12 w-12 text-red-500" />

        <p className="text-center text-gray-600">
          {error || "Dashboard data is unavailable."}
        </p>

        <button
          onClick={fetchDashboard}
          className="flex items-center gap-2 rounded-lg bg-[#244B3C] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#527C61]"
        >
          <RefreshCw size={16} />
          Try Again
        </button>
      </div>
    );
  }

  const { summary, leadsByStatus, recentActivities } = dashboard;

  const summaryCards = [
    {
      title: "Total Leads",
      value: summary.totalLeads.toLocaleString("en-IN"),
      icon: Users,
      description: "Leads in your pipeline",
      iconBg: "bg-[#E7EFE8]",
      iconColor: "text-[#244B3C]",
    },
    {
      title: "Total Customers",
      value: summary.totalCustomers.toLocaleString("en-IN"),
      icon: UserRoundCheck,
      description: "Your customer base",
      iconBg: "bg-[#F5EBDD]",
      iconColor: "text-[#B17B32]",
    },
    {
      title: "Active Deals",
      value: summary.activeDeals.toLocaleString("en-IN"),
      icon: Handshake,
      description: "Ongoing opportunities",
      iconBg: "bg-[#E9ECE5]",
      iconColor: "text-[#527C61]",
    },
    {
      title: "Pipeline Value",
      value: formatCurrency(summary.pipelineValue),
      icon: IndianRupee,
      description: "Value of active deals",
      iconBg: "bg-[#F3E9E5]",
      iconColor: "text-[#B56C4C]",
    },
  ];

  const leadChartData = Object.entries(leadsByStatus)
    .map(([status, count]) => ({
      name: statusLabels[status as LeadStatus],
      value: count,
      color: statusColors[status as LeadStatus],
    }))
    .filter((item) => item.value > 0);

  const totalChartLeads = leadChartData.reduce(
    (total, item) => total + item.value,
    0
  );

  return (
    <div className="space-y-7">
      {/* Page heading */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm font-medium text-[#527C61]">
            OVERVIEW
          </p>

          <h1 className="mt-1 text-2xl font-bold tracking-tight text-[#244B3C] sm:text-3xl">
            Dashboard
          </h1>

          <p className="mt-1 text-sm text-gray-500">
            Here's what's happening with your CRM today.
          </p>
        </div>

        <button
          onClick={fetchDashboard}
          className="flex w-fit items-center gap-2 rounded-lg border border-gray-200 bg-white px-4 py-2.5 text-sm font-medium text-gray-600 transition hover:bg-gray-50"
        >
          <RefreshCw size={15} />
          Refresh
        </button>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {summaryCards.map((card) => {
          const Icon = card.icon;

          return (
            <div
              key={card.title}
              className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
            >
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-gray-500">
                  {card.title}
                </p>

                <div className={`rounded-xl p-3 ${card.iconBg}`}>
                  <Icon className={`h-5 w-5 ${card.iconColor}`} />
                </div>
              </div>

              <h2 className="mt-4 text-2xl font-bold text-[#244B3C]">
                {card.value}
              </h2>

              <p className="mt-1 text-xs text-gray-400">
                {card.description}
              </p>
            </div>
          );
        })}
      </div>

      {/* Charts and activities */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-3">
        {/* Lead status chart */}
        <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm xl:col-span-1">
          <div className="mb-5">
            <h2 className="font-semibold text-[#244B3C]">
              Lead Overview
            </h2>

            <p className="mt-1 text-xs text-gray-400">
              Distribution of leads by status
            </p>
          </div>

          {totalChartLeads === 0 ? (
            <div className="flex h-56 items-center justify-center text-sm text-gray-400">
              No lead data available yet.
            </div>
          ) : (
            <>
              <div className="relative h-56">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={leadChartData}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      innerRadius={58}
                      outerRadius={85}
                      paddingAngle={3}
                      stroke="none"
                    >
                      {leadChartData.map((entry) => (
                        <Cell
                          key={entry.name}
                          fill={entry.color}
                        />
                      ))}
                    </Pie>

                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>

                <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                  <span className="text-3xl font-bold text-[#244B3C]">
                    {totalChartLeads}
                  </span>

                  <span className="text-xs text-gray-400">
                    Total Leads
                  </span>
                </div>
              </div>

              <div className="mt-4 grid grid-cols-2 gap-3">
                {leadChartData.map((item) => (
                  <div
                    key={item.name}
                    className="flex items-center gap-2"
                  >
                    <span
                      className="h-2.5 w-2.5 shrink-0 rounded-full"
                      style={{ backgroundColor: item.color }}
                    />

                    <span className="text-xs text-gray-500">
                      {item.name}
                    </span>

                    <span className="ml-auto text-xs font-semibold text-gray-700">
                      {item.value}
                    </span>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>

        {/* Recent activities */}
        <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm xl:col-span-2">
          <div className="mb-5 flex items-center justify-between">
            <div>
              <h2 className="font-semibold text-[#244B3C]">
                Recent Activities
              </h2>

              <p className="mt-1 text-xs text-gray-400">
                Latest updates from your CRM
              </p>
            </div>

            <TrendingUp className="h-5 w-5 text-[#527C61]" />
          </div>

          {recentActivities.length === 0 ? (
            <div className="flex min-h-56 flex-col items-center justify-center gap-2 text-center">
              <CalendarDays className="h-9 w-9 text-[#A8BDA5]" />

              <p className="text-sm font-medium text-gray-600">
                No activities yet
              </p>

              <p className="text-xs text-gray-400">
                Your latest activities will appear here.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-gray-100">
              {recentActivities.map((activity) => {
                const Icon = activityIcons[activity.type];

                const relatedName = activity.lead
                  ? `${activity.lead.firstName} ${activity.lead.lastName}`
                  : activity.customer
                    ? `${activity.customer.firstName} ${activity.customer.lastName}`
                    : activity.deal?.title;

                return (
                  <div
                    key={activity.id}
                    className="flex items-start gap-3 py-4 first:pt-0 last:pb-0"
                  >
                    <div className="rounded-lg bg-[#E7EFE8] p-2.5">
                      <Icon className="h-4 w-4 text-[#244B3C]" />
                    </div>

                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-gray-800">
                        {activity.title}
                      </p>

                      <p className="mt-1 text-xs text-gray-500">
                        {formatLabel(activity.type)}
                        {relatedName ? ` · ${relatedName}` : ""}
                      </p>

                      <p className="mt-1 text-xs text-gray-400">
                        {activity.user.name} ·{" "}
                        {formatDate(activity.createdAt)}
                      </p>
                    </div>

                    <span
                      className={`shrink-0 rounded-full px-2.5 py-1 text-[10px] font-semibold ${
                        activity.status === "COMPLETED"
                          ? "bg-green-50 text-green-700"
                          : activity.status === "CANCELLED"
                            ? "bg-red-50 text-red-600"
                            : "bg-amber-50 text-amber-700"
                      }`}
                    >
                      {formatLabel(activity.status)}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
