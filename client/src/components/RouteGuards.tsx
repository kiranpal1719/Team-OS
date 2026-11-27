import { Navigate, Outlet } from "react-router-dom";
import { useMe } from "../hooks/useAuth";

function FullPageLoader() {
  return <div className="grid min-h-screen place-items-center text-slate-500">Loading...</div>;
}

// Sirf logged-in users ke liye. Nahi hai to /login par bhejo
export function ProtectedRoute() {
  const { data: user, isLoading } = useMe();
  if (isLoading) return <FullPageLoader />;
  if (!user) return <Navigate to="/login" replace />;
  return <Outlet />;
}

// Login/Register pages: pehle se logged-in ho to andar bhejo
export function GuestRoute() {
  const { data: user, isLoading } = useMe();
  if (isLoading) return <FullPageLoader />;
  if (user) return <Navigate to="/workspaces" replace />;
  return <Outlet />;
}