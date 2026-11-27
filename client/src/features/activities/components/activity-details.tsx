
"use client";

import { useCallback, useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  CalendarDays,
  CheckCircle2,
  Clock,
  Loader2,
  Pencil,
  Trash2,
  User,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";

import { Activity, ActivityStatus, ActivityType } from "@/types/activity";
import {
  getActivityById,
  deleteActivity,
} from "@/services/activity.service";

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

const statusStyles: Record<ActivityStatus, string> = {
  PENDING: "bg-amber-100 text-amber-800",
  COMPLETED: "bg-green-100 text-green-800",
  CANCELLED: "bg-red-100 text-red-800",
};

export default function ActivityDetails() {
  const params = useParams();
  const router = useRouter();

  const id = typeof params.id === "string" ? params.id : "";

  const [activity, setActivity] = useState<Activity | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isDeleting, setIsDeleting] = useState(false);
  const [error, setError] = useState("");

  const fetchActivity = useCallback(async () => {
    if (!id) return;

    try {
      setIsLoading(true);
      setError("");

      const data = await getActivityById(id);
      setActivity(data);
    } catch (err) {
      console.error("Failed to fetch activity:", err);
      setError("Unable to load activity details.");
    } finally {
      setIsLoading(false);
    }
  }, [id]);

  useEffect(() => {
    void fetchActivity();
  }, [fetchActivity]);

  const handleDelete = async () => {
    if (!activity) return;

    const confirmed = window.confirm(
      "Are you sure you want to delete this activity?"
    );

    if (!confirmed) return;

    try {
      setIsDeleting(true);

      await deleteActivity(activity.id);

      toast.success("Activity deleted successfully.");
      router.push("/activities");
      router.refresh();
    } catch (err) {
      console.error("Failed to delete activity:", err);
      toast.error("Failed to delete activity.");
      setIsDeleting(false);
    }
  };

  const formatDate = (date: string | null) => {
    if (!date) return "Not specified";

    return new Date(date).toLocaleString("en-IN", {
      day: "numeric",
      month: "long",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  if (isLoading) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <Loader2 size={32} className="animate-spin text-[#244B3C]" />
      </div>
    );
  }

  if (error || !activity) {
    return (
      <div className="rounded-xl border border-gray-200 bg-white p-10 text-center">
        <XCircle size={40} className="mx-auto text-red-400" />
        <h2 className="mt-3 font-semibold text-gray-800">
          Activity not found
        </h2>
        <p className="mt-1 text-sm text-gray-500">
          {error || "This activity may have been deleted."}
        </p>

        <button
          onClick={fetchActivity}
          className="mt-4 rounded-lg bg-[#244B3C] px-4 py-2 text-sm text-white hover:bg-[#527C61]"
        >
          Try Again
        </button>

        <div>
          <Link
            href="/activities"
            className="mt-4 inline-block text-sm font-medium text-[#244B3C] hover:underline"
          >
            Back to Activities
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div className="flex items-center gap-3">
          <Link
            href="/activities"
            className="rounded-lg border border-gray-200 p-2 text-gray-600 hover:bg-gray-50"
          >
            <ArrowLeft size={19} />
          </Link>

          <div>
            <h1 className="text-2xl font-bold text-[#244B3C]">
              Activity Details
            </h1>
            <p className="mt-1 text-sm text-gray-500">
              View activity information and related records.
            </p>
          </div>
        </div>

        <div className="flex gap-2">
          <Link
            href={`/activities/${activity.id}/edit`}
            className="inline-flex items-center gap-2 rounded-lg bg-[#244B3C] px-4 py-2.5 text-sm font-medium text-white hover:bg-[#527C61]"
          >
            <Pencil size={16} />
            Edit Activity
          </Link>

          <button
            onClick={handleDelete}
            disabled={isDeleting}
            className="inline-flex items-center gap-2 rounded-lg border border-red-200 px-4 py-2.5 text-sm font-medium text-red-600 hover:bg-red-50 disabled:opacity-50"
          >
            <Trash2 size={16} />
            {isDeleting ? "Deleting..." : "Delete"}
          </button>
        </div>
      </div>

      {/* Main activity card */}
      <div className="rounded-xl border border-gray-200 bg-white p-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
          <div>
            <p className="text-sm font-medium text-[#527C61]">
              {typeLabels[activity.type]}
            </p>

            <h2 className="mt-2 text-2xl font-bold text-[#244B3C]">
              {activity.title}
            </h2>

            <span
              className={`mt-3 inline-block rounded-full px-3 py-1 text-xs font-semibold ${statusStyles[activity.status]}`}
            >
              {statusLabels[activity.status]}
            </span>
          </div>

          <div className="rounded-xl bg-[#E8F0E9] p-4 text-[#244B3C]">
            {activity.type === "CALL" ? (
              <User size={28} />
            ) : activity.type === "MEETING" ? (
              <CalendarDays size={28} />
            ) : activity.status === "COMPLETED" ? (
              <CheckCircle2 size={28} />
            ) : activity.status === "CANCELLED" ? (
              <XCircle size={28} />
            ) : (
              <Clock size={28} />
            )}
          </div>
        </div>

        {activity.description && (
          <div className="mt-6 border-t border-gray-100 pt-5">
            <h3 className="text-sm font-semibold text-gray-700">
              Description
            </h3>
            <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-gray-600">
              {activity.description}
            </p>
          </div>
        )}
      </div>

      {/* Activity information */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-xl border border-gray-200 bg-white p-6">
          <h3 className="mb-5 font-semibold text-[#244B3C]">
            Activity Information
          </h3>

          <div className="space-y-5">
            <DetailItem
              label="Activity Type"
              value={typeLabels[activity.type]}
            />

            <DetailItem
              label="Status"
              value={statusLabels[activity.status]}
            />

            <DetailItem
              label="Due Date"
              value={formatDate(activity.dueDate)}
            />

            <DetailItem
              label="Completed At"
              value={formatDate(activity.completedAt)}
            />

            <DetailItem
              label="Assigned To"
              value={activity.user.name}
            />

            <DetailItem
              label="Email"
              value={activity.user.email}
            />
          </div>
        </div>

        {/* Related records */}
        <div className="rounded-xl border border-gray-200 bg-white p-6">
          <h3 className="mb-5 font-semibold text-[#244B3C]">
            Related Records
          </h3>

          <div className="space-y-5">
            {activity.lead && (
              <div>
                <p className="text-xs font-medium uppercase text-gray-400">
                  Linked Lead
                </p>
                <Link
                  href={`/leads/${activity.lead.id}`}
                  className="mt-1 inline-block text-sm font-semibold text-[#244B3C] hover:underline"
                >
                  {activity.lead.firstName} {activity.lead.lastName}
                </Link>
                {activity.lead.company && (
                  <p className="text-xs text-gray-500">
                    {activity.lead.company}
                  </p>
                )}
              </div>
            )}

            {activity.customer && (
              <div>
                <p className="text-xs font-medium uppercase text-gray-400">
                  Linked Customer
                </p>
                <Link
                  href={`/customers/${activity.customer.id}`}
                  className="mt-1 inline-block text-sm font-semibold text-[#244B3C] hover:underline"
                >
                  {activity.customer.firstName} {activity.customer.lastName}
                </Link>
                {activity.customer.company && (
                  <p className="text-xs text-gray-500">
                    {activity.customer.company}
                  </p>
                )}
              </div>
            )}

            {activity.deal && (
              <div>
                <p className="text-xs font-medium uppercase text-gray-400">
                  Linked Deal
                </p>
                <Link
                  href={`/deals/${activity.deal.id}`}
                  className="mt-1 inline-block text-sm font-semibold text-[#244B3C] hover:underline"
                >
                  {activity.deal.title}
                </Link>
                <p className="text-xs text-gray-500">
                  Stage: {activity.deal.stage}
                </p>
              </div>
            )}

            {!activity.lead && !activity.customer && !activity.deal && (
              <p className="text-sm text-gray-500">
                No related records linked to this activity.
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Record timestamps */}
      <div className="rounded-xl border border-gray-200 bg-white p-6">
        <h3 className="mb-5 font-semibold text-[#244B3C]">
          Record Information
        </h3>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <DetailItem
            label="Created At"
            value={formatDate(activity.createdAt)}
          />

          <DetailItem
            label="Last Updated"
            value={formatDate(activity.updatedAt)}
          />
        </div>
      </div>
    </div>
  );
}

function DetailItem({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div>
      <p className="text-xs font-medium uppercase tracking-wide text-gray-400">
        {label}
      </p>
      <p className="mt-1 text-sm font-medium text-gray-800">
        {value}
      </p>
    </div>
  );
}
