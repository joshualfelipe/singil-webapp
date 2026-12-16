import { Navigate, Outlet, useLocation } from "react-router";
import { LoadingScreen } from "@/components/LoadingScreen";
import { AppHeader } from "@/components/layout/AppHeader";
import { AFTER_LOGIN_KEY } from "@/lib/afterLogin";
import { useSession } from "@/hooks/useSession";

export function ProtectedRoute() {
  const { session, loading } = useSession();
  const { pathname } = useLocation();

  if (loading) return <LoadingScreen />;
  if (!session) {
    // An invite link survives the Google sign-in: come back to it afterwards
    if (pathname.startsWith("/join/"))
      sessionStorage.setItem(AFTER_LOGIN_KEY, pathname);
    return <Navigate to="/login" replace />;
  }
  const returnTo = sessionStorage.getItem(AFTER_LOGIN_KEY);
  if (returnTo) {
    sessionStorage.removeItem(AFTER_LOGIN_KEY);
    return <Navigate to={returnTo} replace />;
  }
  return (
    <>
      <AppHeader />
      <Outlet />
    </>
  );
}
