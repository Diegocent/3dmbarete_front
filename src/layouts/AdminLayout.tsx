import { Outlet } from "react-router-dom";
import { AdminHeader } from "@/components/admin/admin-header";

export function AdminLayout() {
  return (
    <div className="admin-app-surface min-h-dvh bg-muted/25">
      <AdminHeader />
      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        <Outlet />
      </div>
    </div>
  );
}
