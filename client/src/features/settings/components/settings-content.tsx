
"use client";

import { useEffect, useState } from "react";
import axios from "axios";
import {
  User,
  Mail,
  Shield,
  CalendarDays,
  Save,
  LockKeyhole,
  Loader2,
  RefreshCw,
  Settings,
} from "lucide-react";
import { toast } from "sonner";
import {
  getProfile,
  updateProfile,
  changePassword,
} from "@/services/settings.service";
import type { UserProfile } from "@/types/settings";

export default function SettingsContent() {
  const [profile, setProfile] = useState<UserProfile | null>(null);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [isLoading, setIsLoading] = useState(true);
  const [isSavingProfile, setIsSavingProfile] = useState(false);
  const [isChangingPassword, setIsChangingPassword] = useState(false);

  const fetchProfile = async () => {
    try {
      setIsLoading(true);

      const data = await getProfile();

      setProfile(data);
      setName(data.name);
      setEmail(data.email);
    } catch (error: unknown) {
      const message = axios.isAxiosError(error)
        ? error.response?.data?.message || "Failed to load profile."
        : "Something went wrong.";

      toast.error(message);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchProfile();
  }, []);

  const handleProfileSubmit = async (
    event: React.FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    if (name.trim().length < 2) {
      toast.error("Name must contain at least 2 characters.");
      return;
    }

    try {
      setIsSavingProfile(true);

      const updatedProfile = await updateProfile({
        name: name.trim(),
        email: email.trim().toLowerCase(),
      });

      setProfile(updatedProfile);
      setName(updatedProfile.name);
      setEmail(updatedProfile.email);

      toast.success("Profile updated successfully!");
    } catch (error: unknown) {
      const message = axios.isAxiosError(error)
        ? error.response?.data?.message || "Failed to update profile."
        : "Something went wrong.";

      toast.error(message);
    } finally {
      setIsSavingProfile(false);
    }
  };

  const handlePasswordSubmit = async (
    event: React.FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    if (newPassword.length < 8) {
      toast.error("New password must be at least 8 characters.");
      return;
    }

    if (newPassword.length > 72) {
      toast.error("New password cannot exceed 72 characters.");
      return;
    }

    if (newPassword !== confirmPassword) {
      toast.error("New password and confirmation do not match.");
      return;
    }

    try {
      setIsChangingPassword(true);

      await changePassword({
        currentPassword,
        newPassword,
      });

      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");

      toast.success(
        "Password changed successfully. Please log in again."
      );
    } catch (error: unknown) {
      const message = axios.isAxiosError(error)
        ? error.response?.data?.message || "Failed to change password."
        : "Something went wrong.";

      toast.error(message);
    } finally {
      setIsChangingPassword(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex min-h-[300px] items-center justify-center">
        <Loader2 className="animate-spin text-[#244B3C]" size={32} />
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="rounded-xl border border-red-200 bg-red-50 p-6 text-center">
        <p className="font-medium text-red-700">
          Unable to load profile information.
        </p>

        <button
          onClick={fetchProfile}
          className="mt-4 inline-flex items-center gap-2 rounded-lg bg-[#244B3C] px-4 py-2 text-sm text-white hover:bg-[#527C61]"
        >
          <RefreshCw size={16} />
          Try Again
        </button>
      </div>
    );
  }

  const formatDate = (date: string) =>
    new Date(date).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });

  return (
    <div className="space-y-6">
      <div>
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-[#E8EFE8] p-3 text-[#244B3C]">
            <Settings size={24} />
          </div>

          <div>
            <h1 className="text-2xl font-bold text-[#244B3C]">
              Settings
            </h1>
            <p className="mt-1 text-sm text-gray-500">
              Manage your profile and account security.
            </p>
          </div>
        </div>
      </div>

      {/* Profile Settings */}
      <section className="max-w-3xl rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
        <div className="mb-6">
          <h2 className="text-lg font-semibold text-[#244B3C]">
            Profile Settings
          </h2>
          <p className="mt-1 text-sm text-gray-500">
            Update your personal account information.
          </p>
        </div>

        <form onSubmit={handleProfileSubmit} className="space-y-5">
          <div>
            <label
              htmlFor="name"
              className="mb-2 flex items-center gap-2 text-sm font-medium text-gray-700"
            >
              <User size={16} className="text-[#527C61]" />
              Full Name
            </label>

            <input
              id="name"
              type="text"
              value={name}
              onChange={(event) => setName(event.target.value)}
              minLength={2}
              maxLength={80}
              required
              disabled={isSavingProfile}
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
              required
              disabled={isSavingProfile}
              className="w-full rounded-lg border border-gray-300 px-4 py-2.5 text-sm outline-none transition focus:border-[#527C61] focus:ring-2 focus:ring-[#527C61]/20 disabled:bg-gray-100"
            />
          </div>

          <div className="grid gap-4 rounded-lg bg-[#F7F4EA] p-4 sm:grid-cols-2">
            <div>
              <p className="flex items-center gap-2 text-xs text-gray-500">
                <Shield size={14} />
                Account Role
              </p>
              <p className="mt-1 text-sm font-medium text-[#244B3C]">
                {profile.role === "ADMIN"
                  ? "Administrator"
                  : "Sales Representative"}
              </p>
            </div>

            <div>
              <p className="flex items-center gap-2 text-xs text-gray-500">
                <CalendarDays size={14} />
                Member Since
              </p>
              <p className="mt-1 text-sm font-medium text-[#244B3C]">
                {formatDate(profile.createdAt)}
              </p>
            </div>
          </div>

          <div className="flex justify-end border-t border-gray-100 pt-5">
            <button
              type="submit"
              disabled={isSavingProfile}
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#244B3C] px-5 py-2.5 text-sm font-medium text-white transition hover:bg-[#527C61] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSavingProfile ? (
                <>
                  <Loader2 size={16} className="animate-spin" />
                  Saving...
                </>
              ) : (
                <>
                  <Save size={16} />
                  Save Profile
                </>
              )}
            </button>
          </div>
        </form>
      </section>

      {/* Change Password */}
      <section className="max-w-3xl rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
        <div className="mb-6">
          <h2 className="flex items-center gap-2 text-lg font-semibold text-[#244B3C]">
            <LockKeyhole size={20} />
            Change Password
          </h2>
          <p className="mt-1 text-sm text-gray-500">
            Update your password to keep your account secure.
          </p>
        </div>

        <form onSubmit={handlePasswordSubmit} className="space-y-5">
          <div>
            <label
              htmlFor="currentPassword"
              className="mb-2 block text-sm font-medium text-gray-700"
            >
              Current Password
            </label>

            <input
              id="currentPassword"
              type="password"
              value={currentPassword}
              onChange={(event) => setCurrentPassword(event.target.value)}
              required
              maxLength={72}
              disabled={isChangingPassword}
              className="w-full rounded-lg border border-gray-300 px-4 py-2.5 text-sm outline-none transition focus:border-[#527C61] focus:ring-2 focus:ring-[#527C61]/20 disabled:bg-gray-100"
            />
          </div>

          <div>
            <label
              htmlFor="newPassword"
              className="mb-2 block text-sm font-medium text-gray-700"
            >
              New Password
            </label>

            <input
              id="newPassword"
              type="password"
              value={newPassword}
              onChange={(event) => setNewPassword(event.target.value)}
              required
              minLength={8}
              maxLength={72}
              disabled={isChangingPassword}
              className="w-full rounded-lg border border-gray-300 px-4 py-2.5 text-sm outline-none transition focus:border-[#527C61] focus:ring-2 focus:ring-[#527C61]/20 disabled:bg-gray-100"
            />

            <p className="mt-1 text-xs text-gray-500">
              Use between 8 and 72 characters.
            </p>
          </div>

          <div>
            <label
              htmlFor="confirmPassword"
              className="mb-2 block text-sm font-medium text-gray-700"
            >
              Confirm New Password
            </label>

            <input
              id="confirmPassword"
              type="password"
              value={confirmPassword}
              onChange={(event) => setConfirmPassword(event.target.value)}
              required
              maxLength={72}
              disabled={isChangingPassword}
              className="w-full rounded-lg border border-gray-300 px-4 py-2.5 text-sm outline-none transition focus:border-[#527C61] focus:ring-2 focus:ring-[#527C61]/20 disabled:bg-gray-100"
            />
          </div>

          <div className="rounded-lg bg-[#F7F4EA] p-4 text-sm text-gray-600">
            After changing your password, you should log in again using
            your new password.
          </div>

          <div className="flex justify-end border-t border-gray-100 pt-5">
            <button
              type="submit"
              disabled={isChangingPassword}
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#244B3C] px-5 py-2.5 text-sm font-medium text-white transition hover:bg-[#527C61] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isChangingPassword ? (
                <>
                  <Loader2 size={16} className="animate-spin" />
                  Updating...
                </>
              ) : (
                <>
                  <LockKeyhole size={16} />
                  Change Password
                </>
              )}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
