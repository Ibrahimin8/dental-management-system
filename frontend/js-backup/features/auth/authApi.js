import { baseApi } from "../../services/baseApi";
export const authApi = baseApi.injectEndpoints({
    endpoints: (builder) => ({
        login: builder.mutation({
            query: (credentials) => ({
                url: "/auth/login",
                method: "POST",
                body: {
                    email: credentials.email.trim(),
                    password: credentials.password,
                },
            }),
        }),
    }),
});
export const { useLoginMutation, } = authApi;
