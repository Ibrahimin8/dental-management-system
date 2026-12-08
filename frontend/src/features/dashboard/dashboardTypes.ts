export interface DashboardSummary {
  totalPatients?: number;
  totalAppointments?: number;
  todayAppointments?: number;
  totalDentists?: number;
  totalRevenue?: number;
  outstandingBalance?: number;

  [key: string]: unknown;
}