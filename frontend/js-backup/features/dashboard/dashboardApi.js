import { baseApi, } from "../../services/baseApi";
export const dashboardApi = baseApi.injectEndpoints({
    endpoints: (builder) => ({
        getDashboardSummary: builder.query({
            query: () => "/reports/dashboard",
            providesTags: [
                "Dashboard",
            ],
        }),
    }),
});
export const { useGetDashboardSummaryQuery, } = dashboardApi;
