import { createBrowserRouter, Navigate } from "react-router-dom";
import DashboardLayout from "../components/layout/DashboardLayout";
import ProtectedRoute from "../features/auth/ProtectedRoute";
import LoginPage from "../pages/auth/LoginPage";
import ChangePasswordPage from "../pages/auth/ChangePasswordPage";
import DashboardPage from "../pages/dashboard/DashboardPage";
import PatientsPage from "../pages/patients/PatientsPage";
import PatientDetailsPage from "../pages/patients/PatientDetailsPage";
import PatientCreatePage from "../pages/patients/PatientCreatePage";
import PatientEditPage from "../pages/patients/PatientEditPage";
import AppointmentsPage from "../pages/appointments/AppointmentsPage";
import UnauthorizedPage from "../pages/errors/UnauthorizedPage";
import DentalRecordsPage from "../pages/dental-records/DentalRecordsPage";
import TreatmentsPage from "../pages/treatments/TreatmentsPage";
import TreatmentCreatePage from "../pages/treatments/TreatmentCreatePage";
import TreatmentDetailsPage from "../pages/treatments/TreatmentDetailsPage";
import TreatmentEditPage from "../pages/treatments/TreatmentEditPage";
import TreatmentPlansPage from "../pages/treatment-plans/TreatmentPlansPage";
import TreatmentPlanCreatePage from "../pages/treatment-plans/TreatmentPlanCreatePage";
import TreatmentPlanDetailsPage from "../pages/treatment-plans/TreatmentPlanDetailsPage";
import TreatmentPlanEditPage from "../pages/treatment-plans/TreatmentPlanEditPage";
import DiagnosesPage from "../pages/diagnoses/DiagnosesPage";
import DiagnosisDetailsPage from "../pages/diagnoses/DiagnosisDetailsPage";
import DiagnosisCreatePage from "../pages/diagnoses/DiagnosisCreatePage";
import DiagnosisEditPage from "../pages/diagnoses/DiagnosisEditPage";
import InvoicesPage from "../pages/billing/InvoicesPage";
import InvoiceCreatePage from "../pages/billing/InvoiceCreatePage";
import InvoiceDetailsPage from "../pages/billing/InvoiceDetailsPage";
import InvoiceEditPage from "../pages/billing/InvoiceEditPage";
import PaymentsPage from "../pages/billing/PaymentsPage";
import UserPage from "../pages/users/UserPage";
import UserCreatePage from "../pages/users/UserCreatePage";
import UserDetailsPage from "../pages/users/UserDetailsPage";
import UserEditPage from "../pages/users/UserEditPage";
import NotificationsPage from "../pages/notifications/NotificationsPage";
import AuditLogsPage from "../pages/administration/AuditLogsPage";

function PlaceholderPage({ title }: { title: string }) {
  return <div className="rounded-2xl border border-gray-200 bg-white p-8">
    <h1 className="text-2xl font-bold">{title}</h1>
    <p className="mt-2 text-gray-500">This module will be implemented in the next development phase.</p>
  </div>;
}

export const router = createBrowserRouter([
  { path: "/login", element: <LoginPage /> },
  { path: "/unauthorized", element: <UnauthorizedPage /> },
  {
    element: <ProtectedRoute />,
    children: [
      { path: "/change-password", element: <ChangePasswordPage /> },
      {
        element: <DashboardLayout />,
        children: [
          { index: true, element: <Navigate to="/dashboard" replace /> },
          { path: "/dashboard", element: <DashboardPage /> },
          { path: "/notifications", element: <NotificationsPage /> },
          {
            element: <ProtectedRoute allowedRoles={["ADMIN", "DENTIST", "NURSE", "RECEPTIONIST"]} />,
            children: [
              { path: "/patients", element: <PatientsPage /> },
              { path: "/patients/new", element: <PatientCreatePage /> },
              { path: "/patients/:id", element: <PatientDetailsPage /> },
              { path: "/patients/:id/edit", element: <PatientEditPage /> },
              { path: "/appointments", element: <AppointmentsPage /> },
            ],
          },
          {
            element: <ProtectedRoute allowedRoles={["ADMIN", "DENTIST", "NURSE"]} />,
            children: [
              { path: "/dental-records", element: <DentalRecordsPage /> },
              { path: "/treatment-plans", element: <TreatmentPlansPage /> },
              { path: "/treatment-plans/:id", element: <TreatmentPlanDetailsPage /> },
              { path: "/diagnoses", element: <DiagnosesPage /> },
              { path: "/diagnoses/:id", element: <DiagnosisDetailsPage /> },
              { path: "/treatments", element: <TreatmentsPage /> },
              { path: "/treatments/:id", element: <TreatmentDetailsPage /> },
            ],
          },
          {
            element: <ProtectedRoute allowedRoles={["ADMIN", "DENTIST"]} />,
            children: [
              { path: "/treatment-plans/new", element: <TreatmentPlanCreatePage /> },
              { path: "/treatment-plans/:id/edit", element: <TreatmentPlanEditPage /> },
              { path: "/diagnoses/new", element: <DiagnosisCreatePage /> },
              { path: "/diagnoses/:id/edit", element: <DiagnosisEditPage /> },
              { path: "/treatments/new", element: <TreatmentCreatePage /> },
              { path: "/treatments/:id/edit", element: <TreatmentEditPage /> },
            ],
          },
          {
            element: <ProtectedRoute allowedRoles={["ADMIN", "RECEPTIONIST", "DENTIST", "NURSE"]} />,
            children: [
              { path: "/billing", element: <InvoicesPage /> },
              { path: "/billing/payments", element: <PaymentsPage /> },
              { path: "/billing/:id", element: <InvoiceDetailsPage /> },
            ],
          },
          {
            element: <ProtectedRoute allowedRoles={["ADMIN", "RECEPTIONIST"]} />,
            children: [
              { path: "/billing/new", element: <InvoiceCreatePage /> },
              { path: "/billing/:id/edit", element: <InvoiceEditPage /> },
            ],
          },
          {
            element: <ProtectedRoute allowedRoles={["ADMIN"]} />,
            children: [
              { path: "/users", element: <UserPage /> },
              { path: "/users/create", element: <UserCreatePage /> },
              { path: "/users/:id", element: <UserDetailsPage /> },
              { path: "/users/:id/edit", element: <UserEditPage /> },
              { path: "/administration/audit-logs", element: <AuditLogsPage /> },
              { path: "/settings", element: <PlaceholderPage title="Settings" /> },
            ],
          },
          {
            element: <ProtectedRoute allowedRoles={["ADMIN", "DENTIST", "RECEPTIONIST"]} />,
            children: [{ path: "/reports", element: <PlaceholderPage title="Reports" /> }],
          },
        ],
      },
    ],
  },
  { path: "*", element: <Navigate to="/dashboard" replace /> },
]);
