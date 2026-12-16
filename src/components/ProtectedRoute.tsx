import { Navigate, Outlet } from "react-router";
import { LoadingScreen } from "@/components/LoadingScreen";
import { AppHeader } from "@/components/layout/AppHeader";
import { useSession } from "@/hooks/useSession";

export function ProtectedRoute() {
  const { session, loading } = useSession();

  if (loading) return <LoadingScreen />;
  if (!session) return <Navigate to="/login" replace />;
  return (
    <>
      <AppHeader />
      <Outlet />
    </>
  );
}
