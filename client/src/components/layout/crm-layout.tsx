
"use client";

import { useState } from "react";
import { Menu, X } from "lucide-react";
import Sidebar from "./sidebar";
import Header from "./header";

export default function CrmLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const closeSidebar = () => {
    setIsSidebarOpen(false);
  };

  return (
    <div className="flex min-h-screen bg-[#F7F4EA]">

      {/* Desktop Fixed Sidebar */}
      <div className="hidden lg:block fixed left-0 top-0 z-40 h-screen w-72 overflow-y-auto">
        <Sidebar />
      </div>

      {/* Mobile Sidebar */}
      {isSidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">

          {/* Background Overlay */}
          <button
            type="button"
            aria-label="Close sidebar overlay"
            className="absolute inset-0 bg-black/40"
            onClick={closeSidebar}
          />

          {/* Sidebar */}
          <div className="relative z-10 h-full w-72 max-w-[85%] overflow-y-auto">
            <div className="absolute right-3 top-5 z-20">
              <button
                type="button"
                aria-label="Close sidebar"
                onClick={closeSidebar}
                className="rounded-lg bg-white/10 p-2 text-white hover:bg-white/20"
              >
                <X size={20} />
              </button>
            </div>

            <Sidebar onNavigate={closeSidebar} />
          </div>
        </div>
      )}

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col lg:ml-72">

        {/* Fixed Mobile Navbar */}
        <div className="fixed left-0 right-0 top-0 z-40 flex h-14 items-center border-b border-[#E7E5DA] bg-white lg:hidden">

          <button
            type="button"
            aria-label="Open sidebar"
            onClick={() => setIsSidebarOpen(true)}
            className="p-4 text-[#244B3C]"
          >
            <Menu size={22} />
          </button>

          <span className="text-sm font-semibold text-[#244B3C]">
            CRM Hub
          </span>
        </div>

        {/* Desktop Header */}
        <div className="hidden lg:block">
          <Header />
        </div>

        {/* Page Content */}
        <main className="flex-1 overflow-x-hidden pt-14 p-4 sm:p-6 lg:pt-0 lg:p-8">
          {children}
        </main>

      </div>
    </div>
  );
}
