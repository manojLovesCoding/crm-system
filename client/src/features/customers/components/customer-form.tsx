
"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Loader2, Save } from "lucide-react";
import { toast } from "sonner";

import {
  createCustomer,
  getCustomerById,
  updateCustomer,
} from "@/services/customer.service";

import { getAllTeamMembers } from "@/services/team.service";
import { useAuth } from "@/features/auth/context/auth-context";

import type {
  CustomerStatus,
  CreateCustomerInput,
} from "@/types/customer";
import type { TeamMember } from "@/types/team";

const initialFormData: CreateCustomerInput = {
  firstName: "",
  lastName: "",
  email: "",
  phone: "",
  company: "",
  jobTitle: "",
  address: "",
  city: "",
  state: "",
  country: "",
  status: "ACTIVE",
  notes: "",
};

export default function CustomerForm() {
  const router = useRouter();
  const params = useParams<{ id?: string }>();

  const { user } = useAuth();

  const isAdmin = user?.role === "ADMIN";

  const isMainSalesRep =
    user?.role === "SALES_REP" && user.managerId === null;

  const canAssignCustomers = isAdmin || isMainSalesRep;

  const customerId = params.id;
  const isEditMode = Boolean(customerId);

  const [formData, setFormData] =
    useState<CreateCustomerInput>(initialFormData);

  const [teamMembers, setTeamMembers] = useState<TeamMember[]>([]);
  const [isLoading, setIsLoading] = useState(isEditMode);
  const [isSaving, setIsSaving] = useState(false);

  // Load active Sales Representatives for assignment.
  useEffect(() => {
    if (!canAssignCustomers) return;

    const fetchTeamMembers = async () => {
      try {
        const response = await getAllTeamMembers();
        setTeamMembers(response.teamMembers);
      } catch (error) {
        console.error("Failed to load team members:", error);
        toast.error("Failed to load Sales Representatives.");
      }
    };

    void fetchTeamMembers();
  }, [canAssignCustomers]);

  // Load existing customer when editing.
  useEffect(() => {
    if (!customerId) return;

    const fetchCustomer = async () => {
      try {
        setIsLoading(true);

        const customer = await getCustomerById(customerId);

        setFormData({
          firstName: customer.firstName,
          lastName: customer.lastName,
          email: customer.email || "",
          phone: customer.phone || "",
          company: customer.company || "",
          jobTitle: customer.jobTitle || "",
          address: customer.address || "",
          city: customer.city || "",
          state: customer.state || "",
          country: customer.country || "",
          status: customer.status,
          notes: customer.notes || "",
          assignedToId: customer.assignedToId || undefined,
        });
      } catch (error) {
        console.error("Failed to load customer:", error);
        toast.error("Unable to load customer details.");
        router.push("/customers");
      } finally {
        setIsLoading(false);
      }
    };

    void fetchCustomer();
  }, [customerId, router]);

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

    if (!formData.firstName?.trim() || !formData.lastName?.trim()) {
      toast.error("First name and last name are required.");
      return;
    }

    try {
      setIsSaving(true);

      const payload: CreateCustomerInput = {
        ...formData,
        assignedToId: canAssignCustomers
          ? formData.assignedToId || undefined
          : undefined,
      };

      if (isEditMode && customerId) {
        await updateCustomer(customerId, payload);
        toast.success("Customer updated successfully.");
      } else {
        await createCustomer(payload);
        toast.success("Customer created successfully.");
      }

      router.push("/customers");
    } catch (error) {
      console.error("Failed to save customer:", error);
      toast.error(
        isEditMode
          ? "Unable to update customer. Please try again."
          : "Unable to create customer. Please try again."
      );
    } finally {
      setIsSaving(false);
    }
  };

  const inputClass =
    "w-full rounded-lg border border-gray-200 bg-white px-4 py-2.5 text-sm text-gray-800 outline-none transition placeholder:text-gray-400 focus:border-[#527C61] focus:ring-2 focus:ring-[#A8BDA5]/30";

  const labelClass =
    "mb-1.5 block text-sm font-medium text-gray-700";

  const availableTeamMembers = teamMembers.filter(
    (member) =>
      member.isActive || member.id === formData.assignedToId
  );

  if (isLoading) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="h-8 w-8 animate-spin text-[#244B3C]" />
          <p className="text-sm text-gray-500">
            Loading customer details...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      {/* Heading */}
      <div>
        <Link
          href="/customers"
          className="mb-4 inline-flex items-center gap-2 text-sm font-medium text-gray-500 transition hover:text-[#244B3C]"
        >
          <ArrowLeft size={16} />
          Back to Customers
        </Link>

        <h1 className="text-2xl font-bold text-[#244B3C]">
          {isEditMode ? "Edit Customer" : "Add New Customer"}
        </h1>

        <p className="mt-1 text-sm text-gray-500">
          {isEditMode
            ? "Update the customer's information."
            : "Enter the customer's information to add them to your CRM."}
        </p>
      </div>

      {/* Form */}
      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Personal Information */}
        <section className="rounded-xl border border-[#E5E9E2] bg-white p-6 shadow-sm">
          <div className="mb-6 border-b border-gray-100 pb-4">
            <h2 className="text-lg font-semibold text-[#244B3C]">
              Personal Information
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              Basic contact information about the customer.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            <div>
              <label className={labelClass}>
                First Name <span className="text-red-500">*</span>
              </label>
              <input
                name="firstName"
                value={formData.firstName}
                onChange={handleChange}
                placeholder="Enter first name"
                required
                minLength={2}
                maxLength={80}
                className={inputClass}
              />
            </div>

            <div>
              <label className={labelClass}>
                Last Name <span className="text-red-500">*</span>
              </label>
              <input
                name="lastName"
                value={formData.lastName}
                onChange={handleChange}
                placeholder="Enter last name"
                required
                minLength={1}
                maxLength={80}
                className={inputClass}
              />
            </div>

            <div>
              <label className={labelClass}>Email Address</label>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="customer@example.com"
                className={inputClass}
              />
            </div>

            <div>
              <label className={labelClass}>Phone Number</label>
              <input
                type="tel"
                name="phone"
                value={formData.phone}
                onChange={handleChange}
                placeholder="Enter phone number"
                maxLength={20}
                className={inputClass}
              />
            </div>

            <div>
              <label className={labelClass}>Company</label>
              <input
                name="company"
                value={formData.company}
                onChange={handleChange}
                placeholder="Enter company name"
                maxLength={120}
                className={inputClass}
              />
            </div>

            <div>
              <label className={labelClass}>Job Title</label>
              <input
                name="jobTitle"
                value={formData.jobTitle}
                onChange={handleChange}
                placeholder="Enter job title"
                maxLength={100}
                className={inputClass}
              />
            </div>
          </div>
        </section>

        {/* Address Information */}
        <section className="rounded-xl border border-[#E5E9E2] bg-white p-6 shadow-sm">
          <div className="mb-6 border-b border-gray-100 pb-4">
            <h2 className="text-lg font-semibold text-[#244B3C]">
              Address Information
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              Customer's location and address details.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            <div className="md:col-span-2">
              <label className={labelClass}>Street Address</label>
              <input
                name="address"
                value={formData.address}
                onChange={handleChange}
                placeholder="Enter street address"
                maxLength={300}
                className={inputClass}
              />
            </div>

            <div>
              <label className={labelClass}>City</label>
              <input
                name="city"
                value={formData.city}
                onChange={handleChange}
                placeholder="Enter city"
                maxLength={100}
                className={inputClass}
              />
            </div>

            <div>
              <label className={labelClass}>State</label>
              <input
                name="state"
                value={formData.state}
                onChange={handleChange}
                placeholder="Enter state"
                maxLength={100}
                className={inputClass}
              />
            </div>

            <div>
              <label className={labelClass}>Country</label>
              <input
                name="country"
                value={formData.country}
                onChange={handleChange}
                placeholder="Enter country"
                maxLength={100}
                className={inputClass}
              />
            </div>
          </div>
        </section>

        {/* Assignment */}
        {canAssignCustomers && (
          <section className="rounded-xl border border-[#E5E9E2] bg-white p-6 shadow-sm">
            <div className="mb-6 border-b border-gray-100 pb-4">
              <h2 className="text-lg font-semibold text-[#244B3C]">
                Assignment
              </h2>
              <p className="mt-1 text-sm text-gray-500">
                Assign this customer to yourself or an available Sales Representative.
              </p>
            </div>

            <div>
              <label className={labelClass}>
                {isAdmin
                  ? "Sales Representative"
                  : "Assign to Yourself or Sub Sales Representative"}
              </label>

              <select
                name="assignedToId"
                value={formData.assignedToId || ""}
                onChange={handleChange}
                className={inputClass}
              >
                <option value="">Unassigned</option>

                {isMainSalesRep && user && (
                  <option value={user.id}>
                    {user.name} (Myself)
                  </option>
                )}

                {availableTeamMembers.map((member) => (
                  <option key={member.id} value={member.id}>
                    {member.name}
                    {!member.isActive ? " (Inactive)" : ""}
                  </option>
                ))}
              </select>

              <p className="mt-2 text-xs text-gray-500">
                Select an active Sales Representative to assign this customer.
              </p>
            </div>
          </section>
        )}

        {/* Additional Information */}
        <section className="rounded-xl border border-[#E5E9E2] bg-white p-6 shadow-sm">
          <div className="mb-6 border-b border-gray-100 pb-4">
            <h2 className="text-lg font-semibold text-[#244B3C]">
              Additional Information
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              Customer status and other important notes.
            </p>
          </div>

          <div className="space-y-5">
            <div>
              <label className={labelClass}>Customer Status</label>
              <select
                name="status"
                value={formData.status}
                onChange={(event) =>
                  setFormData((previous) => ({
                    ...previous,
                    status: event.target.value as CustomerStatus,
                  }))
                }
                className={inputClass}
              >
                <option value="ACTIVE">Active</option>
                <option value="INACTIVE">Inactive</option>
              </select>
            </div>

            <div>
              <label className={labelClass}>Notes</label>
              <textarea
                name="notes"
                value={formData.notes}
                onChange={handleChange}
                placeholder="Add any additional information about this customer..."
                rows={5}
                maxLength={2000}
                className={inputClass}
              />
            </div>
          </div>
        </section>

        {/* Actions */}
        <div className="flex flex-col-reverse justify-end gap-3 sm:flex-row">
          <Link
            href="/customers"
            className="rounded-lg border border-gray-200 px-5 py-2.5 text-center text-sm font-medium text-gray-600 transition hover:bg-gray-50"
          >
            Cancel
          </Link>

          <button
            type="submit"
            disabled={isSaving}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#244B3C] px-6 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#527C61] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isSaving ? (
              <Loader2 size={17} className="animate-spin" />
            ) : (
              <Save size={17} />
            )}

            {isSaving
              ? "Saving..."
              : isEditMode
                ? "Update Customer"
                : "Create Customer"}
          </button>
        </div>
      </form>
    </div>
  );
}
