import {
  Navigate,
  Outlet,
  useLocation,
} from "react-router-dom";

import { useAppSelector } from "../../hooks/useAppSelector";

interface ProtectedRouteProps {
  allowedRoles?: string[];
}

export default function ProtectedRoute({
  allowedRoles,
}: ProtectedRouteProps) {
  const location = useLocation();

  const {
    isAuthenticated,
    user,
  } = useAppSelector(
    (state) => state.auth,
  );

  /*
   * ============================================================
   * AUTHENTICATION CHECK
   * ============================================================
   *
   * If there is no authenticated user, send the user to login.
   *
   * ============================================================
   */

  if (
    !isAuthenticated ||
    !user
  ) {
    return (
      <Navigate
        to="/login"
        replace
        state={{
          from: location,
        }}
      />
    );
  }

  /*
   * ============================================================
   * TEMPORARY PASSWORD CHECK
   * ============================================================
   *
   * A user with:
   *
   * mustChangePassword === true
   *
   * is only allowed to access:
   *
   * /change-password
   *
   * ============================================================
   *
   * IMPORTANT:
   *
   * We explicitly allow /change-password.
   *
   * Therefore:
   *
   * /change-password
   *      ↓
   * ProtectedRoute
   *      ↓
   * mustChangePassword === true
   *      ↓
   * pathname === /change-password
   *      ↓
   * ACCESS GRANTED
   *
   * ============================================================
   */

  if (
    user.mustChangePassword === true &&
    location.pathname !==
      "/change-password"
  ) {
    return (
      <Navigate
        to="/change-password"
        replace
      />
    );
  }

  /*
   * ============================================================
   * PREVENT OLD CHANGE-PASSWORD PAGE ACCESS
   * ============================================================
   *
   * If the user has already changed the password:
   *
   * mustChangePassword === false
   *
   * then /change-password is no longer necessary.
   *
   * Send the user to the dashboard.
   *
   * ============================================================
   */

  if (
    user.mustChangePassword === false &&
    location.pathname ===
      "/change-password"
  ) {
    return (
      <Navigate
        to="/dashboard"
        replace
      />
    );
  }

  /*
   * ============================================================
   * ROLE AUTHORIZATION
   * ============================================================
   *
   * Role restrictions are applied only after the password
   * requirement has been handled.
   *
   * Example:
   *
   * allowedRoles={["ADMIN"]}
   *
   * ============================================================
   */

  if (
    allowedRoles &&
    !allowedRoles.includes(
      user.role,
    )
  ) {
    return (
      <Navigate
        to="/unauthorized"
        replace
      />
    );
  }

  /*
   * ============================================================
   * ACCESS GRANTED
   * ============================================================
   */

  return <Outlet />;
}