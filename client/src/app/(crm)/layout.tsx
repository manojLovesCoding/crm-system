
import ProtectedRoute from "@/features/auth/components/protected-route";
import CrmLayout from "@/components/layout/crm-layout";

export default function CrmRootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <ProtectedRoute>
      <CrmLayout>{children}</CrmLayout>
    </ProtectedRoute>
  );
}
