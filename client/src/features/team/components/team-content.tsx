
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  Plus,
  Search,
  RefreshCw,
  Eye,
  Pencil,
  Users,
  UserCheck,
  UserX,
} from "lucide-react";
import { toast } from "sonner";

import { useAuth } from "@/features/auth/context/auth-context";
import { getAllTeamMembers, updateTeamMember } from "@/services/team.service";
import type { TeamMember } from "@/types/team";

export default function TeamContent() {
  const { user, isLoading: isAuthLoading } = useAuth();

  const [teamMembers, setTeamMembers] = useState<TeamMember[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const isAdmin = user?.role === "ADMIN";
  const isMainSalesRep =
    user?.role === "SALES_REP" && user.managerId === null;

  const canManageTeam = isAdmin || isMainSalesRep;

  const addEmployeeLabel = isAdmin
    ? "Add Main Sales Representative"
    : "Add Sub Sales Representative";

  const fetchTeamMembers = useCallback(async () => {
    try {
      setIsLoading(true);

      const response = await getAllTeamMembers();
      setTeamMembers(response.teamMembers);
    } catch (error) {
      console.error("Fetch team members error:", error);
      toast.error("Failed to load team members.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!isAuthLoading && canManageTeam) {
      fetchTeamMembers();
    } else if (!isAuthLoading) {
      setTeamMembers([]);
      setIsLoading(false);
    }
  }, [isAuthLoading, canManageTeam, fetchTeamMembers]);

  const filteredMembers = useMemo(() => {
    return teamMembers.filter((member) => {
      const searchValue = search.toLowerCase();

      const matchesSearch = [member.name, member.email].some((value) =>
        value.toLowerCase().includes(searchValue)
      );

      const matchesStatus =
        statusFilter === "ALL" ||
        (statusFilter === "ACTIVE" && member.isActive) ||
        (statusFilter === "INACTIVE" && !member.isActive);

      return matchesSearch && matchesStatus;
    });
  }, [teamMembers, search, statusFilter]);

  const totalActive = teamMembers.filter((member) => member.isActive).length;
  const totalInactive = teamMembers.length - totalActive;

  const handleToggleStatus = async (member: TeamMember) => {
    const action = member.isActive ? "deactivate" : "activate";

    const confirmed = window.confirm(
      `Are you sure you want to ${action} ${member.name}'s account?`
    );

    if (!confirmed) return;

    try {
      setUpdatingId(member.id);

      const updatedMember = await updateTeamMember(member.id, {
        isActive: !member.isActive,
      });

      setTeamMembers((previous) =>
        previous.map((item) =>
          item.id === member.id ? updatedMember : item
        )
      );

      toast.success(`Team member ${action}d successfully.`);
    } catch (error) {
      console.error("Update team member status error:", error);
      toast.error(`Failed to ${action} team member.`);
    } finally {
      setUpdatingId(null);
    }
  };

  if (isAuthLoading || isLoading) {
    return (
      <div className="flex min-h-64 items-center justify-center">
        <RefreshCw className="animate-spin text-[#527C61]" size={28} />
      </div>
    );
  }

  if (!canManageTeam) {
    return (
      <div className="rounded-2xl border border-[#E7E5DA] bg-white p-10 text-center shadow-sm">
        <Users size={40} className="mx-auto text-gray-300" />
        <h2 className="mt-4 font-semibold text-[#244B3C]">
          Team Management Unavailable
        </h2>
        <p className="mt-2 text-sm text-gray-500">
          Sub Sales Representatives do not have permission to manage team members.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-7">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-[#244B3C]">
            Team Management
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            {isAdmin
              ? "Manage Main Sales Representatives across your organization."
              : "Manage your Sub Sales Representatives and their account access."}
          </p>
        </div>

        <Link
          href="/team/new"
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#244B3C] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#527C61]"
        >
          <Plus size={18} />
          {addEmployeeLabel}
        </Link>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-[#E7E5DA] bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Total Employees</p>
              <h3 className="mt-2 text-3xl font-bold text-[#244B3C]">
                {teamMembers.length}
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
              <p className="text-sm text-gray-500">Active Employees</p>
              <h3 className="mt-2 text-3xl font-bold text-green-700">
                {totalActive}
              </h3>
            </div>
            <div className="rounded-xl bg-green-50 p-3 text-green-700">
              <UserCheck size={23} />
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-[#E7E5DA] bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Inactive Employees</p>
              <h3 className="mt-2 text-3xl font-bold text-red-600">
                {totalInactive}
              </h3>
            </div>
            <div className="rounded-xl bg-red-50 p-3 text-red-600">
              <UserX size={23} />
            </div>
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-[#E7E5DA] bg-white p-5 shadow-sm">
        <div className="flex flex-col gap-4 md:flex-row">
          <div className="relative flex-1">
            <Search
              size={18}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
            />
            <input
              type="text"
              placeholder="Search by employee name or email..."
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
            <option value="ALL">All Employees</option>
            <option value="ACTIVE">Active</option>
            <option value="INACTIVE">Inactive</option>
          </select>

          <button
            type="button"
            onClick={fetchTeamMembers}
            disabled={isLoading}
            className="flex items-center justify-center gap-2 rounded-xl border border-gray-200 px-4 py-3 text-sm text-gray-600 transition hover:bg-gray-50 disabled:opacity-50"
          >
            <RefreshCw
              size={17}
              className={isLoading ? "animate-spin" : ""}
            />
            Refresh
          </button>
        </div>
      </div>

      <div className="overflow-hidden rounded-2xl border border-[#E7E5DA] bg-white shadow-sm">
        <div className="flex items-center justify-between border-b border-gray-100 px-6 py-5">
          <div>
            <h3 className="font-semibold text-[#244B3C]">
              {isAdmin ? "Sales Representatives" : "My Sub Sales Representatives"}
            </h3>
            <p className="mt-1 text-xs text-gray-500">
              {filteredMembers.length} employees found
            </p>
          </div>
        </div>

        {filteredMembers.length === 0 ? (
          <div className="flex min-h-64 flex-col items-center justify-center px-6 text-center">
            <Users size={40} className="text-gray-300" />
            <h3 className="mt-4 font-semibold text-[#244B3C]">
              No team members found
            </h3>
            <p className="mt-1 text-sm text-gray-500">
              {search || statusFilter !== "ALL"
                ? "Try changing your search or filters."
                : "Add a team member to get started."}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[850px] text-left">
              <thead className="bg-[#F8F8F4] text-xs uppercase tracking-wide text-gray-500">
                <tr>
                  <th className="px-6 py-4 font-semibold">Employee</th>
                  <th className="px-6 py-4 font-semibold">Designation</th>
                  <th className="px-6 py-4 font-semibold">Joined</th>
                  <th className="px-6 py-4 font-semibold">Status</th>
                  <th className="px-6 py-4 text-right font-semibold">Actions</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-100">
                {filteredMembers.map((member) => (
                  <tr key={member.id} className="transition hover:bg-[#FAFAF7]">
                    <td className="px-6 py-4">
                      <p className="font-semibold text-[#244B3C]">
                        {member.name}
                      </p>
                      <p className="mt-1 text-xs text-gray-500">
                        {member.email}
                      </p>
                    </td>

                    <td className="px-6 py-4 text-sm text-gray-600">
                      {member.managerId === null
                        ? "Main Sales Representative"
                        : "Sub Sales Representative"}
                    </td>

                    <td className="px-6 py-4 text-sm text-gray-600">
                      {new Date(member.createdAt).toLocaleDateString("en-IN", {
                        day: "2-digit",
                        month: "short",
                        year: "numeric",
                      })}
                    </td>

                    <td className="px-6 py-4">
                      <span
                        className={`rounded-full px-3 py-1.5 text-xs font-semibold ${
                          member.isActive
                            ? "bg-green-50 text-green-700"
                            : "bg-red-50 text-red-700"
                        }`}
                      >
                        {member.isActive ? "Active" : "Inactive"}
                      </span>
                    </td>

                    <td className="px-6 py-4">
                      <div className="flex items-center justify-end gap-2">
                        <Link
                          href={`/team/${member.id}`}
                          title="View employee"
                          className="rounded-lg p-2 text-gray-500 transition hover:bg-[#EAF0E8] hover:text-[#244B3C]"
                        >
                          <Eye size={17} />
                        </Link>

                        <Link
                          href={`/team/${member.id}/edit`}
                          title="Edit employee"
                          className="rounded-lg p-2 text-gray-500 transition hover:bg-amber-50 hover:text-amber-700"
                        >
                          <Pencil size={17} />
                        </Link>

                        <button
                          type="button"
                          title={
                            member.isActive
                              ? "Deactivate employee"
                              : "Activate employee"
                          }
                          onClick={() => handleToggleStatus(member)}
                          disabled={updatingId === member.id}
                          className={`rounded-lg p-2 transition disabled:opacity-40 ${
                            member.isActive
                              ? "text-gray-500 hover:bg-red-50 hover:text-red-600"
                              : "text-gray-500 hover:bg-green-50 hover:text-green-700"
                          }`}
                        >
                          {updatingId === member.id ? (
                            <RefreshCw size={17} className="animate-spin" />
                          ) : member.isActive ? (
                            <UserX size={17} />
                          ) : (
                            <UserCheck size={17} />
                          )}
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
