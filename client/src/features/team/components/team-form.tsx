
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import axios from "axios";
import { ArrowLeft, Loader2, UserPlus } from "lucide-react";
import { toast } from "sonner";
import {
  createTeamMember,
} from "@/services/team.service";

export default function TeamForm() {
  const router = useRouter();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (
    event: React.FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    if (password.length < 8) {
      toast.error("Password must be at least 8 characters long.");
      return;
    }

    if (password.length > 72) {
      toast.error("Password cannot exceed 72 characters.");
      return;
    }

    try {
      setIsSubmitting(true);

      await createTeamMember({
        name: name.trim(),
        email: email.trim().toLowerCase(),
        password,
      });

      toast.success("Employee created successfully!");

      router.push("/team");
      router.refresh();
    } catch (error: unknown) {
      const message = axios.isAxiosError(error)
        ? error.response?.data?.message || "Failed to create employee."
        : "Something went wrong. Please try again.";

      toast.error(message);
    } finally {
      setIsSubmitting(false);
    }
  };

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

        <div className="mt-4 flex items-center gap-3">
          <div className="rounded-xl bg-[#E8EFE8] p-3 text-[#244B3C]">
            <UserPlus size={24} />
          </div>

          <div>
            <h1 className="text-2xl font-bold text-[#244B3C]">
              Add Employee
            </h1>
            <p className="text-sm text-gray-500">
              Create a new Sales Representative account.
            </p>
          </div>
        </div>
      </div>

      <div className="max-w-2xl rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label
              htmlFor="name"
              className="mb-2 block text-sm font-medium text-gray-700"
            >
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
              className="mb-2 block text-sm font-medium text-gray-700"
            >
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

          <div>
            <label
              htmlFor="password"
              className="mb-2 block text-sm font-medium text-gray-700"
            >
              Initial Password
            </label>

            <input
              id="password"
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="Enter initial password"
              minLength={8}
              maxLength={72}
              required
              disabled={isSubmitting}
              className="w-full rounded-lg border border-gray-300 px-4 py-2.5 text-sm outline-none transition focus:border-[#527C61] focus:ring-2 focus:ring-[#527C61]/20 disabled:bg-gray-100"
            />

            <p className="mt-1.5 text-xs text-gray-500">
              Password must contain between 8 and 72 characters.
            </p>
          </div>

          <div className="rounded-lg bg-[#F7F4EA] p-4 text-sm text-gray-600">
            The employee will be created with the Sales Representative role
            and can use these credentials to log in.
          </div>

          <div className="flex flex-col-reverse gap-3 border-t border-gray-100 pt-5 sm:flex-row sm:justify-end">
            <Link
              href="/team"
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
                  Creating...
                </>
              ) : (
                <>
                  <UserPlus size={16} />
                  Create Employee
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
