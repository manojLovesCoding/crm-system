"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, Loader2, Save } from "lucide-react";
import { toast } from "sonner";

import { createLead, getLeadById, updateLead } from "@/services/lead.service";

import { getAllTeamMembers } from "@/services/team.service";
import { useAuth } from "@/features/auth/context/auth-context";

import type { CreateLeadInput, LeadStatus } from "@/types/lead";
import type { TeamMember } from "@/types/team";

const initialFormData: CreateLeadInput = {
  firstName: "",
  lastName: "",
  email: "",
  phone: "",
  company: "",
  jobTitle: "",
  source: "",
  status: "NEW",
  notes: "",
};

export default function LeadForm() {
  const router = useRouter();
  const params = useParams();
  const { user } = useAuth();

  const leadId = params.id as string | undefined;
  const isEditMode = Boolean(leadId);
  const isAdmin = user?.role === "ADMIN";

  const isMainSalesRep = user?.role === "SALES_REP" && user.managerId === null;

  const canAssignLeads = isAdmin || isMainSalesRep;

  const [formData, setFormData] = useState<CreateLeadInput>(initialFormData);

  const [teamMembers, setTeamMembers] = useState<TeamMember[]>([]);
  const [isLoading, setIsLoading] = useState(isEditMode);
  const [isSaving, setIsSaving] = useState(false);

  // Load active Sales Representatives for assignment.
  useEffect(() => {
    if (!canAssignLeads) return;

    const fetchTeamMembers = async () => {
      try {
        const response = await getAllTeamMembers();
        setTeamMembers(response.teamMembers);
      } catch (error) {
        console.error("Failed to load team members:", error);
        toast.error("Failed to load Sales Representatives.");
      }
    };

    fetchTeamMembers();
  }, [canAssignLeads]);

  // Load existing lead when editing.
  useEffect(() => {
    if (!isEditMode || !leadId) return;

    const fetchLead = async () => {
      try {
        const lead = await getLeadById(leadId);

        setFormData({
          firstName: lead.firstName,
          lastName: lead.lastName,
          email: lead.email || "",
          phone: lead.phone || "",
          company: lead.company || "",
          jobTitle: lead.jobTitle || "",
          source: lead.source || "",
          status: lead.status,
          notes: lead.notes || "",
          assignedToId: lead.assignedToId || undefined,
        });
      } catch {
        toast.error("Failed to load lead details.");
        router.push("/leads");
      } finally {
        setIsLoading(false);
      }
    };

    fetchLead();
  }, [isEditMode, leadId, router]);

  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >,
  ) => {
    const { name, value } = e.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!formData.firstName?.trim() || !formData.lastName?.trim()) {
      toast.error("First name and last name are required.");
      return;
    }

    try {
      setIsSaving(true);

      const payload: CreateLeadInput = {
        ...formData,
        assignedToId: canAssignLeads
          ? formData.assignedToId || undefined
          : undefined,
      };

      if (isEditMode && leadId) {
        await updateLead(leadId, payload);
        toast.success("Lead updated successfully.");
        router.push(`/leads/${leadId}`);
      } else {
        await createLead(payload);
        toast.success("Lead created successfully.");
        router.push("/leads");
      }
    } catch (error) {
      console.error("Lead save error:", error);
      toast.error(
        isEditMode ? "Failed to update lead." : "Failed to create lead.",
      );
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-[#244B3C]" />
      </div>
    );
  }

  const inputClasses =
    "w-full rounded-lg border border-gray-300 px-4 py-2.5 text-sm outline-none transition focus:border-[#527C61] focus:ring-2 focus:ring-[#A8BDA5]/40";

  const labelClasses = "mb-2 block text-sm font-medium text-gray-700";

  const availableTeamMembers = teamMembers.filter(
    (member) => member.isActive || member.id === formData.assignedToId,
  );

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div>
        <Link
          href={isEditMode && leadId ? `/leads/${leadId}` : "/leads"}
          className="mb-3 inline-flex items-center gap-2 text-sm text-gray-500 hover:text-[#244B3C]"
        >
          <ArrowLeft size={16} />
          {isEditMode ? "Back to Lead Details" : "Back to Leads"}
        </Link>

        <h1 className="text-2xl font-bold text-gray-900">
          {isEditMode ? "Edit Lead" : "Create New Lead"}
        </h1>

        <p className="mt-1 text-sm text-gray-500">
          {isEditMode
            ? "Update the lead information below."
            : "Enter the details to add a new lead to your CRM."}
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="space-y-6 rounded-xl border border-gray-200 bg-white p-6 shadow-sm"
      >
        <div>
          <h2 className="mb-4 text-lg font-semibold text-gray-900">
            Personal Information
          </h2>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div>
              <label className={labelClasses}>
                First Name <span className="text-red-500">*</span>
              </label>
              <input
                name="firstName"
                value={formData.firstName}
                onChange={handleChange}
                required
                minLength={2}
                maxLength={80}
                placeholder="Enter first name"
                className={inputClasses}
              />
            </div>

            <div>
              <label className={labelClasses}>
                Last Name <span className="text-red-500">*</span>
              </label>
              <input
                name="lastName"
                value={formData.lastName}
                onChange={handleChange}
                required
                minLength={1}
                maxLength={80}
                placeholder="Enter last name"
                className={inputClasses}
              />
            </div>

            <div>
              <label className={labelClasses}>Email Address</label>
              <input
                type="email"
                name="email"
                value={formData.email || ""}
                onChange={handleChange}
                placeholder="example@email.com"
                className={inputClasses}
              />
            </div>

            <div>
              <label className={labelClasses}>Phone Number</label>
              <input
                name="phone"
                value={formData.phone || ""}
                onChange={handleChange}
                maxLength={20}
                placeholder="Enter phone number"
                className={inputClasses}
              />
            </div>
          </div>
        </div>

        <div className="border-t border-gray-100 pt-6">
          <h2 className="mb-4 text-lg font-semibold text-gray-900">
            Company Information
          </h2>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div>
              <label className={labelClasses}>Company Name</label>
              <input
                name="company"
                value={formData.company || ""}
                onChange={handleChange}
                maxLength={120}
                placeholder="Enter company name"
                className={inputClasses}
              />
            </div>

            <div>
              <label className={labelClasses}>Job Title</label>
              <input
                name="jobTitle"
                value={formData.jobTitle || ""}
                onChange={handleChange}
                maxLength={100}
                placeholder="Enter job title"
                className={inputClasses}
              />
            </div>

            <div>
              <label className={labelClasses}>Lead Source</label>
              <input
                name="source"
                value={formData.source || ""}
                onChange={handleChange}
                maxLength={100}
                placeholder="e.g. Website, Referral, LinkedIn"
                className={inputClasses}
              />
            </div>

            <div>
              <label className={labelClasses}>Lead Status</label>
              <select
                name="status"
                value={formData.status || "NEW"}
                onChange={handleChange}
                className={inputClasses}
              >
                <option value="NEW">New</option>
                <option value="CONTACTED">Contacted</option>
                <option value="QUALIFIED">Qualified</option>
                <option value="UNQUALIFIED">Unqualified</option>
              </select>
            </div>
          </div>
        </div>

        {canAssignLeads && (
          <div className="border-t border-gray-100 pt-6">
            <h2 className="mb-4 text-lg font-semibold text-gray-900">
              Assignment
            </h2>

            <div>
              <label className={labelClasses}>
                {isAdmin
                  ? "Assign to Sales Representative"
                  : "Assign to Yourself or Sub Sales Representative"}
              </label>

              <select
                name="assignedToId"
                value={formData.assignedToId || ""}
                onChange={handleChange}
                className={inputClasses}
              >
                <option value="">Unassigned</option>

                {isMainSalesRep && user && (
                  <option value={user.id}>{user.name} (Myself)</option>
                )}

                {availableTeamMembers.map((member) => (
                  <option key={member.id} value={member.id}>
                    {member.name}
                    {!member.isActive ? " (Inactive)" : ""}
                  </option>
                ))}
              </select>

              <p className="mt-2 text-xs text-gray-500">
                Select an active Sales Representative to assign this lead.
              </p>
            </div>
          </div>
        )}

        <div className="border-t border-gray-100 pt-6">
          <h2 className="mb-4 text-lg font-semibold text-gray-900">
            Additional Information
          </h2>

          <div>
            <label className={labelClasses}>Notes</label>
            <textarea
              name="notes"
              value={formData.notes || ""}
              onChange={handleChange}
              rows={4}
              maxLength={2000}
              placeholder="Add any additional notes about this lead..."
              className={inputClasses}
            />
          </div>
        </div>

        <div className="flex flex-col-reverse justify-end gap-3 border-t border-gray-100 pt-6 sm:flex-row">
          <Link
            href={isEditMode && leadId ? `/leads/${leadId}` : "/leads"}
            className="rounded-lg border border-gray-300 px-5 py-2.5 text-center text-sm font-medium text-gray-700 hover:bg-gray-50"
          >
            Cancel
          </Link>

          <button
            type="submit"
            disabled={isSaving}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#244B3C] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#527C61] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isSaving ? (
              <Loader2 size={16} className="animate-spin" />
            ) : (
              <Save size={16} />
            )}

            {isSaving
              ? "Saving..."
              : isEditMode
                ? "Update Lead"
                : "Create Lead"}
          </button>
        </div>
      </form>
    </div>
  );
}
