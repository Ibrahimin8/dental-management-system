import { baseApi, } from "../../services/baseApi";
export const dentistApi = baseApi.injectEndpoints({
    endpoints: (builder) => ({
        getDentists: builder.query({
            query: () => "/dentists",
            providesTags: [
                "Dentist",
            ],
        }),
        getDentist: builder.query({
            query: (id) => `/dentists/${id}`,
        }),
    }),
});
export const { useGetDentistsQuery, useGetDentistQuery, } = dentistApi;
