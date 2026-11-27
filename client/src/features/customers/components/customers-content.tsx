
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  Search,
  Plus,
  Users,
  UserCheck,
  Building2,
  Eye,
  Pencil,
  Trash2,
  RefreshCw,
  Loader2,
  AlertCircle,
  Mail,
  Phone,
} from "lucide-react";
import { toast } from "sonner";

import {
  getAllCustomers,
  deleteCustomer,
} from "@/services/customer.service";

import type {
  Customer,
  CustomerStatus,
} from "@/types/customer";

export default function CustomersContent() {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<
    "ALL" | CustomerStatus
  >("ALL");

  const fetchCustomers = useCallback(async () => {
    try {
      setIsLoading(true);
      setError("");

      const response = await getAllCustomers();
      setCustomers(response.customers);
    } catch (err) {
      console.error("Failed to fetch customers:", err);
      setError("Unable to load customers. Please try again.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchCustomers();
  }, [fetchCustomers]);

  const filteredCustomers = useMemo(() => {
    return customers.filter((customer) => {
      const fullName =
        `${customer.firstName} ${customer.lastName}`.toLowerCase();

      const search = searchTerm.toLowerCase();

      const matchesSearch =
        fullName.includes(search) ||
        customer.email?.toLowerCase().includes(search) ||
        customer.phone?.toLowerCase().includes(search) ||
        customer.company?.toLowerCase().includes(search);

      const matchesStatus =
        statusFilter === "ALL" ||
        customer.status === statusFilter;

      return Boolean(matchesSearch) && matchesStatus;
    });
  }, [customers, searchTerm, statusFilter]);

  const activeCustomers = customers.filter(
    (customer) => customer.status === "ACTIVE"
  ).length;

  const inactiveCustomers = customers.filter(
    (customer) => customer.status === "INACTIVE"
  ).length;

  const handleDelete = async (customer: Customer) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete ${customer.firstName} ${customer.lastName}?`
    );

    if (!confirmed) return;

    try {
      await deleteCustomer(customer.id);

      setCustomers((previous) =>
        previous.filter((item) => item.id !== customer.id)
      );

      toast.success("Customer deleted successfully.");
    } catch (err) {
      console.error("Failed to delete customer:", err);
      toast.error("Unable to delete customer. Please try again.");
    }
  };

  const getStatusStyles = (status: CustomerStatus) => {
    return status === "ACTIVE"
      ? "bg-green-100 text-green-800"
      : "bg-gray-100 text-gray-700";
  };

  if (isLoading) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="h-8 w-8 animate-spin text-[#244B3C]" />
          <p className="text-sm text-gray-500">
            Loading customers...
          </p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex min-h-[400px] flex-col items-center justify-center gap-4">
        <AlertCircle className="h-10 w-10 text-red-500" />
        <p className="text-sm text-gray-600">{error}</p>

        <button
          onClick={fetchCustomers}
          className="flex items-center gap-2 rounded-lg bg-[#244B3C] px-4 py-2 text-sm font-medium text-white hover:bg-[#527C61]"
        >
          <RefreshCw size={16} />
          Try Again
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Page Heading */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-[#244B3C]">
            Customers
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Manage and maintain your customer relationships.
          </p>
        </div>

        <Link
          href="/customers/new"
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#244B3C] px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#527C61]"
        >
          <Plus size={18} />
          Add Customer
        </Link>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <div className="rounded-xl border border-[#E5E9E2] bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500">
                Total Customers
              </p>
              <h2 className="mt-2 text-3xl font-bold text-[#244B3C]">
                {customers.length}
              </h2>
            </div>
            <div className="rounded-xl bg-[#F0F4EF] p-3 text-[#244B3C]">
              <Users size={24} />
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-[#E5E9E2] bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500">
                Active Customers
              </p>
              <h2 className="mt-2 text-3xl font-bold text-green-700">
                {activeCustomers}
              </h2>
            </div>
            <div className="rounded-xl bg-green-50 p-3 text-green-700">
              <UserCheck size={24} />
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-[#E5E9E2] bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500">
                Inactive Customers
              </p>
              <h2 className="mt-2 text-3xl font-bold text-gray-600">
                {inactiveCustomers}
              </h2>
            </div>
            <div className="rounded-xl bg-gray-100 p-3 text-gray-600">
              <Building2 size={24} />
            </div>
          </div>
        </div>
      </div>

      {/* Customer Table */}
      <div className="overflow-hidden rounded-xl border border-[#E5E9E2] bg-white shadow-sm">
        {/* Search and Filters */}
        <div className="flex flex-col gap-3 border-b border-gray-100 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative w-full sm:max-w-sm">
            <Search
              size={18}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
            />

            <input
              type="text"
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
              placeholder="Search customers..."
              className="w-full rounded-lg border border-gray-200 py-2.5 pl-10 pr-4 text-sm outline-none transition focus:border-[#527C61] focus:ring-2 focus:ring-[#A8BDA5]/30"
            />
          </div>

          <div className="flex items-center gap-2">
            <select
              value={statusFilter}
              onChange={(event) =>
                setStatusFilter(
                  event.target.value as "ALL" | CustomerStatus
                )
              }
              className="rounded-lg border border-gray-200 bg-white px-3 py-2.5 text-sm text-gray-700 outline-none focus:border-[#527C61]"
            >
              <option value="ALL">All Statuses</option>
              <option value="ACTIVE">Active</option>
              <option value="INACTIVE">Inactive</option>
            </select>

            <button
              onClick={fetchCustomers}
              title="Refresh customers"
              className="rounded-lg border border-gray-200 p-2.5 text-gray-600 transition hover:bg-[#F0F4EF] hover:text-[#244B3C]"
            >
              <RefreshCw size={18} />
            </button>
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full min-w-[850px] text-left">
            <thead className="bg-[#F7F4EA]">
              <tr>
                <th className="px-5 py-4 text-xs font-semibold uppercase tracking-wider text-gray-600">
                  Customer
                </th>
                <th className="px-5 py-4 text-xs font-semibold uppercase tracking-wider text-gray-600">
                  Company
                </th>
                <th className="px-5 py-4 text-xs font-semibold uppercase tracking-wider text-gray-600">
                  Contact
                </th>
                <th className="px-5 py-4 text-xs font-semibold uppercase tracking-wider text-gray-600">
                  Assigned To
                </th>
                <th className="px-5 py-4 text-xs font-semibold uppercase tracking-wider text-gray-600">
                  Status
                </th>
                <th className="px-5 py-4 text-right text-xs font-semibold uppercase tracking-wider text-gray-600">
                  Actions
                </th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-100">
              {filteredCustomers.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-5 py-16 text-center">
                    <Users className="mx-auto mb-3 h-10 w-10 text-gray-300" />

                    <p className="font-medium text-gray-700">
                      No customers found
                    </p>

                    <p className="mt-1 text-sm text-gray-500">
                      {searchTerm || statusFilter !== "ALL"
                        ? "Try adjusting your search or filters."
                        : "Start by adding your first customer."}
                    </p>
                  </td>
                </tr>
              ) : (
                filteredCustomers.map((customer) => (
                  <tr
                    key={customer.id}
                    className="transition hover:bg-[#FAFBF8]"
                  >
                    {/* Customer Name */}
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#E8EFE7] font-semibold text-[#244B3C]">
                          {customer.firstName.charAt(0)}
                          {customer.lastName.charAt(0)}
                        </div>

                        <div>
                          <p className="font-semibold text-gray-800">
                            {customer.firstName} {customer.lastName}
                          </p>
                          <p className="text-xs text-gray-500">
                            {customer.jobTitle || "Customer"}
                          </p>
                        </div>
                      </div>
                    </td>

                    {/* Company */}
                    <td className="px-5 py-4">
                      <p className="text-sm font-medium text-gray-700">
                        {customer.company || "—"}
                      </p>
                      <p className="text-xs text-gray-500">
                        {[customer.city, customer.country]
                          .filter(Boolean)
                          .join(", ") || "—"}
                      </p>
                    </td>

                    {/* Contact */}
                    <td className="px-5 py-4">
                      <div className="space-y-1">
                        {customer.email ? (
                          <p className="flex items-center gap-2 text-sm text-gray-600">
                            <Mail size={13} className="shrink-0 text-gray-400" />
                            {customer.email}
                          </p>
                        ) : null}

                        {customer.phone ? (
                          <p className="flex items-center gap-2 text-sm text-gray-600">
                            <Phone size={13} className="shrink-0 text-gray-400" />
                            {customer.phone}
                          </p>
                        ) : null}

                        {!customer.email && !customer.phone && (
                          <span className="text-sm text-gray-400">
                            No contact details
                          </span>
                        )}
                      </div>
                    </td>

                    {/* Assigned To */}
                    <td className="px-5 py-4 text-sm text-gray-600">
                      {customer.assignedTo?.name || "Unassigned"}
                    </td>

                    {/* Status */}
                    <td className="px-5 py-4">
                      <span
                        className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${getStatusStyles(
                          customer.status
                        )}`}
                      >
                        {customer.status}
                      </span>
                    </td>

                    {/* Actions */}
                    <td className="px-5 py-4">
                      <div className="flex items-center justify-end gap-2">
                        <Link
                          href={`/customers/${customer.id}`}
                          title="View customer"
                          className="rounded-lg p-2 text-gray-500 transition hover:bg-[#E8EFE7] hover:text-[#244B3C]"
                        >
                          <Eye size={17} />
                        </Link>

                        <Link
                          href={`/customers/${customer.id}/edit`}
                          title="Edit customer"
                          className="rounded-lg p-2 text-gray-500 transition hover:bg-amber-50 hover:text-amber-700"
                        >
                          <Pencil size={17} />
                        </Link>

                        <button
                          onClick={() => handleDelete(customer)}
                          title="Delete customer"
                          className="rounded-lg p-2 text-gray-500 transition hover:bg-red-50 hover:text-red-600"
                        >
                          <Trash2 size={17} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Table Footer */}
        <div className="border-t border-gray-100 px-5 py-4">
          <p className="text-sm text-gray-500">
            Showing{" "}
            <span className="font-semibold text-gray-700">
              {filteredCustomers.length}
            </span>{" "}
            of{" "}
            <span className="font-semibold text-gray-700">
              {customers.length}
            </span>{" "}
            customers
          </p>
        </div>
      </div>
    </div>
  );
}
