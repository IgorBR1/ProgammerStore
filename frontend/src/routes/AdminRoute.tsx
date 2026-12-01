
import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";

export default function AdminRoute() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-950 text-white">
        Carregando...
      </div>
    );
  }

  if (!user || user.role !== "ADMIN") {
    return <Navigate to="/catalog" replace />;
  }

  return <Outlet />;
}
