
"use client";

import { useState } from "react";
import { usePathname } from "next/navigation";
import { ChevronDown, LogOut, UserRound } from "lucide-react";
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

export default function Header() {
  const { user, logout } = useAuth();
  const pathname = usePathname();
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const pageTitle =
    pageTitles[pathname] ||
    Object.entries(pageTitles).find(([path]) =>
      pathname.startsWith(`${path}/`)
    )?.[1] ||
    "CRM";

  const initials = user?.name
    ? user.name
        .split(" ")
        .map((part) => part[0])
        .slice(0, 2)
        .join("")
        .toUpperCase()
    : "U";

  return (
    <header className="relative z-20 flex h-20 items-center justify-between border-b border-[#E7E5DA] bg-white px-8">
      {/* Page Information */}
      <div>
        <h2 className="text-xl font-bold text-[#244B3C]">
          {pageTitle}
        </h2>
        <p className="mt-1 text-xs text-gray-500">
          Welcome back, {user?.name || "User"}
        </p>
      </div>

      {/* User Profile */}
      <div className="relative">
        <button
          type="button"
          onClick={() => setIsMenuOpen((previous) => !previous)}
          className="flex items-center gap-3 rounded-xl px-3 py-2 transition hover:bg-[#F7F4EA]"
        >
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#244B3C] text-sm font-semibold text-white">
            {initials}
          </div>

          <div className="hidden text-left sm:block">
            <p className="text-sm font-semibold text-[#244B3C]">
              {user?.name}
            </p>
            <p className="text-xs text-gray-500">
              {user?.role === "ADMIN"
                ? "Administrator"
                : "Sales Representative"}
            </p>
          </div>

          <ChevronDown
            size={16}
            className={`text-gray-500 transition-transform ${
              isMenuOpen ? "rotate-180" : ""
            }`}
          />
        </button>

        {isMenuOpen && (
          <>
            <button
              type="button"
              aria-label="Close profile menu"
              className="fixed inset-0 z-10 cursor-default"
              onClick={() => setIsMenuOpen(false)}
            />

            <div className="absolute right-0 top-full z-20 mt-2 w-64 rounded-xl border border-[#E7E5DA] bg-white p-2 shadow-xl">
              <div className="border-b border-gray-100 px-3 py-3">
                <p className="text-sm font-semibold text-[#244B3C]">
                  {user?.name}
                </p>
                <p className="mt-1 truncate text-xs text-gray-500">
                  {user?.email}
                </p>
              </div>

              <div className="py-1">
                <div className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm text-gray-600">
                  <UserRound size={17} />
                  <span>
                    {user?.role === "ADMIN"
                      ? "Administrator"
                      : "Sales Representative"}
                  </span>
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
