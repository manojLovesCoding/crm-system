
"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import axios from "axios";
import {
  ArrowLeft,
  Pencil,
  User,
  Mail,
  Shield,
  CalendarDays,
  Clock,
  UserCheck,
  UserX,
  Loader2,
  RefreshCw,
  Users,
} from "lucide-react";
import { toast } from "sonner";
import { getTeamMemberById } from "@/services/team.service";
import type { TeamMember } from "@/types/team";

export default function TeamDetails() {
  const params = useParams();
  const id = params.id as string;

  const [member, setMember] = useState<TeamMember | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchMember = async () => {
    try {
      setIsLoading(true);
      setError("");

      const data = await getTeamMemberById(id);
      setMember(data);
    } catch (error: unknown) {
      const message = axios.isAxiosError(error)
        ? error.response?.data?.message ||
          "Failed to load employee details."
        : "Something went wrong.";

      setError(message);
      toast.error(message);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (id) {
      fetchMember();
    }
  }, [id]);

  if (isLoading) {
    return (
      <div className="flex min-h-[300px] items-center justify-center">
        <Loader2 className="animate-spin text-[#244B3C]" size={32} />
      </div>
    );
  }

  if (error || !member) {
    return (
      <div className="rounded-xl border border-red-200 bg-red-50 p-6 text-center">
        <p className="font-medium text-red-700">
          {error || "Employee not found."}
        </p>

        <button
          onClick={fetchMember}
          className="mt-4 inline-flex items-center gap-2 rounded-lg bg-[#244B3C] px-4 py-2 text-sm text-white hover:bg-[#527C61]"
        >
          <RefreshCw size={16} />
          Try Again
        </button>

        <div className="mt-3">
          <Link
            href="/team"
            className="text-sm text-gray-600 hover:text-[#244B3C]"
          >
            Back to Team
          </Link>
        </div>
      </div>
    );
  }

  const isMainSalesRep =
    member.role === "SALES_REP" && member.managerId === null;

  const designation =
    member.role === "ADMIN"
      ? "Administrator"
      : isMainSalesRep
        ? "Main Sales Representative"
        : "Sub Sales Representative";

  const formatDate = (date: string) =>
    new Date(date).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });

  return (
    <div className="space-y-6">
      <div>
        <Link
          href="/team"
          className="inline-flex items-center gap-2 text-sm text-gray-500 hover:text-[#244B3C]"
        >
          <ArrowLeft size={16} />
          Back to Team
        </Link>

        <div className="mt-4 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h1 className="text-2xl font-bold text-[#244B3C]">
              Employee Details
            </h1>
            <p className="mt-1 text-sm text-gray-500">
              View employee account and reporting information.
            </p>
          </div>

          <Link
            href={`/team/${member.id}/edit`}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#244B3C] px-4 py-2.5 text-sm font-medium text-white transition hover:bg-[#527C61]"
          >
            <Pencil size={16} />
            Edit Employee
          </Link>
        </div>
      </div>

      <div className="max-w-3xl overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
        <div className="flex flex-col items-center gap-4 bg-[#F7F4EA] p-8 sm:flex-row">
          <div className="flex h-20 w-20 items-center justify-center rounded-full bg-[#244B3C] text-3xl font-bold text-white">
            {member.name.charAt(0).toUpperCase()}
          </div>

          <div className="text-center sm:text-left">
            <h2 className="text-xl font-bold text-[#244B3C]">
              {member.name}
            </h2>

            <p className="mt-1 text-sm text-gray-600">
              {member.email}
            </p>

            <div className="mt-3 flex flex-wrap justify-center gap-2 sm:justify-start">
              <span className="rounded-full bg-[#E8EFE8] px-3 py-1 text-xs font-medium text-[#244B3C]">
                {designation}
              </span>

              <span
                className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-medium ${
                  member.isActive
                    ? "bg-green-100 text-green-700"
                    : "bg-red-100 text-red-700"
                }`}
              >
                {member.isActive ? (
                  <UserCheck size={13} />
                ) : (
                  <UserX size={13} />
                )}
                {member.isActive ? "Active" : "Inactive"}
              </span>
            </div>
          </div>
        </div>

        <div className="p-6">
          <h3 className="mb-5 font-semibold text-[#244B3C]">
            Account Information
          </h3>

          <div className="grid gap-6 sm:grid-cols-2">
            <div className="flex items-start gap-3">
              <User className="mt-0.5 text-[#527C61]" size={19} />
              <div>
                <p className="text-xs text-gray-500">Full Name</p>
                <p className="mt-1 text-sm font-medium text-gray-800">
                  {member.name}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Mail className="mt-0.5 text-[#527C61]" size={19} />
              <div>
                <p className="text-xs text-gray-500">Email Address</p>
                <p className="mt-1 break-all text-sm font-medium text-gray-800">
                  {member.email}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Shield className="mt-0.5 text-[#527C61]" size={19} />
              <div>
                <p className="text-xs text-gray-500">Designation</p>
                <p className="mt-1 text-sm font-medium text-gray-800">
                  {designation}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <CalendarDays className="mt-0.5 text-[#527C61]" size={19} />
              <div>
                <p className="text-xs text-gray-500">Joined On</p>
                <p className="mt-1 text-sm font-medium text-gray-800">
                  {formatDate(member.createdAt)}
                </p>
              </div>
            </div>

            {member.manager && (
              <div className="flex items-start gap-3">
                <Users className="mt-0.5 text-[#527C61]" size={19} />
                <div>
                  <p className="text-xs text-gray-500">
                    Reports To
                  </p>
                  <p className="mt-1 text-sm font-medium text-gray-800">
                    {member.manager.name}
                  </p>
                  <p className="mt-1 break-all text-xs text-gray-500">
                    {member.manager.email}
                  </p>
                </div>
              </div>
            )}

            {member.updatedAt && (
              <div className="flex items-start gap-3">
                <Clock className="mt-0.5 text-[#527C61]" size={19} />
                <div>
                  <p className="text-xs text-gray-500">Last Updated</p>
                  <p className="mt-1 text-sm font-medium text-gray-800">
                    {formatDate(member.updatedAt)}
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
