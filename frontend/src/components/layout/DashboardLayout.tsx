import {
  useState,
} from "react";

import {
  Outlet,
} from "react-router-dom";

import Sidebar  from "./Sidebar";
import Header from "./Header";

export default function DashboardLayout() {
  const [
    sidebarOpen,
    setSidebarOpen,
  ] = useState(false);

  return (
    <div className="flex min-h-screen bg-slate-50">
      {sidebarOpen && (
        <div
          onClick={() =>
            setSidebarOpen(
              false,
            )
          }
          className="fixed inset-0 z-30 bg-black/30 lg:hidden"
        />
      )}

      <Sidebar
        open={sidebarOpen}
        onClose={() =>
          setSidebarOpen(
            false,
          )
        }
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <Header
          onMenuClick={() =>
            setSidebarOpen(
              true,
            )
          }
        />

        <main className="flex-1 p-4 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}