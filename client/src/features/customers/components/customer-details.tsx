
"use client";

import { useCallback, useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  Pencil,
  Trash2,
  Loader2,
  Mail,
  Phone,
  Building2,
  MapPin,
  User,
  Calendar,
  FileText,
  Briefcase,
  AlertCircle,
} from "lucide-react";
import { toast } from "sonner";

import {
  getCustomerById,
  deleteCustomer,
} from "@/services/customer.service";

import type {
  Customer,
  CustomerStatus,
} from "@/types/customer";

export default function CustomerDetails() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const customerId = params.id;

  const [customer, setCustomer] = useState<Customer | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isDeleting, setIsDeleting] = useState(false);
  const [error, setError] = useState("");

  const fetchCustomer = useCallback(async () => {
    try {
      setIsLoading(true);
      setError("");

      const data = await getCustomerById(customerId);
      setCustomer(data);
    } catch (err) {
      console.error("Failed to fetch customer:", err);
      setError("Unable to load customer details.");
    } finally {
      setIsLoading(false);
    }
  }, [customerId]);

  useEffect(() => {
    void fetchCustomer();
  }, [fetchCustomer]);

  const handleDelete = async () => {
    if (!customer) return;

    const confirmed = window.confirm(
      `Are you sure you want to delete ${customer.firstName} ${customer.lastName}?`
    );

    if (!confirmed) return;

    try {
      setIsDeleting(true);

      await deleteCustomer(customer.id);

      toast.success("Customer deleted successfully.");
      router.push("/customers");
    } catch (err) {
      console.error("Failed to delete customer:", err);
      toast.error("Unable to delete customer. Please try again.");
    } finally {
      setIsDeleting(false);
    }
  };

  const getStatusStyles = (status: CustomerStatus) => {
    return status === "ACTIVE"
      ? "bg-green-100 text-green-800"
      : "bg-gray-100 text-gray-700";
  };

  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  };

  const DetailItem = ({
    icon: Icon,
    label,
    value,
  }: {
    icon: React.ElementType;
    label: string;
    value: string | null | undefined;
  }) => (
    <div className="flex gap-3">
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#F0F4EF] text-[#244B3C]">
        <Icon size={18} />
      </div>

      <div className="min-w-0">
        <p className="text-xs font-medium uppercase tracking-wide text-gray-400">
          {label}
        </p>
        <p className="mt-1 break-words text-sm font-medium text-gray-800">
          {value || "Not provided"}
        </p>
      </div>
    </div>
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

  if (error || !customer) {
    return (
      <div className="flex min-h-[400px] flex-col items-center justify-center gap-4">
        <AlertCircle className="h-10 w-10 text-red-500" />

        <p className="text-sm text-gray-600">
          {error || "Customer not found."}
        </p>

        <div className="flex gap-3">
          <button
            onClick={fetchCustomer}
            className="rounded-lg bg-[#244B3C] px-4 py-2 text-sm font-medium text-white hover:bg-[#527C61]"
          >
            Try Again
          </button>

          <Link
            href="/customers"
            className="rounded-lg border border-gray-200 px-4 py-2 text-sm font-medium text-gray-600 hover:bg-gray-50"
          >
            Back to Customers
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      {/* Page Header */}
      <div>
        <Link
          href="/customers"
          className="mb-4 inline-flex items-center gap-2 text-sm font-medium text-gray-500 transition hover:text-[#244B3C]"
        >
          <ArrowLeft size={16} />
          Back to Customers
        </Link>

        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h1 className="text-2xl font-bold text-[#244B3C]">
              Customer Details
            </h1>
            <p className="mt-1 text-sm text-gray-500">
              View and manage customer information.
            </p>
          </div>

          <div className="flex gap-2">
            <Link
              href={`/customers/${customer.id}/edit`}
              className="inline-flex items-center gap-2 rounded-lg bg-[#244B3C] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#527C61]"
            >
              <Pencil size={16} />
              Edit Customer
            </Link>

            <button
              onClick={handleDelete}
              disabled={isDeleting}
              className="inline-flex items-center gap-2 rounded-lg border border-red-200 px-4 py-2.5 text-sm font-semibold text-red-600 transition hover:bg-red-50 disabled:opacity-50"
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

      {/* Customer Profile */}
      <div className="rounded-xl border border-[#E5E9E2] bg-white p-6 shadow-sm">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
          <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl bg-[#E8EFE7] text-2xl font-bold text-[#244B3C]">
            {customer.firstName.charAt(0)}
            {customer.lastName.charAt(0)}
          </div>

          <div className="flex-1">
            <h2 className="text-xl font-bold text-gray-800">
              {customer.firstName} {customer.lastName}
            </h2>

            <p className="mt-1 text-sm text-gray-500">
              {customer.jobTitle || "Customer"}
              {customer.company ? ` at ${customer.company}` : ""}
            </p>

            <div className="mt-3 flex flex-wrap items-center gap-3">
              <span
                className={`rounded-full px-3 py-1 text-xs font-semibold ${getStatusStyles(
                  customer.status
                )}`}
              >
                {customer.status}
              </span>

              <span className="text-xs text-gray-400">
                Customer since {formatDate(customer.createdAt)}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Personal and Contact Information */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <section className="rounded-xl border border-[#E5E9E2] bg-white p-6 shadow-sm">
          <div className="mb-6 flex items-center gap-3 border-b border-gray-100 pb-4">
            <User className="text-[#244B3C]" size={20} />
            <h3 className="font-semibold text-[#244B3C]">
              Contact Information
            </h3>
          </div>

          <div className="space-y-6">
            <DetailItem
              icon={Mail}
              label="Email Address"
              value={customer.email}
            />

            <DetailItem
              icon={Phone}
              label="Phone Number"
              value={customer.phone}
            />

            <DetailItem
              icon={Building2}
              label="Company"
              value={customer.company}
            />

            <DetailItem
              icon={Briefcase}
              label="Job Title"
              value={customer.jobTitle}
            />
          </div>
        </section>

        {/* Address */}
        <section className="rounded-xl border border-[#E5E9E2] bg-white p-6 shadow-sm">
          <div className="mb-6 flex items-center gap-3 border-b border-gray-100 pb-4">
            <MapPin className="text-[#244B3C]" size={20} />
            <h3 className="font-semibold text-[#244B3C]">
              Address Information
            </h3>
          </div>

          <div className="space-y-6">
            <DetailItem
              icon={MapPin}
              label="Street Address"
              value={customer.address}
            />

            <DetailItem
              icon={Building2}
              label="City"
              value={customer.city}
            />

            <DetailItem
              icon={MapPin}
              label="State"
              value={customer.state}
            />

            <DetailItem
              icon={MapPin}
              label="Country"
              value={customer.country}
            />
          </div>
        </section>
      </div>

      {/* Additional Information */}
      <section className="rounded-xl border border-[#E5E9E2] bg-white p-6 shadow-sm">
        <div className="mb-6 flex items-center gap-3 border-b border-gray-100 pb-4">
          <FileText className="text-[#244B3C]" size={20} />
          <h3 className="font-semibold text-[#244B3C]">
            Additional Information
          </h3>
        </div>

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
          <DetailItem
            icon={User}
            label="Assigned To"
            value={customer.assignedTo?.name}
          />

          <DetailItem
            icon={User}
            label="Created By"
            value={customer.createdBy?.name}
          />

          <DetailItem
            icon={Calendar}
            label="Created At"
            value={formatDate(customer.createdAt)}
          />

          <DetailItem
            icon={Calendar}
            label="Last Updated"
            value={formatDate(customer.updatedAt)}
          />
        </div>

        <div className="mt-6 border-t border-gray-100 pt-5">
          <p className="mb-2 text-xs font-medium uppercase tracking-wide text-gray-400">
            Customer Notes
          </p>

          <p className="whitespace-pre-wrap text-sm leading-6 text-gray-700">
            {customer.notes || "No notes available."}
          </p>
        </div>
      </section>
    </div>
  );
}
