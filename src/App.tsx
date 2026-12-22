import { QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Navigate, Route, Routes } from "react-router";
import { AppToaster } from "@/components/AppToaster";
import { OfflineBanner } from "@/components/OfflineBanner";
import { GroupLayout } from "@/components/layout/GroupLayout";
import { AdminRoute } from "@/components/admin/AdminRoute";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import { SessionProvider } from "@/components/SessionProvider";
import { afterLoginPath } from "@/lib/afterLogin";
import { queryClient } from "@/lib/queryClient";
import AdminGroupPage from "@/pages/AdminGroupPage";
import AdminGroupsPage from "@/pages/AdminGroupsPage";
import AdminViewAsPage from "@/pages/AdminViewAsPage";
import GroupPage from "@/pages/GroupPage";
import GroupsPage from "@/pages/GroupsPage";
import JoinPage from "@/pages/JoinPage";
import LoginPage from "@/pages/LoginPage";
import ProfilePage from "@/pages/ProfilePage";

function AfterLoginRedirect() {
  return <Navigate to={afterLoginPath()} replace />;
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <SessionProvider>
        <OfflineBanner />
        <BrowserRouter>
          <Routes>
            <Route path="/login" element={<LoginPage />} />
            <Route element={<ProtectedRoute />}>
              <Route path="/groups" element={<GroupsPage />} />
              <Route path="/join/:token" element={<JoinPage />} />
              <Route path="/profile" element={<ProfilePage />} />
              <Route element={<AdminRoute />}>
                <Route path="/admin" element={<AdminGroupsPage />} />
                <Route path="/admin/groups/:groupId" element={<AdminGroupPage />} />
                <Route path="/admin/groups/:groupId/activity" element={<AdminGroupPage tab="activity" />} />
                <Route path="/admin/groups/:groupId/as/:memberId" element={<AdminViewAsPage tab="expenses" />} />
                <Route path="/admin/groups/:groupId/as/:memberId/activity" element={<AdminViewAsPage tab="activity" />} />
                <Route path="/admin/groups/:groupId/as/:memberId/settled" element={<AdminViewAsPage tab="settled" />} />
              </Route>
              <Route element={<GroupLayout />}>
                <Route
                  path="/groups/:groupId"
                  element={<GroupPage tab="expenses" />}
                />
                <Route
                  path="/groups/:groupId/activity"
                  element={<GroupPage tab="activity" />}
                />
                <Route
                  path="/groups/:groupId/settled"
                  element={<GroupPage tab="settled" />}
                />
              </Route>
            </Route>
            <Route path="*" element={<AfterLoginRedirect />} />
          </Routes>
        </BrowserRouter>
        <AppToaster />
      </SessionProvider>
    </QueryClientProvider>
  );
}
