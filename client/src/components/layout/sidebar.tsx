
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Users,
  UserRound,
  BriefcaseBusiness,
  CalendarDays,
  ChartNoAxesCombined,
  UserCog,
  Settings,
  Building2,
} from "lucide-react";
import { useAuth } from "@/features/auth/context/auth-context";

interface SidebarProps {
  onNavigate?: () => void;
}

const navigation = [
  {
    name: "Dashboard",
    href: "/dashboard",
    icon: LayoutDashboard,
  },
  {
    name: "Leads",
    href: "/leads",
    icon: Users,
  },
  {
    name: "Customers",
    href: "/customers",
    icon: UserRound,
  },
  {
    name: "Deals",
    href: "/deals",
    icon: BriefcaseBusiness,
  },
  {
    name: "Activities",
    href: "/activities",
    icon: CalendarDays,
  },
  {
    name: "Reports",
    href: "/reports",
    icon: ChartNoAxesCombined,
  },
];

export default function Sidebar({ onNavigate }: SidebarProps) {
  const pathname = usePathname();
  const { user } = useAuth();

  return (
    <aside className="flex h-screen w-64 shrink-0 flex-col bg-[#244B3C] text-white">

      {/* Brand */}
      <div className="flex h-20 items-center gap-3 border-b border-white/10 px-6">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#F7F4EA] text-[#244B3C]">
          <Building2 size={23} />
        </div>

        <div>
          <h1 className="text-xl font-bold tracking-wide">
            CRM Hub
          </h1>
          <p className="text-xs text-[#A8BDA5]">
            Business Management
          </p>
        </div>
      </div>

      {/* Navigation */}
      <div className="flex-1 overflow-y-auto px-4 py-6">

        <p className="mb-4 px-3 text-xs font-semibold uppercase tracking-widest text-[#A8BDA5]">
          Workspace
        </p>

        <nav className="space-y-1">
          {navigation.map((item) => {
            const isActive =
              pathname === item.href ||
              pathname.startsWith(`${item.href}/`);

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={onNavigate}
                className={`flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium transition-colors ${
                  isActive
                    ? "bg-[#F7F4EA] text-[#244B3C]"
                    : "text-white/80 hover:bg-white/10 hover:text-white"
                }`}
              >
                <item.icon size={19} />
                <span>{item.name}</span>
              </Link>
            );
          })}

          {/* Team Management - Admin Only */}
          {user?.role === "ADMIN" && (
            <Link
              href="/team"
              onClick={onNavigate}
              className={`flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium transition-colors ${
                pathname.startsWith("/team")
                  ? "bg-[#F7F4EA] text-[#244B3C]"
                  : "text-white/80 hover:bg-white/10 hover:text-white"
              }`}
            >
              <UserCog size={19} />
              <span>Team Management</span>
            </Link>
          )}
        </nav>

        {/* Preferences */}
        <div className="mb-4 mt-9 px-3">
          <p className="text-xs font-semibold uppercase tracking-widest text-[#A8BDA5]">
            Preferences
          </p>
        </div>

        <Link
          href="/settings"
          onClick={onNavigate}
          className={`flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium transition-colors ${
            pathname.startsWith("/settings")
              ? "bg-[#F7F4EA] text-[#244B3C]"
              : "text-white/80 hover:bg-white/10 hover:text-white"
          }`}
        >
          <Settings size={19} />
          <span>Settings</span>
        </Link>
      </div>

      {/* Footer */}
      <div className="border-t border-white/10 p-5">
        <p className="text-xs text-[#A8BDA5]">
          CRM Management System
        </p>
        <p className="mt-1 text-xs text-white/60">
          © 2026 CRM Hub
        </p>
      </div>

    </aside>
  );
}
