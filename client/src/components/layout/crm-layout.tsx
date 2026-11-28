
"use client";

import { useEffect, useState } from "react";
import { X } from "lucide-react";
import Sidebar from "./sidebar";
import Header from "./header";

export default function CrmLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  // Close sidebar when switching to desktop.
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 1024) {
        setIsSidebarOpen(false);
      }
    };

    window.addEventListener("resize", handleResize);

    return () => {
      window.removeEventListener("resize", handleResize);
    };
  }, []);

  // Prevent background scrolling when sidebar is open.
  useEffect(() => {
    if (!isSidebarOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [isSidebarOpen]);

  return (
    <div className="flex h-screen h-dvh w-full overflow-hidden bg-[#F7F4EA]">

      {/* Desktop Sidebar */}
      <div className="hidden h-full shrink-0 lg:block">
        <Sidebar />
      </div>

      {/* Mobile Sidebar Drawer */}
      {isSidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">

          {/* Overlay */}
          <button
            type="button"
            aria-label="Close sidebar overlay"
            className="absolute inset-0 bg-black/50 backdrop-blur-[2px]"
            onClick={() => setIsSidebarOpen(false)}
          />

          {/* Sidebar */}
          <div className="absolute inset-y-0 left-0 z-10 w-72 max-w-[85vw]">
            <div className="relative h-full">

              <button
                type="button"
                aria-label="Close sidebar"
                onClick={() => setIsSidebarOpen(false)}
                className="absolute right-3 top-5 z-30 rounded-lg bg-white/10 p-2 text-white transition hover:bg-white/20"
              >
                <X size={20} />
              </button>

              <Sidebar
                onNavigate={() => setIsSidebarOpen(false)}
              />
            </div>
          </div>
        </div>
      )}

      {/* Main Layout */}
      <div className="flex h-full min-h-0 min-w-0 flex-1 flex-col overflow-hidden">

        {/* Fixed Header / Mobile Navbar */}
        <Header
          onMenuClick={() => setIsSidebarOpen(true)}
        />

        {/* Scrollable Main Content */}
        <main className="min-h-0 min-w-0 flex-1 overflow-x-hidden overflow-y-auto p-4 sm:p-6 lg:p-8">
          {children}
        </main>

      </div>
    </div>
  );
}
