
"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Loader2, Save } from "lucide-react";
import { toast } from "sonner";

import {
  ActivityStatus,
  ActivityType,
  CreateActivityInput,
} from "@/types/activity";

import {
  createActivity,
  getActivityById,
  updateActivity,
} from "@/services/activity.service";

import { getAllLeads } from "@/services/lead.service";
import { getAllCustomers } from "@/services/customer.service";
import { getAllDeals } from "@/services/deal.service";
import { getAllTeamMembers } from "@/services/team.service";

import { useAuth } from "@/features/auth/context/auth-context";

import type { Lead } from "@/types/lead";
import type { Customer } from "@/types/customer";
import type { Deal } from "@/types/deal";
import type { TeamMember } from "@/types/team";

const initialFormData: CreateActivityInput = {
  type: "TASK",
  title: "",
  description: "",
  status: "PENDING",
  dueDate: null,
  leadId: null,
  customerId: null,
  dealId: null,
  userId: undefined,
};

export default function ActivityForm() {
  const router = useRouter();
  const params = useParams();
  const { user } = useAuth();

  const activityId =
    typeof params.id === "string" ? params.id : undefined;

  const isEditMode = Boolean(activityId);
  const isAdmin = user?.role === "ADMIN";

  const isMainSalesRep =
    user?.role === "SALES_REP" && user.managerId === null;

  const canAssignActivities = isAdmin || isMainSalesRep;

  const [formData, setFormData] =
    useState<CreateActivityInput>(initialFormData);

  const [leads, setLeads] = useState<Lead[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [deals, setDeals] = useState<Deal[]>([]);
  const [teamMembers, setTeamMembers] = useState<TeamMember[]>([]);

  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadFormData = async () => {
      try {
        setIsLoading(true);
        setError("");

        const [leadsData, customersData, dealsData] = await Promise.all([
          getAllLeads(),
          getAllCustomers(),
          getAllDeals(),
        ]);

        setLeads(leadsData.leads);
        setCustomers(customersData.customers);
        setDeals(dealsData.deals);

        if (canAssignActivities) {
          const teamResponse = await getAllTeamMembers();
          setTeamMembers(teamResponse.teamMembers);
        }

        if (isEditMode && activityId) {
          const activity = await getActivityById(activityId);

          setFormData({
            type: activity.type,
            title: activity.title,
            description: activity.description ?? "",
            status: activity.status,
            dueDate: activity.dueDate
              ? new Date(activity.dueDate).toISOString().split("T")[0]
              : null,
            leadId: activity.leadId,
            customerId: activity.customerId,
            dealId: activity.dealId,
            userId: activity.userId,
          });
        }
      } catch (err) {
        console.error("Failed to load activity form:", err);
        setError("Unable to load form data. Please refresh and try again.");
      } finally {
        setIsLoading(false);
      }
    };

    void loadFormData();
  }, [activityId, isEditMode, canAssignActivities]);

  const handleChange = (
    field: keyof CreateActivityInput,
    value: string | null,
  ) => {
    setFormData((previous) => ({
      ...previous,
      [field]: value,
    }));
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (formData.title.trim().length < 2) {
      toast.error("Activity title must contain at least 2 characters.");
      return;
    }

    try {
      setIsSaving(true);

      const payload: CreateActivityInput = {
        ...formData,
        title: formData.title.trim(),
        description: formData.description?.trim() || undefined,
        dueDate: formData.dueDate
          ? `${formData.dueDate}T00:00:00.000Z`
          : null,
        leadId: formData.leadId || null,
        customerId: formData.customerId || null,
        dealId: formData.dealId || null,
        userId: canAssignActivities
          ? formData.userId || undefined
          : undefined,
      };

      if (isEditMode && activityId) {
        await updateActivity(activityId, payload);
        toast.success("Activity updated successfully.");
        router.push(`/activities/${activityId}`);
      } else {
        await createActivity(payload);
        toast.success("Activity created successfully.");
        router.push("/activities");
      }
    } catch (err) {
      console.error("Failed to save activity:", err);
      toast.error(
        isEditMode
          ? "Failed to update activity."
          : "Failed to create activity.",
      );
    } finally {
      setIsSaving(false);
    }
  };

  const availableTeamMembers = teamMembers.filter(
    (member) =>
      member.isActive || member.id === formData.userId,
  );

  if (isLoading) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <Loader2 className="animate-spin text-[#244B3C]" size={32} />
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-xl border border-red-200 bg-white p-8 text-center">
        <p className="text-sm text-red-600">{error}</p>
        <button
          onClick={() => window.location.reload()}
          className="mt-4 rounded-lg bg-[#244B3C] px-4 py-2 text-sm text-white"
        >
          Try Again
        </button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="flex items-center gap-3">
        <Link
          href="/activities"
          className="rounded-lg border border-gray-200 p-2 text-gray-600 hover:bg-gray-50"
        >
          <ArrowLeft size={19} />
        </Link>

        <div>
          <h1 className="text-2xl font-bold text-[#244B3C]">
            {isEditMode ? "Edit Activity" : "Create Activity"}
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            {isEditMode
              ? "Update the activity information."
              : "Create and organize a new CRM activity."}
          </p>
        </div>
      </div>

      <form
        onSubmit={handleSubmit}
        className="space-y-6 rounded-xl border border-gray-200 bg-white p-6"
      >
        {/* Basic information */}
        <div>
          <h2 className="mb-4 font-semibold text-[#244B3C]">
            Activity Information
          </h2>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Activity Type *
              </label>
              <select
                required
                value={formData.type}
                onChange={(e) =>
                  handleChange("type", e.target.value as ActivityType)
                }
                className="w-full rounded-lg border border-gray-200 px-3 py-2.5 text-sm outline-none focus:border-[#527C61]"
              >
                <option value="CALL">Call</option>
                <option value="EMAIL">Email</option>
                <option value="MEETING">Meeting</option>
                <option value="TASK">Task</option>
                <option value="NOTE">Note</option>
              </select>
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Status *
              </label>
              <select
                required
                value={formData.status}
                onChange={(e) =>
                  handleChange("status", e.target.value as ActivityStatus)
                }
                className="w-full rounded-lg border border-gray-200 px-3 py-2.5 text-sm outline-none focus:border-[#527C61]"
              >
                <option value="PENDING">Pending</option>
                <option value="COMPLETED">Completed</option>
                <option value="CANCELLED">Cancelled</option>
              </select>
            </div>

            <div className="md:col-span-2">
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Activity Title *
              </label>
              <input
                type="text"
                required
                minLength={2}
                maxLength={150}
                value={formData.title}
                onChange={(e) => handleChange("title", e.target.value)}
                placeholder="Enter activity title"
                className="w-full rounded-lg border border-gray-200 px-3 py-2.5 text-sm outline-none focus:border-[#527C61]"
              />
            </div>

            <div className="md:col-span-2">
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Description
              </label>
              <textarea
                rows={4}
                maxLength={2000}
                value={formData.description ?? ""}
                onChange={(e) => handleChange("description", e.target.value)}
                placeholder="Enter activity details..."
                className="w-full resize-none rounded-lg border border-gray-200 px-3 py-2.5 text-sm outline-none focus:border-[#527C61]"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Due Date
              </label>
              <input
                type="date"
                value={formData.dueDate ?? ""}
                onChange={(e) =>
                  handleChange("dueDate", e.target.value || null)
                }
                className="w-full rounded-lg border border-gray-200 px-3 py-2.5 text-sm outline-none focus:border-[#527C61]"
              />
            </div>
          </div>
        </div>

        {/* Related records */}
        <div className="border-t border-gray-100 pt-5">
          <h2 className="mb-4 font-semibold text-[#244B3C]">
            Link Related Records
          </h2>

          <p className="mb-4 text-xs text-gray-500">
            Optionally associate this activity with a lead, customer, or deal.
          </p>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Lead
              </label>
              <select
                value={formData.leadId ?? ""}
                onChange={(e) => handleChange("leadId", e.target.value || null)}
                className="w-full rounded-lg border border-gray-200 px-3 py-2.5 text-sm outline-none focus:border-[#527C61]"
              >
                <option value="">No linked lead</option>
                {leads.map((lead) => (
                  <option key={lead.id} value={lead.id}>
                    {lead.firstName} {lead.lastName}
                    {lead.company ? ` - ${lead.company}` : ""}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Customer
              </label>
              <select
                value={formData.customerId ?? ""}
                onChange={(e) =>
                  handleChange("customerId", e.target.value || null)
                }
                className="w-full rounded-lg border border-gray-200 px-3 py-2.5 text-sm outline-none focus:border-[#527C61]"
              >
                <option value="">No linked customer</option>
                {customers.map((customer) => (
                  <option key={customer.id} value={customer.id}>
                    {customer.firstName} {customer.lastName}
                    {customer.company ? ` - ${customer.company}` : ""}
                  </option>
                ))}
              </select>
            </div>

            <div className="md:col-span-2">
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Deal
              </label>
              <select
                value={formData.dealId ?? ""}
                onChange={(e) => handleChange("dealId", e.target.value || null)}
                className="w-full rounded-lg border border-gray-200 px-3 py-2.5 text-sm outline-none focus:border-[#527C61]"
              >
                <option value="">No linked deal</option>
                {deals.map((deal) => (
                  <option key={deal.id} value={deal.id}>
                    {deal.title}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Activity Assignment */}
        {canAssignActivities && (
          <div className="border-t border-gray-100 pt-5">
            <h2 className="mb-4 font-semibold text-[#244B3C]">
              Activity Assignment
            </h2>

            <p className="mb-4 text-xs text-gray-500">
              Assign this activity to an eligible sales representative.
            </p>

            <div>
              <label
                htmlFor="userId"
                className="mb-2 block text-sm font-medium text-gray-700"
              >
                Assigned Sales Representative
              </label>

              <select
                id="userId"
                value={formData.userId ?? ""}
                onChange={(e) =>
                  handleChange("userId", e.target.value || null)
                }
                className="w-full rounded-lg border border-gray-200 px-3 py-2.5 text-sm outline-none focus:border-[#527C61]"
              >
                {isAdmin && (
                  <option value="">Unassigned</option>
                )}

                {isMainSalesRep && user && (
                  <option value={user.id}>
                    {user.name} (Myself)
                  </option>
                )}

                {availableTeamMembers.map((member) => (
                  <option key={member.id} value={member.id}>
                    {member.name} ({member.email})
                    {!member.isActive ? " - Inactive" : ""}
                  </option>
                ))}
              </select>
            </div>
          </div>
        )}

        {/* Actions */}
        <div className="flex flex-col-reverse justify-end gap-3 border-t border-gray-100 pt-5 sm:flex-row">
          <Link
            href="/activities"
            className="rounded-lg border border-gray-200 px-5 py-2.5 text-center text-sm font-medium text-gray-700 hover:bg-gray-50"
          >
            Cancel
          </Link>

          <button
            type="submit"
            disabled={isSaving}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#244B3C] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#527C61] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isSaving ? (
              <Loader2 size={17} className="animate-spin" />
            ) : (
              <Save size={17} />
            )}
            {isSaving
              ? "Saving..."
              : isEditMode
                ? "Update Activity"
                : "Create Activity"}
          </button>
        </div>
      </form>
    </div>
  );
}
