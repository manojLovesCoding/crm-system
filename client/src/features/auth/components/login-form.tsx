
"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import {
  LockKeyhole,
  Mail,
  Loader2,
  Eye,
  EyeOff,
} from "lucide-react";
import { AxiosError } from "axios";
import api from "@/services/api";
import { useAuth } from "@/features/auth/context/auth-context";

interface ApiErrorResponse {
  message?: string;
}

export default function LoginForm() {
  const router = useRouter();
  const { refreshUser } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const handleLogin = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (loading) return;

    const normalizedEmail = email.trim();

    if (!normalizedEmail || !password) {
      setError("Please enter your email and password.");
      return;
    }

    try {
      setLoading(true);
      setError("");

      // Authenticate with the backend.
      await api.post("/auth/login", {
        email: normalizedEmail,
        password,
      });

      // Update the global authentication state.
      await refreshUser();

      // Navigate only after authentication state is refreshed.
      router.replace("/dashboard");
      router.refresh();
    } catch (err: unknown) {
      console.error("Login error:", err);

      if (err instanceof AxiosError) {
        const response = err.response?.data as
          | ApiErrorResponse
          | undefined;

        setError(
          response?.message ||
            (err.response
              ? "Invalid email or password."
              : "Unable to connect to the server. Please try again.")
        );
      } else {
        setError("Something went wrong. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#F7F4EA] px-4 py-10">
      <div className="w-full max-w-md rounded-2xl border border-[#E8E5DA] bg-white p-8 shadow-lg sm:p-10">

        {/* Header */}
        <div className="mb-8 text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#244B3C]">
            <LockKeyhole className="h-7 w-7 text-white" />
          </div>

          <h1 className="text-2xl font-bold text-[#244B3C]">
            Welcome Back
          </h1>

          <p className="mt-2 text-sm text-gray-500">
            Sign in to access your CRM workspace.
          </p>
        </div>

        {/* Login Form */}
        <form onSubmit={handleLogin} className="space-y-5" noValidate>

          {/* Email */}
          <div>
            <label
              htmlFor="email"
              className="mb-2 block text-sm font-medium text-gray-700"
            >
              Email Address
            </label>

            <div className="relative">
              <Mail
                aria-hidden="true"
                className="absolute left-3 top-3.5 h-4 w-4 text-gray-400"
              />

              <input
                id="email"
                name="email"
                type="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (error) setError("");
                }}
                placeholder="admin@example.com"
                required
                autoComplete="username"
                disabled={loading}
                aria-invalid={!!error}
                className="w-full rounded-lg border border-gray-200 py-3 pl-10 pr-4 text-sm outline-none transition placeholder:text-gray-400 focus:border-[#527C61] focus:ring-2 focus:ring-[#527C61]/20 disabled:cursor-not-allowed disabled:bg-gray-50"
              />
            </div>
          </div>

          {/* Password */}
          <div>
            <label
              htmlFor="password"
              className="mb-2 block text-sm font-medium text-gray-700"
            >
              Password
            </label>

            <div className="relative">
              <LockKeyhole
                aria-hidden="true"
                className="absolute left-3 top-3.5 h-4 w-4 text-gray-400"
              />

              <input
                id="password"
                name="password"
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (error) setError("");
                }}
                placeholder="Enter your password"
                required
                autoComplete="current-password"
                disabled={loading}
                aria-invalid={!!error}
                className="w-full rounded-lg border border-gray-200 py-3 pl-10 pr-12 text-sm outline-none transition placeholder:text-gray-400 focus:border-[#527C61] focus:ring-2 focus:ring-[#527C61]/20 disabled:cursor-not-allowed disabled:bg-gray-50"
              />

              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                disabled={loading}
                aria-label={
                  showPassword ? "Hide password" : "Show password"
                }
                className="absolute right-3 top-3 flex items-center justify-center text-gray-400 transition hover:text-[#244B3C] disabled:cursor-not-allowed"
              >
                {showPassword ? (
                  <EyeOff className="h-5 w-5" />
                ) : (
                  <Eye className="h-5 w-5" />
                )}
              </button>
            </div>
          </div>

          {/* Error Message */}
          {error && (
            <div
              role="alert"
              aria-live="polite"
              className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600"
            >
              {error}
            </div>
          )}

          {/* Submit Button */}
          <button
            type="submit"
            disabled={loading || !email.trim() || !password}
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#244B3C] py-3 text-sm font-semibold text-white transition hover:bg-[#527C61] focus:outline-none focus:ring-2 focus:ring-[#527C61] focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Signing in...
              </>
            ) : (
              "Sign In"
            )}
          </button>
        </form>

        {/* Footer */}
        <p className="mt-8 text-center text-xs text-gray-400">
          CRM Workspace · Secure Login
        </p>
      </div>
    </div>
  );
}
