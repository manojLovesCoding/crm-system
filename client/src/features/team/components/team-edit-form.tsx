
"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import axios from "axios";
import {
  ArrowLeft,
  Save,
  Loader2,
  User,
  Mail,
  UserCheck,
  Shield,
  Users,
} from "lucide-react";
import { toast } from "sonner";
import {
  getTeamMemberById,
  updateTeamMember,
} from "@/services/team.service";
import { useAuth } from "@/features/auth/context/auth-context";
import type { TeamMember } from "@/types/team";

export default function TeamEditForm() {
  const params = useParams();
  const router = useRouter();
  const id = params.id as string;

  const { user } = useAuth();

  const [member, setMember] = useState<TeamMember | null>(null);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [isActive, setIsActive] = useState(true);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const isAdmin = user?.role === "ADMIN";

  const isMainSalesRep =
    user?.role === "SALES_REP" && user.managerId === null;

  useEffect(() => {
    const fetchMember = async () => {
      try {
        setIsLoading(true);

        const data = await getTeamMemberById(id);

        setMember(data);
        setName(data.name);
        setEmail(data.email);
        setIsActive(data.isActive);
      } catch (error: unknown) {
        const message = axios.isAxiosError(error)
          ? error.response?.data?.message || "Failed to load employee."
          : "Something went wrong.";

        toast.error(message);
      } finally {
        setIsLoading(false);
      }
    };

    if (id) {
      fetchMember();
    }
  }, [id]);

  const handleSubmit = async (
    event: React.FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    if (name.trim().length < 2) {
      toast.error("Employee name must contain at least 2 characters.");
      return;
    }

    try {
      setIsSubmitting(true);

      await updateTeamMember(id, {
        name: name.trim(),
        email: email.trim().toLowerCase(),
        isActive,
      });

      toast.success("Employee updated successfully!");

      router.push(`/team/${id}`);
      router.refresh();
    } catch (error: unknown) {
      const message = axios.isAxiosError(error)
        ? error.response?.data?.message || "Failed to update employee."
        : "Something went wrong. Please try again.";

      toast.error(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex min-h-[300px] items-center justify-center">
        <Loader2 className="animate-spin text-[#244B3C]" size={32} />
      </div>
    );
  }

  if (!member) {
    return (
      <div className="rounded-xl border border-red-200 bg-red-50 p-6 text-center">
        <p className="font-medium text-red-700">
          Employee could not be found.
        </p>

        <Link
          href="/team"
          className="mt-3 inline-block text-sm text-[#244B3C] underline"
        >
          Back to Team
        </Link>
      </div>
    );
  }

  const isMemberMainSalesRep =
    member.role === "SALES_REP" && member.managerId === null;

  const designation =
    member.role === "ADMIN"
      ? "Administrator"
      : isMemberMainSalesRep
        ? "Main Sales Representative"
        : "Sub Sales Representative";

  const canEditTeamMember =
    isAdmin ||
    (isMainSalesRep &&
      member.role === "SALES_REP" &&
      member.managerId === user?.id);

  if (!canEditTeamMember) {
    return (
      <div className="rounded-xl border border-red-200 bg-red-50 p-6 text-center">
        <h2 className="font-semibold text-red-700">
          Access Restricted
        </h2>
        <p className="mt-2 text-sm text-red-600">
          You are not authorized to edit this employee.
        </p>

        <Link
          href="/team"
          className="mt-4 inline-block text-sm font-medium text-[#244B3C] underline"
        >
          Back to Team
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <Link
          href={`/team/${id}`}
          className="inline-flex items-center gap-2 text-sm text-gray-500 hover:text-[#244B3C]"
        >
          <ArrowLeft size={16} />
          Back to Employee Details
        </Link>

        <div className="mt-4">
          <h1 className="text-2xl font-bold text-[#244B3C]">
            Edit Employee
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Update employee account information.
          </p>
        </div>
      </div>

      <div className="max-w-2xl rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label
              htmlFor="name"
              className="mb-2 flex items-center gap-2 text-sm font-medium text-gray-700"
            >
              <User size={16} className="text-[#527C61]" />
              Employee Name
            </label>

            <input
              id="name"
              type="text"
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="Enter employee name"
              minLength={2}
              maxLength={80}
              required
              disabled={isSubmitting}
              className="w-full rounded-lg border border-gray-300 px-4 py-2.5 text-sm outline-none transition focus:border-[#527C61] focus:ring-2 focus:ring-[#527C61]/20 disabled:bg-gray-100"
            />
          </div>

          <div>
            <label
              htmlFor="email"
              className="mb-2 flex items-center gap-2 text-sm font-medium text-gray-700"
            >
              <Mail size={16} className="text-[#527C61]" />
              Email Address
            </label>

            <input
              id="email"
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="employee@example.com"
              required
              disabled={isSubmitting}
              className="w-full rounded-lg border border-gray-300 px-4 py-2.5 text-sm outline-none transition focus:border-[#527C61] focus:ring-2 focus:ring-[#527C61]/20 disabled:bg-gray-100"
            />
          </div>

          <div className="rounded-lg border border-gray-200 p-4">
            <label className="flex cursor-pointer items-center gap-3">
              <input
                type="checkbox"
                checked={isActive}
                onChange={(event) => setIsActive(event.target.checked)}
                disabled={isSubmitting}
                className="h-4 w-4 rounded border-gray-300 accent-[#244B3C]"
              />

              <div>
                <span className="flex items-center gap-2 text-sm font-medium text-gray-800">
                  <UserCheck size={16} className="text-[#527C61]" />
                  Active Employee
                </span>

                <p className="mt-1 text-xs text-gray-500">
                  Inactive employees cannot log in to the CRM.
                </p>
              </div>
            </label>
          </div>

          <div className="rounded-lg bg-[#F7F4EA] p-4 text-sm text-gray-600">
            <div className="flex items-center gap-2">
              <Shield size={17} className="text-[#527C61]" />
              Employee Designation:
              <strong className="text-[#244B3C]">
                {designation}
              </strong>
            </div>

            {member.manager && (
              <div className="mt-3 flex items-start gap-2">
                <Users size={17} className="mt-0.5 text-[#527C61]" />
                <div>
                  <p>
                    Reports To:{" "}
                    <strong className="text-[#244B3C]">
                      {member.manager.name}
                    </strong>
                  </p>
                  <p className="mt-1 text-xs">
                    {member.manager.email}
                  </p>
                </div>
              </div>
            )}

            <p className="mt-2 text-xs">
              Employee designation and reporting structure cannot be
              changed from this form.
            </p>
          </div>

          <div className="flex flex-col-reverse gap-3 border-t border-gray-100 pt-5 sm:flex-row sm:justify-end">
            <Link
              href={`/team/${id}`}
              className="rounded-lg border border-gray-300 px-5 py-2.5 text-center text-sm font-medium text-gray-700 transition hover:bg-gray-50"
            >
              Cancel
            </Link>

            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#244B3C] px-5 py-2.5 text-sm font-medium text-white transition hover:bg-[#527C61] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSubmitting ? (
                <>
                  <Loader2 size={16} className="animate-spin" />
                  Saving...
                </>
              ) : (
                <>
                  <Save size={16} />
                  Save Changes
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
