
"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, Loader2, Save } from "lucide-react";
import { toast } from "sonner";

import {
  createDeal,
  getDealById,
  updateDeal,
} from "@/services/deal.service";

import { getAllCustomers } from "@/services/customer.service";
import { getAllLeads } from "@/services/lead.service";
import { getAllTeamMembers } from "@/services/team.service";

import { useAuth } from "@/features/auth/context/auth-context";

import type {
  CreateDealInput,
  DealStage,
} from "@/types/deal";

import type { Customer } from "@/types/customer";
import type { Lead } from "@/types/lead";
import type { TeamMember } from "@/types/team";

interface DealFormData {
  title: string;
  description: string;
  amount: string;
  stage: DealStage;
  expectedCloseDate: string;
  actualCloseDate: string;
  customerId: string;
  leadId: string;
  assignedToId: string;
}

const initialFormData: DealFormData = {
  title: "",
  description: "",
  amount: "0",
  stage: "PROSPECTING",
  expectedCloseDate: "",
  actualCloseDate: "",
  customerId: "",
  leadId: "",
  assignedToId: "",
};

const stages: { value: DealStage; label: string }[] = [
  { value: "PROSPECTING", label: "Prospecting" },
  { value: "QUALIFICATION", label: "Qualification" },
  { value: "PROPOSAL", label: "Proposal" },
  { value: "NEGOTIATION", label: "Negotiation" },
  { value: "WON", label: "Won" },
  { value: "LOST", label: "Lost" },
];

const inputClass =
  "w-full rounded-xl border border-[#E7E5DA] bg-white px-4 py-3 text-sm text-gray-700 outline-none transition focus:border-[#527C61] focus:ring-2 focus:ring-[#527C61]/10";

const labelClass = "mb-2 block text-sm font-medium text-gray-700";

const formatDateForInput = (date: string | null) => {
  if (!date) return "";

  return new Date(date).toISOString().split("T")[0];
};

