import { Navigate, Outlet, useLocation } from "react-router";
import { LoadingScreen } from "@/components/LoadingScreen";
import { AppHeader } from "@/components/layout/AppHeader";
import { rememberAfterLogin } from "@/lib/afterLogin";
import { useSession } from "@/hooks/useSession";

export function ProtectedRoute() {
  const { session, loading } = useSession();
  const { pathname } = useLocation();

  if (loading) return <LoadingScreen />;
  if (!session) {
    // An invite link survives the Google sign-in: come back to it afterwards
    if (pathname.startsWith("/join/")) rememberAfterLogin(pathname);
    return <Navigate to="/login" replace />;
  }
  return (
    <>
      <AppHeader />
      <Outlet />
    </>
  );
}
