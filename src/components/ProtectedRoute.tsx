import { Navigate, Outlet } from "react-router";
import { AppHeader } from "@/components/layout/AppHeader";
import { useSession } from "@/hooks/useSession";

export function ProtectedRoute() {
  const { session, loading } = useSession();

  if (loading) return null;
  if (!session) return <Navigate to="/login" replace />;
  return (
    <>
      <AppHeader />
      <Outlet />
    </>
  );
}
