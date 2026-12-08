import { baseApi } from "../../services/baseApi";

import type {
  LoginRequest,
  LoginResponse,
} from "./authTypes";

export const authApi =
  baseApi.injectEndpoints({
    endpoints: (builder) => ({
      login: builder.mutation<
        LoginResponse,
        LoginRequest
      >({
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

export const {
  useLoginMutation,
} = authApi;