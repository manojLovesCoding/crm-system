
"use client";

import { useCallback, useEffect, useState } from "react";
import {
  Activity,
  BarChart3,
  BriefcaseBusiness,
  DollarSign,
  Loader2,
  RefreshCw,
  Target,
  Users,
} from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { toast } from "sonner";

import { useAuth } from "@/features/auth/context/auth-context";

import {
  getReportOverview,
  getLeadReport,
  getDealReport,
  getActivityReport,
  getPerformanceReport,
} from "@/services/report.service";

import type {
  ReportOverview,
  LeadReport,
  DealReport,
  ActivityReport,
  PerformanceReport,
} from "@/types/report";

const COLORS = [
  "#244B3C",
  "#527C61",
  "#A8BDA5",
  "#D6A45D",
  "#E6B980",
  "#829B84",
];

const formatCurrency = (value: number) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(value);

const formatLabel = (value: string) =>
  value
    .toLowerCase()
    .replace(/_/g, " ")
    .replace(/\b\w/g, (letter) => letter.toUpperCase());

export default function ReportsContent() {
  const { user } = useAuth();
  const isAdmin = user?.role === "ADMIN";

  const [overview, setOverview] = useState<ReportOverview | null>(null);
  const [leadReport, setLeadReport] = useState<LeadReport | null>(null);
  const [dealReport, setDealReport] = useState<DealReport | null>(null);
  const [activityReport, setActivityReport] =
    useState<ActivityReport | null>(null);
  const [performanceReport, setPerformanceReport] =
    useState<PerformanceReport | null>(null);

  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchReports = useCallback(async () => {
    try {
      setIsLoading(true);
      setError("");

      const [
        overviewData,
        leadsData,
        dealsData,
        activitiesData,
      ] = await Promise.all([
        getReportOverview(),
        getLeadReport(),
        getDealReport(),
        getActivityReport(),
      ]);

      let performanceData: PerformanceReport | null = null;

      if (isAdmin) {
        performanceData = await getPerformanceReport();
      }

      setOverview(overviewData);
      setLeadReport(leadsData);
      setDealReport(dealsData);
      setActivityReport(activitiesData);
      setPerformanceReport(performanceData);
    } catch (err) {
      console.error("Reports loading error:", err);
      setError("Unable to load reports. Please try again.");
      toast.error("Failed to load reports.");
    } finally {
      setIsLoading(false);
    }
  }, [isAdmin]);

  useEffect(() => {
    void fetchReports();
  }, [fetchReports]);

  if (isLoading) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <Loader2 size={36} className="animate-spin text-[#244B3C]" />
      </div>
    );
  }

  if (
    error ||
    !overview ||
    !leadReport ||
    !dealReport ||
    !activityReport ||
    (isAdmin && !performanceReport)
  ) {
    return (
      <div className="rounded-xl border border-gray-200 bg-white p-10 text-center">
        <BarChart3 size={40} className="mx-auto text-gray-400" />
        <h2 className="mt-3 font-semibold text-gray-800">
          Unable to load reports
        </h2>
        <p className="mt-1 text-sm text-gray-500">{error}</p>
        <button
          onClick={fetchReports}
          className="mt-5 inline-flex items-center gap-2 rounded-lg bg-[#244B3C] px-4 py-2 text-sm font-medium text-white hover:bg-[#527C61]"
        >
          <RefreshCw size={16} />
          Retry
        </button>
      </div>
    );
  }

  const summaryCards = [
    {
      title: "Total Leads",
      value: overview.totalLeads.toLocaleString("en-IN"),
      icon: Target,
      description: "All assigned leads",
    },
    {
      title: "Total Customers",
      value: overview.totalCustomers.toLocaleString("en-IN"),
      icon: Users,
      description: "Registered customers",
    },
    {
      title: "Total Deals",
      value: overview.totalDeals.toLocaleString("en-IN"),
      icon: BriefcaseBusiness,
      description: `${overview.wonDeals} won deals`,
    },
    {
      title: "Total Revenue",
      value: formatCurrency(overview.totalRevenue),
      icon: DollarSign,
      description: "Revenue from won deals",
    },
    {
      title: "Pipeline Value",
      value: formatCurrency(overview.pipelineValue),
      icon: BarChart3,
      description: `${overview.activeDeals} active deals`,
    },
  ];

  const leadStatusData = Object.entries(leadReport.leadsByStatus).map(
    ([name, value]) => ({
      name: formatLabel(name),
      value,
    })
  );

  const leadSourceData = leadReport.leadsBySource.map((item) => ({
    name: item.source,
    count: item.count,
  }));

  const dealStageData = Object.entries(dealReport.dealsByStage).map(
    ([name, details]) => ({
      name: formatLabel(name),
      count: details.count,
      amount: details.amount,
    })
  );

  const activityTypeData = Object.entries(
    activityReport.activitiesByType
  ).map(([name, value]) => ({
    name: formatLabel(name),
    value,
  }));

  const activityStatusData = Object.entries(
    activityReport.activitiesByStatus
  ).map(([name, value]) => ({
    name: formatLabel(name),
    value,
  }));

  return (
    <div className="space-y-6">
      {/* Page heading */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-[#244B3C]">
            Reports & Analytics
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Monitor sales performance and business activities.
          </p>
        </div>

        <button
          onClick={fetchReports}
          className="inline-flex items-center justify-center gap-2 rounded-lg border border-gray-200 bg-white px-4 py-2.5 text-sm font-medium text-[#244B3C] hover:bg-[#F7F4EA]"
        >
          <RefreshCw size={16} />
          Refresh Reports
        </button>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">
        {summaryCards.map((card) => {
          const Icon = card.icon;

          return (
            <div
              key={card.title}
              className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm"
            >
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-gray-500">
                  {card.title}
                </p>
                <div className="rounded-lg bg-[#E8F0E9] p-2 text-[#244B3C]">
                  <Icon size={19} />
                </div>
              </div>

              <p className="mt-4 text-2xl font-bold text-[#244B3C]">
                {card.value}
              </p>

              <p className="mt-1 text-xs text-gray-500">
                {card.description}
              </p>
            </div>
          );
        })}
      </div>

      {/* Lead reports */}
      <section className="space-y-4">
        <div>
          <h2 className="text-lg font-semibold text-[#244B3C]">
            Lead Analytics
          </h2>
          <p className="text-sm text-gray-500">
            Lead distribution by status and source.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
          <ChartCard title="Leads by Status">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={leadStatusData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  outerRadius={105}
                  label
                >
                  {leadStatusData.map((entry, index) => (
                    <Cell
                      key={entry.name}
                      fill={COLORS[index % COLORS.length]}
                    />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </ChartCard>

          <ChartCard title="Leads by Source">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={leadSourceData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis allowDecimals={false} />
                <Tooltip />
                <Legend />
                <Bar dataKey="count" name="Leads" fill="#244B3C" />
              </BarChart>
            </ResponsiveContainer>
          </ChartCard>
        </div>
      </section>

      {/* Deal reports */}
      <section className="space-y-4">
        <div>
          <h2 className="text-lg font-semibold text-[#244B3C]">
            Deal Analytics
          </h2>
          <p className="text-sm text-gray-500">
            Deal distribution and value across sales stages.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
          <ChartCard title="Deals by Stage">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={dealStageData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis allowDecimals={false} />
                <Tooltip />
                <Legend />
                <Bar dataKey="count" name="Deals" fill="#527C61" />
              </BarChart>
            </ResponsiveContainer>
          </ChartCard>

          <ChartCard title="Deal Value by Stage">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={dealStageData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip
                  formatter={(value) => formatCurrency(Number(value))}
                />
                <Legend />
                <Bar
                  dataKey="amount"
                  name="Deal Value"
                  fill="#D6A45D"
                />
              </BarChart>
            </ResponsiveContainer>
          </ChartCard>
        </div>
      </section>

      {/* Activity reports */}
      <section className="space-y-4">
        <div>
          <h2 className="text-lg font-semibold text-[#244B3C]">
            Activity Analytics
          </h2>
          <p className="text-sm text-gray-500">
            Overview of team activities and their completion status.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
          <ChartCard title="Activities by Type">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={activityTypeData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  outerRadius={105}
                  label
                >
                  {activityTypeData.map((entry, index) => (
                    <Cell
                      key={entry.name}
                      fill={COLORS[index % COLORS.length]}
                    />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </ChartCard>

          <ChartCard title="Activities by Status">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={activityStatusData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis allowDecimals={false} />
                <Tooltip />
                <Legend />
                <Bar dataKey="value" name="Activities" fill="#527C61" />
              </BarChart>
            </ResponsiveContainer>
          </ChartCard>
        </div>
      </section>

      {/* Deal summary */}
      <section className="rounded-xl border border-gray-200 bg-white p-6">
        <h2 className="text-lg font-semibold text-[#244B3C]">
          Deal Summary
        </h2>

        <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <SummaryMetric
            label="Total Deal Value"
            value={formatCurrency(dealReport.totalDealValue)}
          />
          <SummaryMetric
            label="Average Deal Value"
            value={formatCurrency(dealReport.averageDealValue)}
          />
          <SummaryMetric
            label="Won Deals"
            value={overview.wonDeals.toString()}
          />
        </div>
      </section>

      {/* Admin-only Performance report */}
      {isAdmin && performanceReport && (
        <section className="space-y-4">
          <div>
            <h2 className="text-lg font-semibold text-[#244B3C]">
              Sales Representative Performance
            </h2>
            <p className="text-sm text-gray-500">
              Individual performance across assigned CRM records.
            </p>
          </div>

          <div className="overflow-hidden rounded-xl border border-gray-200 bg-white">
            {performanceReport.performance.length === 0 ? (
              <div className="p-10 text-center">
                <Activity size={36} className="mx-auto text-gray-400" />
                <p className="mt-3 text-sm text-gray-500">
                  No active sales representatives found.
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-[#F7F4EA] text-xs uppercase text-gray-600">
                    <tr>
                      <th className="px-5 py-4">Sales Representative</th>
                      <th className="px-5 py-4">Leads</th>
                      <th className="px-5 py-4">Customers</th>
                      <th className="px-5 py-4">Deals</th>
                      <th className="px-5 py-4">Won</th>
                      <th className="px-5 py-4">Activities</th>
                      <th className="px-5 py-4">Revenue</th>
                      <th className="px-5 py-4">Pipeline</th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-gray-100">
                    {performanceReport.performance.map((person) => (
                      <tr
                        key={person.user.id}
                        className="hover:bg-gray-50"
                      >
                        <td className="px-5 py-4">
                          <p className="font-medium text-gray-800">
                            {person.user.name}
                          </p>
                          <p className="text-xs text-gray-500">
                            {person.user.email}
                          </p>
                        </td>
                        <td className="px-5 py-4">{person.totalLeads}</td>
                        <td className="px-5 py-4">{person.totalCustomers}</td>
                        <td className="px-5 py-4">{person.totalDeals}</td>
                        <td className="px-5 py-4">{person.wonDeals}</td>
                        <td className="px-5 py-4">
                          {person.totalActivities}
                        </td>
                        <td className="whitespace-nowrap px-5 py-4 font-medium text-[#244B3C]">
                          {formatCurrency(person.totalRevenue)}
                        </td>
                        <td className="whitespace-nowrap px-5 py-4">
                          {formatCurrency(person.pipelineValue)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </section>
      )}
    </div>
  );
}

function ChartCard({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
      <h3 className="mb-4 font-semibold text-[#244B3C]">{title}</h3>
      <div className="h-[300px] w-full">{children}</div>
    </div>
  );
}

function SummaryMetric({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div className="rounded-lg bg-[#F7F4EA] p-4">
      <p className="text-sm text-gray-500">{label}</p>
      <p className="mt-2 text-xl font-bold text-[#244B3C]">{value}</p>
    </div>
  );
}
