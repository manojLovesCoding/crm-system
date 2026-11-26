
import DashboardContent from "@/features/dashboard/components/dashboard-content";
import ProtectedRoute from "@/features/auth/components/protected-route";
import CrmLayout from "@/components/layout/crm-layout";

export default function DashboardPage() {
  return (
    <ProtectedRoute>
      <CrmLayout>
        <DashboardContent />
      </CrmLayout>
    </ProtectedRoute>
  );
}