export default function DealForm() {
  const router = useRouter();
  const params = useParams();
  const { user } = useAuth();

  const dealId = params?.id as string | undefined;
  const isEditMode = Boolean(dealId);

  const isAdmin = user?.role === "ADMIN";
  const isMainSalesRep =
    user?.role === "SALES_REP" && user.managerId === null;

  const canAssignDeals = isAdmin || isMainSalesRep;

  const [formData, setFormData] =
    useState<DealFormData>(initialFormData);

  const [customers, setCustomers] = useState<Customer[]>([]);
  const [leads, setLeads] = useState<Lead[]>([]);
  const [teamMembers, setTeamMembers] = useState<TeamMember[]>([]);

  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    const loadFormData = async () => {
      try {
        setIsLoading(true);

        const [customerResponse, leadResponse] = await Promise.all([
          getAllCustomers(),
          getAllLeads(),
        ]);

        setCustomers(customerResponse.customers);
        setLeads(leadResponse.leads);

        if (canAssignDeals) {
          const teamResponse = await getAllTeamMembers();
          setTeamMembers(teamResponse.teamMembers);
        }

        if (dealId) {
          const deal = await getDealById(dealId);

          setFormData({
            title: deal.title,
            description: deal.description || "",
            amount: String(deal.amount ?? 0),
            stage: deal.stage,
            expectedCloseDate: formatDateForInput(
              deal.expectedCloseDate
            ),
            actualCloseDate: formatDateForInput(
              deal.actualCloseDate
            ),
            customerId: deal.customerId || "",
            leadId: deal.leadId || "",
            assignedToId: deal.assignedToId || "",
          });
        }
      } catch (error) {
        console.error("Failed to load deal form:", error);

        toast.error(
          isEditMode
            ? "Failed to load deal details."
            : "Failed to load customers, leads, and team members."
        );

        if (isEditMode) {
          router.push("/deals");
        }
      } finally {
        setIsLoading(false);
      }
    };

    void loadFormData();
  }, [dealId, isEditMode, canAssignDeals, router]);

  const handleChange = (
    event: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >
  ) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!formData.title.trim()) {
      toast.error("Please enter a deal title.");
      return;
    }

    if (formData.title.trim().length < 2) {
      toast.error("Deal title must contain at least 2 characters.");
      return;
    }

    const amount = Number(formData.amount);

    if (!Number.isFinite(amount) || amount < 0) {
      toast.error("Please enter a valid deal amount.");
      return;
    }

    if (amount > 9999999999.99) {
      toast.error("Deal amount exceeds the allowed maximum.");
      return;
    }

    const payload: CreateDealInput = {
      title: formData.title.trim(),
      description: formData.description.trim() || undefined,
      amount,
      stage: formData.stage,
      expectedCloseDate: formData.expectedCloseDate
        ? `${formData.expectedCloseDate}T00:00:00.000Z`
        : null,
      actualCloseDate: formData.actualCloseDate
        ? `${formData.actualCloseDate}T00:00:00.000Z`
        : null,
      customerId: formData.customerId || null,
      leadId: formData.leadId || null,
      assignedToId: canAssignDeals
        ? formData.assignedToId || undefined
        : undefined,
    };

    try {
      setIsSubmitting(true);

      if (isEditMode && dealId) {
        await updateDeal(dealId, payload);

        toast.success("Deal updated successfully.");

        router.push(`/deals/${dealId}`);
      } else {
        await createDeal(payload);

        toast.success("Deal created successfully.");

        router.push("/deals");
      }

      router.refresh();
    } catch (error) {
      console.error("Failed to save deal:", error);

      toast.error(
        isEditMode
          ? "Failed to update deal."
          : "Failed to create deal."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const availableTeamMembers = teamMembers.filter(
    (member) =>
      member.isActive || member.id === formData.assignedToId
  );

  if (isLoading) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <div className="flex items-center gap-3 text-[#527C61]">
          <Loader2 className="animate-spin" size={24} />
          <span className="text-sm font-medium">
            Loading deal information...
          </span>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      {/* Header */}
      <div>
        <Link
          href={isEditMode && dealId ? `/deals/${dealId}` : "/deals"}
          className="mb-4 inline-flex items-center gap-2 text-sm text-gray-500 transition hover:text-[#244B3C]"
        >
          <ArrowLeft size={17} />
          Back to Deals
        </Link>

        <h1 className="text-2xl font-bold text-[#244B3C]">
          {isEditMode ? "Edit Deal" : "Create New Deal"}
        </h1>

        <p className="mt-1 text-sm text-gray-500">
          {isEditMode
            ? "Update the deal information and sales progress."
            : "Add a new opportunity to your sales pipeline."}
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Deal Information */}
        <div className="rounded-2xl border border-[#E7E5DA] bg-white p-6 shadow-sm">
          <div className="mb-6 border-b border-gray-100 pb-4">
            <h2 className="font-semibold text-[#244B3C]">
              Deal Information
            </h2>
            <p className="mt-1 text-xs text-gray-400">
              Enter the basic details of this opportunity.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            <div className="md:col-span-2">
              <label htmlFor="title" className={labelClass}>
                Deal Title <span className="text-red-500">*</span>
              </label>
              <input
                id="title"
                name="title"
                type="text"
                required
                minLength={2}
                maxLength={150}
                value={formData.title}
                onChange={handleChange}
                placeholder="Enter deal title"
                className={inputClass}
              />
            </div>

            <div className="md:col-span-2">
              <label htmlFor="description" className={labelClass}>
                Description
              </label>
              <textarea
                id="description"
                name="description"
                rows={4}
                maxLength={2000}
                value={formData.description}
                onChange={handleChange}
                placeholder="Describe the deal..."
                className={inputClass}
              />
            </div>

            <div>
              <label htmlFor="amount" className={labelClass}>
                Deal Amount (₹)
              </label>
              <input
                id="amount"
                name="amount"
                type="number"
                min="0"
                max="9999999999.99"
                step="0.01"
                value={formData.amount}
                onChange={handleChange}
                className={inputClass}
              />
            </div>

            <div>
              <label htmlFor="stage" className={labelClass}>
                Deal Stage
              </label>
              <select
                id="stage"
                name="stage"
                value={formData.stage}
                onChange={handleChange}
                className={inputClass}
              >
                {stages.map((stage) => (
                  <option key={stage.value} value={stage.value}>
                    {stage.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Closing Information */}
        <div className="rounded-2xl border border-[#E7E5DA] bg-white p-6 shadow-sm">
          <div className="mb-6 border-b border-gray-100 pb-4">
            <h2 className="font-semibold text-[#244B3C]">
              Closing Information
            </h2>
            <p className="mt-1 text-xs text-gray-400">
              Set the expected and actual closing dates.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            <div>
              <label
                htmlFor="expectedCloseDate"
                className={labelClass}
              >
                Expected Closing Date
              </label>
              <input
                id="expectedCloseDate"
                name="expectedCloseDate"
                type="date"
                value={formData.expectedCloseDate}
                onChange={handleChange}
                className={inputClass}
              />
            </div>

            <div>
              <label
                htmlFor="actualCloseDate"
                className={labelClass}
              >
                Actual Closing Date
              </label>
              <input
                id="actualCloseDate"
                name="actualCloseDate"
                type="date"
                value={formData.actualCloseDate}
                onChange={handleChange}
                className={inputClass}
              />
            </div>
          </div>
        </div>

        {/* Related Records */}
        <div className="rounded-2xl border border-[#E7E5DA] bg-white p-6 shadow-sm">
          <div className="mb-6 border-b border-gray-100 pb-4">
            <h2 className="font-semibold text-[#244B3C]">
              Related Records
            </h2>
            <p className="mt-1 text-xs text-gray-400">
              Optionally connect this deal to an existing customer or lead.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            <div>
              <label htmlFor="customerId" className={labelClass}>
                Customer
              </label>
              <select
                id="customerId"
                name="customerId"
                value={formData.customerId}
                onChange={handleChange}
                className={inputClass}
              >
                <option value="">No customer selected</option>

                {customers.map((customer) => (
                  <option key={customer.id} value={customer.id}>
                    {customer.firstName} {customer.lastName}
                    {customer.company ? ` - ${customer.company}` : ""}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="leadId" className={labelClass}>
                Lead
              </label>
              <select
                id="leadId"
                name="leadId"
                value={formData.leadId}
                onChange={handleChange}
                className={inputClass}
              >
                <option value="">No lead selected</option>

                {leads.map((lead) => (
                  <option key={lead.id} value={lead.id}>
                    {lead.firstName} {lead.lastName}
                    {lead.company ? ` - ${lead.company}` : ""}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Deal Assignment */}
        {canAssignDeals && (
          <div className="rounded-2xl border border-[#E7E5DA] bg-white p-6 shadow-sm">
            <div className="mb-6 border-b border-gray-100 pb-4">
              <h2 className="font-semibold text-[#244B3C]">
                Deal Assignment
              </h2>
              <p className="mt-1 text-xs text-gray-400">
                Assign this deal to an eligible sales representative.
              </p>
            </div>

            <div>
              <label htmlFor="assignedToId" className={labelClass}>
                Assigned Sales Representative
              </label>

              <select
                id="assignedToId"
                name="assignedToId"
                value={formData.assignedToId}
                onChange={handleChange}
                className={inputClass}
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
        <div className="flex flex-col-reverse justify-end gap-3 sm:flex-row">
          <Link
            href={
              isEditMode && dealId ? `/deals/${dealId}` : "/deals"
            }
            className="inline-flex items-center justify-center rounded-xl border border-gray-200 px-6 py-3 text-sm font-medium text-gray-600 transition hover:bg-gray-50"
          >
            Cancel
          </Link>

          <button
            type="submit"
            disabled={isSubmitting}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#244B3C] px-6 py-3 text-sm font-medium text-white transition hover:bg-[#527C61] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isSubmitting ? (
              <>
                <Loader2 size={18} className="animate-spin" />
                {isEditMode ? "Updating..." : "Creating..."}
              </>
            ) : (
              <>
                <Save size={18} />
                {isEditMode ? "Update Deal" : "Create Deal"}
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
