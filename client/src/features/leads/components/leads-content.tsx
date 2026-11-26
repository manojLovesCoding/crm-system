"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  Plus,
  Search,
  RefreshCw,
  Eye,
  Pencil,
  Trash2,
  Users,
} from "lucide-react";
import { toast } from "sonner";

import { getAllLeads, deleteLead } from "@/services/lead.service";
import type { Lead, LeadStatus } from "@/types/lead";

const statusStyles: Record<LeadStatus, string> = {
  NEW: "bg-blue-50 text-blue-700",
  CONTACTED: "bg-amber-50 text-amber-700",
  QUALIFIED: "bg-green-50 text-green-700",
  UNQUALIFIED: "bg-red-50 text-red-700",
};

const statusLabels: Record<LeadStatus, string> = {
  NEW: "New",
  CONTACTED: "Contacted",
  QUALIFIED: "Qualified",
  UNQUALIFIED: "Unqualified",
};

export default function LeadsContent() {
  const [leads, setLeads] = useState<Lead[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const fetchLeads = useCallback(async () => {
    try {
      setIsLoading(true);
      const response = await getAllLeads();
      setLeads(response.leads);
    } catch (error) {
      console.error("Fetch leads error:", error);
      toast.error("Failed to load leads.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchLeads();
  }, [fetchLeads]);

  const filteredLeads = useMemo(() => {
    return leads.filter((lead) => {
      const searchValue = search.toLowerCase();

      const matchesSearch = [
        lead.firstName,
        lead.lastName,
        lead.email,
        lead.company,
        lead.phone,
      ].some((value) => value?.toLowerCase().includes(searchValue));

      const matchesStatus =
        statusFilter === "ALL" || lead.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [leads, search, statusFilter]);

  const handleDelete = async (lead: Lead) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete ${lead.firstName} ${lead.lastName}?`,
    );

    if (!confirmed) return;

    try {
      setDeletingId(lead.id);
      await deleteLead(lead.id);

      setLeads((previous) => previous.filter((item) => item.id !== lead.id));

      toast.success("Lead deleted successfully.");
    } catch (error) {
      console.error("Delete lead error:", error);
      toast.error("Failed to delete lead.");
    } finally {
      setDeletingId(null);
    }
  };

  const totalQualified = leads.filter(
    (lead) => lead.status === "QUALIFIED",
  ).length;

  return (
    <div className="space-y-7">
      {/* Page Heading */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-[#244B3C]">
            Leads Management
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Manage and track your potential customers.
          </p>
        </div>

        <Link
          href="/leads/new"
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#244B3C] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#527C61]"
        >
          <Plus size={18} />
          Add New Lead
        </Link>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="rounded-2xl border border-[#E7E5DA] bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Total Leads</p>
              <h3 className="mt-2 text-3xl font-bold text-[#244B3C]">
                {leads.length}
              </h3>
            </div>
            <div className="rounded-xl bg-[#EAF0E8] p-3 text-[#244B3C]">
              <Users size={23} />
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-[#E7E5DA] bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Qualified Leads</p>
              <h3 className="mt-2 text-3xl font-bold text-[#244B3C]">
                {totalQualified}
              </h3>
            </div>
            <div className="rounded-xl bg-green-50 p-3 text-green-700">
              <Users size={23} />
            </div>
          </div>
        </div>
      </div>

      {/* Search and Filter */}
      <div className="rounded-2xl border border-[#E7E5DA] bg-white p-5 shadow-sm">
        <div className="flex flex-col gap-4 md:flex-row">
          <div className="relative flex-1">
            <Search
              size={18}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
            />
            <input
              type="text"
              placeholder="Search by name, email, company or phone..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              className="w-full rounded-xl border border-gray-200 py-3 pl-11 pr-4 text-sm outline-none transition focus:border-[#527C61] focus:ring-2 focus:ring-[#527C61]/10"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value)}
            className="rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-700 outline-none focus:border-[#527C61]"
          >
            <option value="ALL">All Statuses</option>
            <option value="NEW">New</option>
            <option value="CONTACTED">Contacted</option>
            <option value="QUALIFIED">Qualified</option>
            <option value="UNQUALIFIED">Unqualified</option>
          </select>

          <button
            type="button"
            onClick={fetchLeads}
            disabled={isLoading}
            className="flex items-center justify-center gap-2 rounded-xl border border-gray-200 px-4 py-3 text-sm text-gray-600 transition hover:bg-gray-50 disabled:opacity-50"
          >
            <RefreshCw size={17} className={isLoading ? "animate-spin" : ""} />
            Refresh
          </button>
        </div>
      </div>

      {/* Leads Table */}
      <div className="overflow-hidden rounded-2xl border border-[#E7E5DA] bg-white shadow-sm">
        <div className="flex items-center justify-between border-b border-gray-100 px-6 py-5">
          <div>
            <h3 className="font-semibold text-[#244B3C]">All Leads</h3>
            <p className="mt-1 text-xs text-gray-500">
              {filteredLeads.length} leads found
            </p>
          </div>
        </div>

        {isLoading ? (
          <div className="flex min-h-64 items-center justify-center">
            <RefreshCw className="animate-spin text-[#527C61]" size={28} />
          </div>
        ) : filteredLeads.length === 0 ? (
          <div className="flex min-h-64 flex-col items-center justify-center px-6 text-center">
            <Users size={40} className="text-gray-300" />
            <h3 className="mt-4 font-semibold text-[#244B3C]">
              No leads found
            </h3>
            <p className="mt-1 text-sm text-gray-500">
              Try changing your search or add a new lead.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[850px] text-left">
              <thead className="bg-[#F8F8F4] text-xs uppercase tracking-wide text-gray-500">
                <tr>
                  <th className="px-6 py-4 font-semibold">Lead</th>
                  <th className="px-6 py-4 font-semibold">Company</th>
                  <th className="px-6 py-4 font-semibold">Source</th>
                  <th className="px-6 py-4 font-semibold">Assigned To</th>
                  <th className="px-6 py-4 font-semibold">Status</th>
                  <th className="px-6 py-4 text-right font-semibold">
                    Actions
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-100">
                {filteredLeads.map((lead) => (
                  <tr key={lead.id} className="transition hover:bg-[#FAFAF7]">
                    <td className="px-6 py-4">
                      <p className="font-semibold text-[#244B3C]">
                        {lead.firstName} {lead.lastName}
                      </p>
                      <p className="mt-1 text-xs text-gray-500">
                        {lead.email || lead.phone || "No contact details"}
                      </p>
                    </td>

                    <td className="px-6 py-4 text-sm text-gray-600">
                      {lead.company || "—"}
                    </td>

                    <td className="px-6 py-4 text-sm text-gray-600">
                      {lead.source || "—"}
                    </td>

                    <td className="px-6 py-4 text-sm text-gray-600">
                      {lead.assignedTo?.name || "Unassigned"}
                    </td>

                    <td className="px-6 py-4">
                      <span
                        className={`rounded-full px-3 py-1.5 text-xs font-semibold ${statusStyles[lead.status]}`}
                      >
                        {statusLabels[lead.status]}
                      </span>
                    </td>

                    <td className="px-6 py-4">
                      <div className="flex items-center justify-end gap-2">
                        <Link
                          href={`/leads/${lead.id}`}
                          title="View lead"
                          className="rounded-lg p-2 text-gray-500 transition hover:bg-[#EAF0E8] hover:text-[#244B3C]"
                        >
                          <Eye size={17} />
                        </Link>

                        <Link
                          href={`/leads/${lead.id}/edit`}
                          title="Edit lead"
                          className="rounded-lg p-2 text-gray-500 transition hover:bg-amber-50 hover:text-amber-700"
                        >
                          <Pencil size={17} />
                        </Link>

                        <button
                          type="button"
                          title="Delete lead"
                          onClick={() => handleDelete(lead)}
                          disabled={deletingId === lead.id}
                          className="rounded-lg p-2 text-gray-500 transition hover:bg-red-50 hover:text-red-600 disabled:opacity-40"
                        >
                          <Trash2 size={17} />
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
