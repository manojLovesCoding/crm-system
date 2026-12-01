"use client";

import { useState } from "react";
import { usePathname } from "next/navigation";
import { ChevronDown, LogOut, UserRound, Menu } from "lucide-react";
import { useAuth } from "@/features/auth/context/auth-context";

const pageTitles: Record<string, string> = {
  "/dashboard": "Dashboard",
  "/leads": "Leads",
  "/customers": "Customers",
  "/deals": "Deals",
  "/activities": "Activities",
  "/reports": "Reports",
  "/team": "Team Management",
  "/settings": "Settings",
};

interface HeaderProps {
  onMenuClick?: () => void;
}

export default function Header({ onMenuClick }: HeaderProps) {
  const { user, logout } = useAuth();
  const pathname = usePathname();
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const pageTitle =
    pageTitles[pathname] ||
    Object.entries(pageTitles).find(([path]) =>
      pathname.startsWith(`${path}/`),
    )?.[1] ||
    "CRM";

  const initials = user?.name
    ? user.name
        .trim()
        .split(/\s+/)
        .map((part) => part[0])
        .slice(0, 2)
        .join("")
        .toUpperCase()
    : "U";

  const role =
    user?.role === "ADMIN"
      ? "Administrator"
      : user?.managerId === null
        ? "Main Sales Representative"
        : "Sub Sales Representative";
  return (
    <header className="relative z-30 flex h-16 min-h-16 sm:h-20 sm:min-h-20 shrink-0 items-center justify-between gap-2 border-b border-[#E7E5DA] bg-white px-3 sm:px-6 lg:px-8">
      {/* Left: Mobile Menu + Page Information */}
      <div className="flex min-w-0 items-center gap-2 sm:gap-3">
        {/* Mobile Hamburger */}
        <button
          type="button"
          aria-label="Open sidebar"
          onClick={onMenuClick}
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-[#244B3C] transition hover:bg-[#F7F4EA] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#244B3C] lg:hidden"
        >
          <Menu size={23} />
        </button>

        {/* Page Information */}
        <div className="min-w-0">
          <h2 className="truncate text-base sm:text-xl font-bold text-[#244B3C]">
            {pageTitle}
          </h2>

          <p className="mt-0.5 truncate text-[10px] sm:text-xs text-gray-500">
            Welcome back, {user?.name || "User"}
          </p>
        </div>
      </div>

      {/* Right: User Profile */}
      <div className="relative shrink-0">
        <button
          type="button"
          aria-label="Open profile menu"
          aria-expanded={isMenuOpen}
          onClick={() => setIsMenuOpen((previous) => !previous)}
          className="flex items-center gap-2 sm:gap-3 rounded-xl px-1.5 sm:px-3 py-2 transition hover:bg-[#F7F4EA] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#244B3C]"
        >
          {/* Avatar */}
          <div className="flex h-9 w-9 sm:h-10 sm:w-10 shrink-0 items-center justify-center rounded-full bg-[#244B3C] text-sm font-semibold text-white">
            {initials}
          </div>

          {/* User Information - Hidden on Mobile */}
          <div className="hidden sm:block max-w-36 text-left">
            <p className="truncate text-sm font-semibold text-[#244B3C]">
              {user?.name || "User"}
            </p>

            <p className="truncate text-xs text-gray-500">{role}</p>
          </div>

          <ChevronDown
            size={16}
            className={`text-gray-500 transition-transform ${
              isMenuOpen ? "rotate-180" : ""
            }`}
          />
        </button>

        {/* Profile Dropdown */}
        {isMenuOpen && (
          <>
            <button
              type="button"
              aria-label="Close profile menu"
              className="fixed inset-0 z-40 cursor-default"
              onClick={() => setIsMenuOpen(false)}
            />

            <div className="absolute right-0 top-full z-50 mt-2 w-[min(16rem,calc(100vw-1.5rem))] rounded-xl border border-[#E7E5DA] bg-white p-2 shadow-xl">
              <div className="border-b border-gray-100 px-3 py-3">
                <p className="truncate text-sm font-semibold text-[#244B3C]">
                  {user?.name || "User"}
                </p>

                <p className="mt-1 truncate text-xs text-gray-500">
                  {user?.email || ""}
                </p>
              </div>

              <div className="py-1">
                <div className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm text-gray-600">
                  <UserRound size={17} />
                  <span>{role}</span>
                </div>

                <button
                  type="button"
                  onClick={async () => {
                    setIsMenuOpen(false);
                    await logout();
                  }}
                  className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left text-sm font-medium text-red-600 transition hover:bg-red-50"
                >
                  <LogOut size={17} />
                  <span>Logout</span>
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    </header>
  );
}
