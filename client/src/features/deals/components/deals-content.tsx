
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
  TrendingUp,
  Trophy,
  BriefcaseBusiness,
  IndianRupee,
} from "lucide-react";
import { toast } from "sonner";

import { getAllDeals, deleteDeal } from "@/services/deal.service";
import type { Deal, DealStage } from "@/types/deal";

const stages: DealStage[] = [
  "PROSPECTING",
  "QUALIFICATION",
  "PROPOSAL",
  "NEGOTIATION",
  "WON",
  "LOST",
];

const stageStyles: Record<DealStage, string> = {
  PROSPECTING: "bg-gray-100 text-gray-700",
  QUALIFICATION: "bg-blue-100 text-blue-700",
  PROPOSAL: "bg-purple-100 text-purple-700",
  NEGOTIATION: "bg-orange-100 text-orange-700",
  WON: "bg-green-100 text-green-700",
  LOST: "bg-red-100 text-red-700",
};

const formatCurrency = (amount: number | string) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Number(amount) || 0);

const formatStage = (stage: DealStage) =>
  stage.charAt(0) + stage.slice(1).toLowerCase();

const formatDate = (date: string | null) => {
  if (!date) return "Not set";

  return new Date(date).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

export default function DealsContent() {
  const [deals, setDeals] = useState<Deal[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [selectedStage, setSelectedStage] = useState("ALL");
  const [isDeleting, setIsDeleting] = useState<string | null>(null);

  const fetchDeals = useCallback(async () => {
    try {
      setIsLoading(true);
      const response = await getAllDeals();
      setDeals(response.deals);
    } catch (error) {
      console.error("Failed to fetch deals:", error);
      toast.error("Failed to load deals.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchDeals();
  }, [fetchDeals]);

  const filteredDeals = useMemo(() => {
    return deals.filter((deal) => {
      const searchTerm = search.toLowerCase();

      const matchesSearch =
        deal.title.toLowerCase().includes(searchTerm) ||
        deal.description?.toLowerCase().includes(searchTerm) ||
        deal.customer?.firstName.toLowerCase().includes(searchTerm) ||
        deal.customer?.lastName.toLowerCase().includes(searchTerm) ||
        deal.customer?.company?.toLowerCase().includes(searchTerm) ||
        deal.lead?.firstName.toLowerCase().includes(searchTerm) ||
        deal.lead?.lastName.toLowerCase().includes(searchTerm);

      const matchesStage =
        selectedStage === "ALL" || deal.stage === selectedStage;

      return Boolean(matchesSearch) && matchesStage;
    });
  }, [deals, search, selectedStage]);

  const totalValue = deals.reduce(
    (total, deal) => total + Number(deal.amount),
    0
  );

  const wonDeals = deals.filter((deal) => deal.stage === "WON");
  const wonValue = wonDeals.reduce(
    (total, deal) => total + Number(deal.amount),
    0
  );

  const handleDelete = async (deal: Deal) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${deal.title}"?`
    );

    if (!confirmed) return;

    try {
      setIsDeleting(deal.id);
      await deleteDeal(deal.id);

      setDeals((current) =>
        current.filter((item) => item.id !== deal.id)
      );

      toast.success("Deal deleted successfully.");
    } catch (error) {
      console.error("Failed to delete deal:", error);
      toast.error("Failed to delete deal.");
    } finally {
      setIsDeleting(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Page Heading */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-[#244B3C]">
            Deal Management
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Track opportunities and manage your sales pipeline.
          </p>
        </div>

        <Link
          href="/deals/new"
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#244B3C] px-4 py-2.5 text-sm font-medium text-white transition hover:bg-[#527C61]"
        >
          <Plus size={18} />
          Create Deal
        </Link>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-gray-500">Total Deals</p>
            <BriefcaseBusiness className="text-[#527C61]" size={21} />
          </div>
          <p className="mt-3 text-2xl font-bold text-[#244B3C]">
            {deals.length}
          </p>
          <p className="mt-1 text-xs text-gray-400">All opportunities</p>
        </div>

        <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-gray-500">
              Pipeline Value
            </p>
            <IndianRupee className="text-[#527C61]" size={21} />
          </div>
          <p className="mt-3 text-2xl font-bold text-[#244B3C]">
            {formatCurrency(totalValue)}
          </p>
          <p className="mt-1 text-xs text-gray-400">Total deal value</p>
        </div>

        <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-gray-500">Won Deals</p>
            <Trophy className="text-green-600" size={21} />
          </div>
          <p className="mt-3 text-2xl font-bold text-[#244B3C]">
            {wonDeals.length}
          </p>
          <p className="mt-1 text-xs text-gray-400">Successfully closed</p>
        </div>

        <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-gray-500">Won Value</p>
            <TrendingUp className="text-green-600" size={21} />
          </div>
          <p className="mt-3 text-2xl font-bold text-[#244B3C]">
            {formatCurrency(wonValue)}
          </p>
          <p className="mt-1 text-xs text-gray-400">Revenue from won deals</p>
        </div>
      </div>

      {/* Deals Table */}
      <div className="overflow-hidden rounded-xl border border-gray-100 bg-white shadow-sm">
        <div className="flex flex-col gap-3 border-b border-gray-100 p-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-semibold text-[#244B3C]">
              All Deals
            </h2>
            <p className="mt-1 text-xs text-gray-400">
              {filteredDeals.length} deals found
            </p>
          </div>

          <div className="flex flex-col gap-2 sm:flex-row">
            <div className="relative">
              <Search
                size={17}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
              />
              <input
                type="text"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search deals..."
                className="w-full rounded-lg border border-gray-200 py-2 pl-9 pr-3 text-sm outline-none focus:border-[#527C61] sm:w-56"
              />
            </div>

            <select
              value={selectedStage}
              onChange={(event) => setSelectedStage(event.target.value)}
              className="rounded-lg border border-gray-200 px-3 py-2 text-sm outline-none focus:border-[#527C61]"
            >
              <option value="ALL">All Stages</option>
              {stages.map((stage) => (
                <option key={stage} value={stage}>
                  {formatStage(stage)}
                </option>
              ))}
            </select>

            <button
              onClick={fetchDeals}
              disabled={isLoading}
              className="inline-flex items-center justify-center gap-2 rounded-lg border border-gray-200 px-3 py-2 text-sm text-gray-600 hover:bg-gray-50 disabled:opacity-50"
            >
              <RefreshCw
                size={16}
                className={isLoading ? "animate-spin" : ""}
              />
              Refresh
            </button>
          </div>
        </div>

        {isLoading ? (
          <div className="flex min-h-60 items-center justify-center">
            <div className="h-8 w-8 animate-spin rounded-full border-4 border-[#A8BDA5] border-t-[#244B3C]" />
          </div>
        ) : filteredDeals.length === 0 ? (
          <div className="flex min-h-60 flex-col items-center justify-center px-5 text-center">
            <BriefcaseBusiness size={38} className="text-gray-300" />
            <h3 className="mt-3 font-semibold text-gray-700">
              No deals found
            </h3>
            <p className="mt-1 text-sm text-gray-400">
              Try changing your search or create a new deal.
            </p>
            <Link
              href="/deals/new"
              className="mt-4 text-sm font-medium text-[#527C61] hover:underline"
            >
              Create your first deal
            </Link>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[1000px] text-left text-sm">
              <thead className="bg-[#F7F4EA] text-xs uppercase text-gray-500">
                <tr>
                  <th className="px-5 py-4 font-semibold">Deal</th>
                  <th className="px-5 py-4 font-semibold">Customer / Lead</th>
                  <th className="px-5 py-4 font-semibold">Amount</th>
                  <th className="px-5 py-4 font-semibold">Stage</th>
                  <th className="px-5 py-4 font-semibold">Assigned To</th>
                  <th className="px-5 py-4 font-semibold">Expected Close</th>
                  <th className="px-5 py-4 text-right font-semibold">
                    Actions
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-100">
                {filteredDeals.map((deal) => {
                  const contact = deal.customer
                    ? `${deal.customer.firstName} ${deal.customer.lastName}`
                    : deal.lead
                      ? `${deal.lead.firstName} ${deal.lead.lastName}`
                      : "Not linked";

                  return (
                    <tr
                      key={deal.id}
                      className="transition hover:bg-gray-50"
                    >
                      <td className="px-5 py-4">
                        <p className="font-medium text-gray-800">
                          {deal.title}
                        </p>
                        <p className="mt-1 max-w-48 truncate text-xs text-gray-400">
                          {deal.description || "No description"}
                        </p>
                      </td>

                      <td className="px-5 py-4">
                        <p className="text-gray-700">{contact}</p>
                        <p className="mt-1 text-xs text-gray-400">
                          {deal.customer ? "Customer" : deal.lead ? "Lead" : "-"}
                        </p>
                      </td>

                      <td className="px-5 py-4 font-medium text-gray-800">
                        {formatCurrency(deal.amount)}
                      </td>

                      <td className="px-5 py-4">
                        <span
                          className={`rounded-full px-3 py-1 text-xs font-medium ${stageStyles[deal.stage]}`}
                        >
                          {formatStage(deal.stage)}
                        </span>
                      </td>

                      <td className="px-5 py-4 text-gray-600">
                        {deal.assignedTo?.name || "Unassigned"}
                      </td>

                      <td className="px-5 py-4 text-gray-600">
                        {formatDate(deal.expectedCloseDate)}
                      </td>

                      <td className="px-5 py-4">
                        <div className="flex items-center justify-end gap-2">
                          <Link
                            href={`/deals/${deal.id}`}
                            title="View deal"
                            className="rounded-lg p-2 text-gray-500 hover:bg-green-50 hover:text-[#244B3C]"
                          >
                            <Eye size={17} />
                          </Link>

                          <Link
                            href={`/deals/${deal.id}/edit`}
                            title="Edit deal"
                            className="rounded-lg p-2 text-gray-500 hover:bg-blue-50 hover:text-blue-600"
                          >
                            <Pencil size={17} />
                          </Link>

                          <button
                            onClick={() => void handleDelete(deal)}
                            disabled={isDeleting === deal.id}
                            title="Delete deal"
                            className="rounded-lg p-2 text-gray-500 hover:bg-red-50 hover:text-red-600 disabled:opacity-50"
                          >
                            {isDeleting === deal.id ? (
                              <RefreshCw size={17} className="animate-spin" />
                            ) : (
                              <Trash2 size={17} />
                            )}
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
