"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import {
  ArrowLeft,
  Building2,
  CalendarDays,
  Edit,
  Mail,
  Phone,
  User,
  Trash2,
  Loader2,
} from "lucide-react";
import { toast } from "sonner";

import { getLeadById, deleteLead } from "@/services/lead.service";
import type { Lead } from "@/types/lead";

const statusStyles: Record<string, string> = {
  NEW: "bg-blue-100 text-blue-700",
  CONTACTED: "bg-yellow-100 text-yellow-700",
  QUALIFIED: "bg-green-100 text-green-700",
  UNQUALIFIED: "bg-red-100 text-red-700",
};

export default function LeadDetails() {
  const params = useParams();
  const router = useRouter();
  const leadId = params.id as string;

  const [lead, setLead] = useState<Lead | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    const fetchLead = async () => {
      try {
        const data = await getLeadById(leadId);
        setLead(data);
      } catch {
        toast.error("Failed to load lead details.");
      } finally {
        setIsLoading(false);
      }
    };

    if (leadId) {
      fetchLead();
    }
  }, [leadId]);

  const handleDelete = async () => {
    if (!lead) return;

    const confirmed = window.confirm(
      `Are you sure you want to delete ${lead.firstName} ${lead.lastName}?`,
    );

    if (!confirmed) return;

    try {
      setIsDeleting(true);
      await deleteLead(lead.id);
      toast.success("Lead deleted successfully.");
      router.push("/leads");
    } catch {
      toast.error("Failed to delete lead.");
      setIsDeleting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-[#244B3C]" />
      </div>
    );
  }

  if (!lead) {
    return (
      <div className="rounded-xl border border-gray-200 bg-white p-10 text-center">
        <h2 className="text-xl font-semibold text-gray-800">Lead not found</h2>
        <p className="mt-2 text-sm text-gray-500">
          This lead may have been deleted or you may not have permission to view
          it.
        </p>
        <Link
          href="/leads"
          className="mt-5 inline-flex items-center gap-2 rounded-lg bg-[#244B3C] px-4 py-2 text-sm font-medium text-white hover:bg-[#527C61]"
        >
          <ArrowLeft size={16} />
          Back to Leads
        </Link>
      </div>
    );
  }

  const fullName = `${lead.firstName} ${lead.lastName}`;

  const formatDate = (date: string) =>
    new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "long",
      year: "numeric",
    });

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <Link
            href="/leads"
            className="mb-3 inline-flex items-center gap-2 text-sm text-gray-500 hover:text-[#244B3C]"
          >
            <ArrowLeft size={16} />
            Back to Leads
          </Link>

          <h1 className="text-2xl font-bold text-gray-900">Lead Details</h1>
          <p className="mt-1 text-sm text-gray-500">
            View complete information about this lead.
          </p>
        </div>

        <div className="flex gap-3">
          <Link
            href={`/leads/${lead.id}/edit`}
            className="inline-flex items-center gap-2 rounded-lg border border-[#244B3C] px-4 py-2 text-sm font-medium text-[#244B3C] hover:bg-[#F7F4EA]"
          >
            <Edit size={16} />
            Edit Lead
          </Link>

          <button
            onClick={handleDelete}
            disabled={isDeleting}
            className="inline-flex items-center gap-2 rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700 disabled:opacity-60"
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

      {/* Lead Profile */}
      <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[#E7EFE9] text-2xl font-bold text-[#244B3C]">
            {lead.firstName.charAt(0)}
            {lead.lastName.charAt(0)}
          </div>

          <div className="flex-1">
            <h2 className="text-xl font-bold text-gray-900">{fullName}</h2>
            <p className="mt-1 text-sm text-gray-500">
              {lead.jobTitle || "No job title"}
              {lead.company ? ` at ${lead.company}` : ""}
            </p>
          </div>

          <span
            className={`w-fit rounded-full px-3 py-1 text-xs font-semibold ${
              statusStyles[lead.status] || "bg-gray-100 text-gray-700"
            }`}
          >
            {lead.status.replace("_", " ")}
          </span>
        </div>
      </div>

      {/* Information Cards */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Contact Information */}
        <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
          <h3 className="mb-5 text-lg font-semibold text-gray-900">
            Contact Information
          </h3>

          <div className="space-y-5">
            <div className="flex items-start gap-3">
              <Mail className="mt-0.5 text-[#527C61]" size={19} />
              <div>
                <p className="text-xs text-gray-500">Email Address</p>
                <p className="mt-1 text-sm font-medium text-gray-800">
                  {lead.email || "Not provided"}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Phone className="mt-0.5 text-[#527C61]" size={19} />
              <div>
                <p className="text-xs text-gray-500">Phone Number</p>
                <p className="mt-1 text-sm font-medium text-gray-800">
                  {lead.phone || "Not provided"}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Building2 className="mt-0.5 text-[#527C61]" size={19} />
              <div>
                <p className="text-xs text-gray-500">Company</p>
                <p className="mt-1 text-sm font-medium text-gray-800">
                  {lead.company || "Not provided"}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <User className="mt-0.5 text-[#527C61]" size={19} />
              <div>
                <p className="text-xs text-gray-500">Job Title</p>
                <p className="mt-1 text-sm font-medium text-gray-800">
                  {lead.jobTitle || "Not provided"}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Lead Information */}
        <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
          <h3 className="mb-5 text-lg font-semibold text-gray-900">
            Lead Information
          </h3>

          <div className="space-y-5">
            <div>
              <p className="text-xs text-gray-500">Lead Source</p>
              <p className="mt-1 text-sm font-medium text-gray-800">
                {lead.source || "Not provided"}
              </p>
            </div>

            <div>
              <p className="text-xs text-gray-500">Assigned To</p>
              <p className="mt-1 text-sm font-medium text-gray-800">
                {lead.assignedTo?.name || "Unassigned"}
              </p>
            </div>

            <div>
              <p className="text-xs text-gray-500">Created By</p>
              <p className="mt-1 text-sm font-medium text-gray-800">
                {lead.createdBy?.name || "Unknown"}
              </p>
            </div>

            <div className="flex items-start gap-3">
              <CalendarDays className="mt-0.5 text-[#527C61]" size={19} />
              <div>
                <p className="text-xs text-gray-500">Created On</p>
                <p className="mt-1 text-sm font-medium text-gray-800">
                  {formatDate(lead.createdAt)}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Notes */}
      <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
        <h3 className="mb-3 text-lg font-semibold text-gray-900">Notes</h3>
        <p className="whitespace-pre-wrap text-sm leading-6 text-gray-600">
          {lead.notes || "No notes added for this lead."}
        </p>
      </div>
    </div>
  );
}
