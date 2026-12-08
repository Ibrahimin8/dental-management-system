import {
  baseApi,
} from "../../services/baseApi";

import type {
  DashboardSummary,
} from "./dashboardTypes";

export const dashboardApi =
  baseApi.injectEndpoints({
    endpoints: (builder) => ({
      getDashboardSummary:
        builder.query<
          DashboardSummary,
          void
        >({
          query: () =>
            "/reports/dashboard",

          providesTags: [
            "Dashboard",
          ],
        }),
    }),
  });

export const {
  useGetDashboardSummaryQuery,
} = dashboardApi;