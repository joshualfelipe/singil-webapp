import { Navigate, Outlet } from "react-router";
import { useSession } from "@/hooks/useSession";

export function ProtectedRoute() {
  const { session, loading } = useSession();

  if (loading) return null;
  if (!session) return <Navigate to="/login" replace />;
  return <Outlet />;
}
