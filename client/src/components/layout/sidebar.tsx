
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

interface SidebarProps {
  onNavigate?: () => void;
}

export default function Sidebar({
  onNavigate,
}: SidebarProps) {
  const pathname = usePathname();
  const { user } = useAuth();

  const isActive = (href: string) =>
    pathname === href || pathname.startsWith(`${href}/`);

  const linkClass = (active: boolean) =>
    `flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F7F4EA] ${
      active
        ? "bg-[#F7F4EA] text-[#244B3C]"
        : "text-white/80 hover:bg-white/10 hover:text-white"
    }`;

  return (
    <aside className="flex h-full w-64 shrink-0 flex-col overflow-hidden bg-[#244B3C] text-white">
      {/* Brand */}
      <div className="flex h-20 min-h-20 items-center gap-3 border-b border-white/10 px-6">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#F7F4EA] text-[#244B3C]">
          <Building2 size={23} />
        </div>

        <div className="min-w-0">
          <h1 className="text-xl font-bold tracking-wide">
            CRM Hub
          </h1>

          <p className="text-xs text-[#A8BDA5]">
            Business Management
          </p>
        </div>
      </div>

      {/* Navigation */}
      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 py-6">
        <p className="mb-4 px-3 text-xs font-semibold uppercase tracking-widest text-[#A8BDA5]">
          Workspace
        </p>

        <nav className="space-y-1" aria-label="Main navigation">
          {navigation.map((item) => {
            const active = isActive(item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={onNavigate}
                aria-current={active ? "page" : undefined}
                className={linkClass(active)}
              >
                <item.icon size={19} className="shrink-0" />
                <span>{item.name}</span>
              </Link>
            );
          })}

          {user?.role === "ADMIN" && (
            <Link
              href="/team"
              onClick={onNavigate}
              aria-current={isActive("/team") ? "page" : undefined}
              className={linkClass(isActive("/team"))}
            >
              <UserCog size={19} className="shrink-0" />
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
          aria-current={isActive("/settings") ? "page" : undefined}
          className={linkClass(isActive("/settings"))}
        >
          <Settings size={19} className="shrink-0" />
          <span>Settings</span>
        </Link>
      </div>

      {/* Footer */}
      <div className="shrink-0 border-t border-white/10 p-5">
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
