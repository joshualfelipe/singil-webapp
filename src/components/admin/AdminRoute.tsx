import { Navigate, Outlet } from "react-router";
import { LoadingScreen } from "@/components/LoadingScreen";
import { useMe } from "@/hooks/useMe";

// Admin pages: anyone else is sent back to their groups. The API refuses them too.
export function AdminRoute() {
  const { data: me, isPending } = useMe();

  if (isPending) return <LoadingScreen />;
  if (!me?.is_admin) return <Navigate to="/groups" replace />;
  return <Outlet />;
}
