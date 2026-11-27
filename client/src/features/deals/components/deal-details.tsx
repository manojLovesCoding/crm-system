
"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import {
  ArrowLeft,
  Pencil,
  Trash2,
  BriefcaseBusiness,
  IndianRupee,
  CalendarDays,
  User,
  Users,
  Building2,
  FileText,
  Loader2,
  RefreshCw,
} from "lucide-react";
import { toast } from "sonner";

import { getDealById, deleteDeal } from "@/services/deal.service";
import type { Deal, DealStage } from "@/types/deal";

const stageStyles: Record<DealStage, string> = {
  PROSPECTING: "bg-gray-100 text-gray-700",
  QUALIFICATION: "bg-blue-100 text-blue-700",
  PROPOSAL: "bg-purple-100 text-purple-700",
  NEGOTIATION: "bg-orange-100 text-orange-700",
  WON: "bg-green-100 text-green-700",
  LOST: "bg-red-100 text-red-700",
};

const formatStage = (stage: DealStage) =>
  stage.charAt(0) + stage.slice(1).toLowerCase();

const formatCurrency = (amount: number | string) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(Number(amount) || 0);

const formatDate = (date: string | null) => {
  if (!date) return "Not set";

  return new Date(date).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
};

export default function DealDetails() {
  const params = useParams();
  const router = useRouter();

  const dealId = params.id as string;

  const [deal, setDeal] = useState<Deal | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isDeleting, setIsDeleting] = useState(false);

  const fetchDeal = useCallback(async () => {
    try {
      setIsLoading(true);

      const response = await getDealById(dealId);
      setDeal(response);
    } catch (error) {
      console.error("Failed to fetch deal:", error);
      toast.error("Failed to load deal details.");
      setDeal(null);
    } finally {
      setIsLoading(false);
    }
  }, [dealId]);

  useEffect(() => {
    void fetchDeal();
  }, [fetchDeal]);

  const handleDelete = async () => {
    if (!deal) return;

    const confirmed = window.confirm(
      `Are you sure you want to delete "${deal.title}"?`
    );

    if (!confirmed) return;

    try {
      setIsDeleting(true);

      await deleteDeal(deal.id);

      toast.success("Deal deleted successfully.");
      router.push("/deals");
      router.refresh();
    } catch (error) {
      console.error("Failed to delete deal:", error);
      toast.error("Failed to delete deal.");
    } finally {
      setIsDeleting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <div className="flex items-center gap-3 text-[#527C61]">
          <Loader2 size={24} className="animate-spin" />
          <span className="text-sm font-medium">
            Loading deal details...
          </span>
        </div>
      </div>
    );
  }

  if (!deal) {
    return (
      <div className="flex min-h-[400px] flex-col items-center justify-center text-center">
        <BriefcaseBusiness size={42} className="text-gray-300" />

        <h2 className="mt-4 text-lg font-semibold text-gray-700">
          Deal not found
        </h2>

        <p className="mt-1 text-sm text-gray-400">
          This deal may have been deleted or you may not have access.
        </p>

        <button
          onClick={() => router.push("/deals")}
          className="mt-5 rounded-lg bg-[#244B3C] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#527C61]"
        >
          Back to Deals
        </button>

        <button
          onClick={() => void fetchDeal()}
          className="mt-3 inline-flex items-center gap-2 text-sm text-[#527C61] hover:underline"
        >
          <RefreshCw size={15} />
          Try again
        </button>
      </div>
    );
  }

  const linkedContact = deal.customer
    ? {
        name: `${deal.customer.firstName} ${deal.customer.lastName}`,
        email: deal.customer.email,
        company: deal.customer.company,
        type: "Customer",
      }
    : deal.lead
      ? {
          name: `${deal.lead.firstName} ${deal.lead.lastName}`,
          email: deal.lead.email,
          company: deal.lead.company,
          type: "Lead",
        }
      : null;

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      {/* Header */}
      <div>
        <Link
          href="/deals"
          className="mb-4 inline-flex items-center gap-2 text-sm text-gray-500 transition hover:text-[#244B3C]"
        >
          <ArrowLeft size={17} />
          Back to Deals
        </Link>

        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-3">
              <h1 className="text-2xl font-bold text-[#244B3C]">
                {deal.title}
              </h1>

              <span
                className={`rounded-full px-3 py-1 text-xs font-semibold ${stageStyles[deal.stage]}`}
              >
                {formatStage(deal.stage)}
              </span>
            </div>

            <p className="mt-2 text-sm text-gray-500">
              Deal details and sales opportunity information.
            </p>
          </div>

          <div className="flex gap-2">
            <Link
              href={`/deals/${deal.id}/edit`}
              className="inline-flex items-center gap-2 rounded-lg border border-[#244B3C] px-4 py-2.5 text-sm font-medium text-[#244B3C] transition hover:bg-[#F7F4EA]"
            >
              <Pencil size={16} />
              Edit
            </Link>

            <button
              onClick={() => void handleDelete()}
              disabled={isDeleting}
              className="inline-flex items-center gap-2 rounded-lg bg-red-50 px-4 py-2.5 text-sm font-medium text-red-600 transition hover:bg-red-100 disabled:opacity-50"
            >
              {isDeleting ? (
                <Loader2 size={16} className="animate-spin" />
              ) : (
                <Trash2 size={16} />
              )}
              Delete
            </button>
          </div>
        </div>
      </div>

      {/* Deal Summary */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-[#F7F4EA] p-3">
              <IndianRupee size={22} className="text-[#527C61]" />
            </div>

            <div>
              <p className="text-sm text-gray-500">Deal Amount</p>
              <p className="mt-1 text-2xl font-bold text-[#244B3C]">
                {formatCurrency(deal.amount)}
              </p>
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-[#F7F4EA] p-3">
              <BriefcaseBusiness size={22} className="text-[#527C61]" />
            </div>

            <div>
              <p className="text-sm text-gray-500">Current Stage</p>
              <p className="mt-1 text-xl font-bold text-[#244B3C]">
                {formatStage(deal.stage)}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Deal Information */}
      <div className="rounded-xl border border-gray-100 bg-white p-6 shadow-sm">
        <div className="mb-6 flex items-center gap-3 border-b border-gray-100 pb-4">
          <FileText className="text-[#527C61]" size={20} />

          <div>
            <h2 className="font-semibold text-[#244B3C]">
              Deal Information
            </h2>
            <p className="mt-1 text-xs text-gray-400">
              Basic opportunity details.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
          <div>
            <p className="text-xs font-medium uppercase text-gray-400">
              Deal Title
            </p>
            <p className="mt-2 text-sm font-medium text-gray-800">
              {deal.title}
            </p>
          </div>

          <div>
            <p className="text-xs font-medium uppercase text-gray-400">
              Deal Stage
            </p>
            <p className="mt-2">
              <span
                className={`rounded-full px-3 py-1 text-xs font-medium ${stageStyles[deal.stage]}`}
              >
                {formatStage(deal.stage)}
              </span>
            </p>
          </div>

          <div className="sm:col-span-2">
            <p className="text-xs font-medium uppercase text-gray-400">
              Description
            </p>
            <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-gray-700">
              {deal.description || "No description provided."}
            </p>
          </div>
        </div>
      </div>

      {/* Closing Information */}
      <div className="rounded-xl border border-gray-100 bg-white p-6 shadow-sm">
        <div className="mb-6 flex items-center gap-3 border-b border-gray-100 pb-4">
          <CalendarDays className="text-[#527C61]" size={20} />

          <div>
            <h2 className="font-semibold text-[#244B3C]">
              Closing Information
            </h2>
            <p className="mt-1 text-xs text-gray-400">
              Expected and actual closing dates.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
          <div>
            <p className="text-xs font-medium uppercase text-gray-400">
              Expected Closing Date
            </p>
            <p className="mt-2 text-sm font-medium text-gray-800">
              {formatDate(deal.expectedCloseDate)}
            </p>
          </div>

          <div>
            <p className="text-xs font-medium uppercase text-gray-400">
              Actual Closing Date
            </p>
            <p className="mt-2 text-sm font-medium text-gray-800">
              {formatDate(deal.actualCloseDate)}
            </p>
          </div>
        </div>
      </div>

      {/* Related Contact */}
      <div className="rounded-xl border border-gray-100 bg-white p-6 shadow-sm">
        <div className="mb-6 flex items-center gap-3 border-b border-gray-100 pb-4">
          <Building2 className="text-[#527C61]" size={20} />

          <div>
            <h2 className="font-semibold text-[#244B3C]">
              Related Records
            </h2>
            <p className="mt-1 text-xs text-gray-400">
              Customer or lead associated with this deal.
            </p>
          </div>
        </div>

        {linkedContact ? (
          <div>
            <span className="rounded-full bg-[#F7F4EA] px-3 py-1 text-xs font-medium text-[#527C61]">
              {linkedContact.type}
            </span>

            <p className="mt-3 font-semibold text-gray-800">
              {linkedContact.name}
            </p>

            {linkedContact.company && (
              <p className="mt-1 text-sm text-gray-500">
                {linkedContact.company}
              </p>
            )}

            {linkedContact.email && (
              <p className="mt-1 text-sm text-gray-500">
                {linkedContact.email}
              </p>
            )}
          </div>
        ) : (
          <p className="text-sm text-gray-400">
            No customer or lead linked to this deal.
          </p>
        )}

        {deal.customer && (
          <Link
            href={`/customers/${deal.customer.id}`}
            className="mt-4 inline-block text-sm font-medium text-[#527C61] hover:underline"
          >
            View Customer
          </Link>
        )}

        {deal.lead && (
          <Link
            href={`/leads/${deal.lead.id}`}
            className="mt-4 inline-block text-sm font-medium text-[#527C61] hover:underline"
          >
            View Lead
          </Link>
        )}
      </div>

      {/* Ownership Information */}
      <div className="rounded-xl border border-gray-100 bg-white p-6 shadow-sm">
        <div className="mb-6 flex items-center gap-3 border-b border-gray-100 pb-4">
          <Users className="text-[#527C61]" size={20} />

          <div>
            <h2 className="font-semibold text-[#244B3C]">
              Ownership Information
            </h2>
            <p className="mt-1 text-xs text-gray-400">
              Deal assignment and creation details.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
          <div>
            <div className="flex items-center gap-2 text-xs font-medium uppercase text-gray-400">
              <User size={15} />
              Assigned To
            </div>

            <p className="mt-2 text-sm font-medium text-gray-800">
              {deal.assignedTo?.name || "Unassigned"}
            </p>

            {deal.assignedTo?.email && (
              <p className="mt-1 text-xs text-gray-400">
                {deal.assignedTo.email}
              </p>
            )}
          </div>

          <div>
            <div className="flex items-center gap-2 text-xs font-medium uppercase text-gray-400">
              <User size={15} />
              Created By
            </div>

            <p className="mt-2 text-sm font-medium text-gray-800">
              {deal.createdBy.name}
            </p>

            <p className="mt-1 text-xs text-gray-400">
              {deal.createdBy.email}
            </p>
          </div>

          <div>
            <p className="text-xs font-medium uppercase text-gray-400">
              Created At
            </p>
            <p className="mt-2 text-sm text-gray-700">
              {formatDate(deal.createdAt)}
            </p>
          </div>

          <div>
            <p className="text-xs font-medium uppercase text-gray-400">
              Last Updated
            </p>
            <p className="mt-2 text-sm text-gray-700">
              {formatDate(deal.updatedAt)}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
