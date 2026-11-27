
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  Activity as ActivityIcon,
  CalendarDays,
  CheckCircle2,
  Clock,
  Eye,
  ListTodo,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  Trash2,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";

import {
  Activity,
  ActivityStatus,
  ActivityType,
} from "@/types/activity";

import {
  getAllActivities,
  deleteActivity,
} from "@/services/activity.service";

const statusStyles: Record<ActivityStatus, string> = {
  PENDING: "bg-amber-100 text-amber-800",
  COMPLETED: "bg-green-100 text-green-800",
  CANCELLED: "bg-red-100 text-red-800",
};

const typeLabels: Record<ActivityType, string> = {
  CALL: "Call",
  EMAIL: "Email",
  MEETING: "Meeting",
  TASK: "Task",
  NOTE: "Note",
};

const statusLabels: Record<ActivityStatus, string> = {
  PENDING: "Pending",
  COMPLETED: "Completed",
  CANCELLED: "Cancelled",
};

export default function ActivitiesContent() {
  const [activities, setActivities] = useState<Activity[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isDeleting, setIsDeleting] = useState<string | null>(null);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("ALL");
  const [statusFilter, setStatusFilter] = useState("ALL");

  const fetchActivities = useCallback(async () => {
    try {
      setIsLoading(true);
      setError("");

      const data = await getAllActivities();
      setActivities(data);
    } catch (err) {
      console.error("Failed to fetch activities:", err);
      setError("Unable to load activities. Please try again.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchActivities();
  }, [fetchActivities]);

  const filteredActivities = useMemo(() => {
    return activities.filter((activity) => {
      const searchTerm = search.toLowerCase();

      const matchesSearch =
        activity.title.toLowerCase().includes(searchTerm) ||
        (activity.description ?? "").toLowerCase().includes(searchTerm) ||
        activity.user.name.toLowerCase().includes(searchTerm) ||
        (activity.lead
          ? `${activity.lead.firstName} ${activity.lead.lastName}`
              .toLowerCase()
              .includes(searchTerm)
          : false) ||
        (activity.customer
          ? `${activity.customer.firstName} ${activity.customer.lastName}`
              .toLowerCase()
              .includes(searchTerm)
          : false) ||
        (activity.deal?.title ?? "").toLowerCase().includes(searchTerm);

      const matchesType =
        typeFilter === "ALL" || activity.type === typeFilter;

      const matchesStatus =
        statusFilter === "ALL" || activity.status === statusFilter;

      return matchesSearch && matchesType && matchesStatus;
    });
  }, [activities, search, typeFilter, statusFilter]);

  const stats = useMemo(() => ({
    total: activities.length,
    pending: activities.filter((a) => a.status === "PENDING").length,
    completed: activities.filter((a) => a.status === "COMPLETED").length,
    cancelled: activities.filter((a) => a.status === "CANCELLED").length,
  }), [activities]);

  const handleDelete = async (id: string) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this activity?"
    );

    if (!confirmed) return;

    try {
      setIsDeleting(id);
      await deleteActivity(id);

      setActivities((previous) =>
        previous.filter((activity) => activity.id !== id)
      );

      toast.success("Activity deleted successfully.");
    } catch (err) {
      console.error("Failed to delete activity:", err);
      toast.error("Failed to delete activity.");
    } finally {
      setIsDeleting(null);
    }
  };

  const formatDate = (date: string | null) => {
    if (!date) return "No due date";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  const getRelatedRecord = (activity: Activity) => {
    if (activity.customer) {
      return `Customer: ${activity.customer.firstName} ${activity.customer.lastName}`;
    }

    if (activity.lead) {
      return `Lead: ${activity.lead.firstName} ${activity.lead.lastName}`;
    }

    if (activity.deal) {
      return `Deal: ${activity.deal.title}`;
    }

    return "No linked record";
  };

  return (
    <div className="space-y-6">
      {/* Page heading */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-[#244B3C]">
            Activity Management
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Track calls, emails, meetings, tasks, and notes.
          </p>
        </div>

        <div className="flex gap-2">
          <button
            onClick={fetchActivities}
            disabled={isLoading}
            className="inline-flex items-center gap-2 rounded-lg border border-gray-200 px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50"
          >
            <RefreshCw
              size={16}
              className={isLoading ? "animate-spin" : ""}
            />
            Refresh
          </button>

          <Link
            href="/activities/new"
            className="inline-flex items-center gap-2 rounded-lg bg-[#244B3C] px-4 py-2.5 text-sm font-medium text-white hover:bg-[#527C61]"
          >
            <Plus size={18} />
            New Activity
          </Link>
        </div>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Total Activities"
          value={stats.total}
          icon={<ActivityIcon size={22} />}
          color="text-[#244B3C]"
          background="bg-[#E8F0E9]"
        />

        <StatCard
          title="Pending"
          value={stats.pending}
          icon={<Clock size={22} />}
          color="text-amber-700"
          background="bg-amber-100"
        />

        <StatCard
          title="Completed"
          value={stats.completed}
          icon={<CheckCircle2 size={22} />}
          color="text-green-700"
          background="bg-green-100"
        />

        <StatCard
          title="Cancelled"
          value={stats.cancelled}
          icon={<XCircle size={22} />}
          color="text-red-700"
          background="bg-red-100"
        />
      </div>

      {/* Filters */}
      <div className="rounded-xl border border-gray-200 bg-white p-4">
        <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
          <div className="relative">
            <Search
              size={18}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
            />
            <input
              type="text"
              placeholder="Search activities..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full rounded-lg border border-gray-200 py-2.5 pl-10 pr-3 text-sm outline-none focus:border-[#527C61] focus:ring-2 focus:ring-[#A8BDA5]"
            />
          </div>

          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="rounded-lg border border-gray-200 px-3 py-2.5 text-sm outline-none focus:border-[#527C61]"
          >
            <option value="ALL">All Activity Types</option>
            <option value="CALL">Call</option>
            <option value="EMAIL">Email</option>
            <option value="MEETING">Meeting</option>
            <option value="TASK">Task</option>
            <option value="NOTE">Note</option>
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-lg border border-gray-200 px-3 py-2.5 text-sm outline-none focus:border-[#527C61]"
          >
            <option value="ALL">All Statuses</option>
            <option value="PENDING">Pending</option>
            <option value="COMPLETED">Completed</option>
            <option value="CANCELLED">Cancelled</option>
          </select>
        </div>
      </div>

      {/* Activity table */}
      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white">
        <div className="flex items-center justify-between border-b border-gray-100 px-5 py-4">
          <div>
            <h2 className="font-semibold text-[#244B3C]">
              All Activities
            </h2>
            <p className="mt-1 text-xs text-gray-500">
              Showing {filteredActivities.length} of {activities.length} activities
            </p>
          </div>
          <ListTodo size={21} className="text-[#527C61]" />
        </div>

        {isLoading ? (
          <div className="flex flex-col items-center justify-center py-16">
            <RefreshCw size={28} className="animate-spin text-[#527C61]" />
            <p className="mt-3 text-sm text-gray-500">
              Loading activities...
            </p>
          </div>
        ) : error ? (
          <div className="py-12 text-center">
            <p className="text-sm text-red-600">{error}</p>
            <button
              onClick={fetchActivities}
              className="mt-3 rounded-lg bg-[#244B3C] px-4 py-2 text-sm text-white"
            >
              Try Again
            </button>
          </div>
        ) : filteredActivities.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16">
            <CalendarDays size={36} className="text-gray-300" />
            <p className="mt-3 font-medium text-gray-700">
              No activities found
            </p>
            <p className="mt-1 text-sm text-gray-500">
              Try changing your search or filters.
            </p>
            {activities.length === 0 && (
              <Link
                href="/activities/new"
                className="mt-4 rounded-lg bg-[#244B3C] px-4 py-2 text-sm text-white hover:bg-[#527C61]"
              >
                Create your first activity
              </Link>
            )}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-[#F7F4EA] text-xs uppercase text-gray-600">
                <tr>
                  <th className="px-5 py-3 font-semibold">Activity</th>
                  <th className="px-5 py-3 font-semibold">Type</th>
                  <th className="px-5 py-3 font-semibold">Related Record</th>
                  <th className="px-5 py-3 font-semibold">Assigned To</th>
                  <th className="px-5 py-3 font-semibold">Due Date</th>
                  <th className="px-5 py-3 font-semibold">Status</th>
                  <th className="px-5 py-3 text-right font-semibold">Actions</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-100">
                {filteredActivities.map((activity) => (
                  <tr key={activity.id} className="hover:bg-gray-50">
                    <td className="px-5 py-4">
                      <Link
                        href={`/activities/${activity.id}`}
                        className="font-medium text-[#244B3C] hover:underline"
                      >
                        {activity.title}
                      </Link>
                      {activity.description && (
                        <p className="mt-1 max-w-xs truncate text-xs text-gray-500">
                          {activity.description}
                        </p>
                      )}
                    </td>

                    <td className="px-5 py-4 text-gray-700">
                      {typeLabels[activity.type]}
                    </td>

                    <td className="px-5 py-4 text-gray-600">
                      {getRelatedRecord(activity)}
                    </td>

                    <td className="px-5 py-4 text-gray-700">
                      {activity.user.name}
                    </td>

                    <td className="whitespace-nowrap px-5 py-4 text-gray-600">
                      {formatDate(activity.dueDate)}
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-medium ${statusStyles[activity.status]}`}
                      >
                        {statusLabels[activity.status]}
                      </span>
                    </td>

                    <td className="px-5 py-4">
                      <div className="flex justify-end gap-2">
                        <Link
                          href={`/activities/${activity.id}`}
                          title="View activity"
                          className="rounded-lg p-2 text-gray-500 hover:bg-[#E8F0E9] hover:text-[#244B3C]"
                        >
                          <Eye size={17} />
                        </Link>

                        <Link
                          href={`/activities/${activity.id}/edit`}
                          title="Edit activity"
                          className="rounded-lg p-2 text-gray-500 hover:bg-[#E8F0E9] hover:text-[#244B3C]"
                        >
                          <Pencil size={17} />
                        </Link>

                        <button
                          onClick={() => handleDelete(activity.id)}
                          disabled={isDeleting === activity.id}
                          title="Delete activity"
                          className="rounded-lg p-2 text-red-500 hover:bg-red-50 disabled:opacity-50"
                        >
                          {isDeleting === activity.id ? (
                            <RefreshCw size={17} className="animate-spin" />
                          ) : (
                            <Trash2 size={17} />
                          )}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

function StatCard({
  title,
  value,
  icon,
  color,
  background,
}: {
  title: string;
  value: number;
  icon: React.ReactNode;
  color: string;
  background: string;
}) {
  return (
    <div className="rounded-xl border border-gray-200 bg-white p-5">
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-gray-500">{title}</p>
        <div className={`rounded-lg p-2.5 ${background} ${color}`}>
          {icon}
        </div>
      </div>
      <p className="mt-3 text-2xl font-bold text-[#244B3C]">
        {value}
      </p>
    </div>
  );
}
