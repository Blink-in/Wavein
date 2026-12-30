import { Navigate, Outlet, useLocation } from "react-router-dom";
import useAuthStore from "../store/authStore";

const ProtectedRoute = ({ requiredRole }) => {
  const user = useAuthStore((state) => state.user);
  const isAuthenticated = useAuthStore(
    (state) => state.isAuthenticated
  );
  const isInitialized = useAuthStore(
    (state) => state.isInitialized
  );

  const location = useLocation();

  if (!isInitialized) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F8F4FA]">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-[#E9DCED] border-t-[#76528B]" />
      </div>
    );
  }

  if (!isAuthenticated || !user) {
    return (
      <Navigate
        to="/login"
        replace
        state={{ from: location }}
      />
    );
  }

  if (requiredRole && user.platformRole !== requiredRole) {
    const roleHome =
      user.platformRole === "platformAdmin"
        ? "/admin"
        : user.platformRole === "user"
          ? "/dashboard"
          : "/";

    return (
      <Navigate
        to={roleHome === location.pathname ? "/" : roleHome}
        replace
      />
    );
  }

  return <Outlet />;
};

export default ProtectedRoute;