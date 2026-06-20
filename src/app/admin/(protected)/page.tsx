import { AdminDashboard } from "@/components/admin/admin-dashboard";
import { requireAdminPage } from "@/lib/admin-auth";
import { getAdminDashboardStatus } from "@/lib/admin-status";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Admin Control Room",
};

export default async function AdminPage() {
  await requireAdminPage("/admin");
  const status = await getAdminDashboardStatus();

  return <AdminDashboard status={status} />;
}
