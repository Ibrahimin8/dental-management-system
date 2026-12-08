import {
  createApi,
  fetchBaseQuery,
} from "@reduxjs/toolkit/query/react";

import type {
  BaseQueryFn,
  FetchArgs,
  FetchBaseQueryError,
} from "@reduxjs/toolkit/query/react";

import { logout } from "../features/auth/authSlice";

import type { RootState } from "../app/store";

/*
 * ============================================================
 * API BASE URL
 * ============================================================
 */

const API_BASE_URL =
  import.meta.env.VITE_API_URL ||
  "http://localhost:3000/api";

/*
 * ============================================================
 * RAW BASE QUERY
 * ============================================================
 */

const rawBaseQuery =
  fetchBaseQuery({
    baseUrl:
      API_BASE_URL,

    prepareHeaders: (
      headers,
      { getState },
    ) => {
      /*
       * ======================================================
       * GET TOKEN FROM REDUX
       * ======================================================
       *
       * IMPORTANT:
       *
       * authSlice stores the token as:
       *
       * auth.accessToken
       *
       * NOT:
       *
       * auth.token
       */

      const stateToken =
        (
          getState() as RootState
        ).auth?.accessToken;

      /*
       * ======================================================
       * FALLBACK TO LOCAL STORAGE
       * ======================================================
       */

      const localToken =
        localStorage.getItem(
          "accessToken",
        );

      /*
       * Redux is the primary source.
       *
       * localStorage is the fallback.
       */

      const token =
        stateToken ||
        localToken;

      /*
       * ======================================================
       * SET AUTHORIZATION HEADER
       * ======================================================
       */

      if (
        token &&
        token.trim()
      ) {
        headers.set(
          "Authorization",
          `Bearer ${token.trim()}`,
        );
      }

      /*
       * ======================================================
       * CONTENT TYPE
       * ======================================================
       */

      if (
        !headers.has(
          "Content-Type",
        )
      ) {
        headers.set(
          "Content-Type",
          "application/json",
        );
      }

      return headers;
    },
  });

/*
 * ============================================================
 * BASE QUERY WITH AUTH HANDLING
 * ============================================================
 */

const baseQueryWithReauth: BaseQueryFn<
  string | FetchArgs,
  unknown,
  FetchBaseQueryError
> = async (
  args,
  api,
  extraOptions,
) => {
  /*
   * Execute request.
   */

  const result =
    await rawBaseQuery(
      args,
      api,
      extraOptions,
    );

  /*
   * ==========================================================
   * GET REQUEST URL
   * ==========================================================
   */

  const requestUrl =
    typeof args === "string"
      ? args
      : args.url;

  /*
   * ==========================================================
   * LOGIN REQUEST
   * ==========================================================
   *
   * A 401 from login means invalid credentials.
   *
   * Do NOT logout here.
   */

  const isLoginRequest =
    requestUrl ===
      "/auth/login" ||
    requestUrl.endsWith(
      "/auth/login",
    );

  /*
   * ==========================================================
   * HANDLE EXPIRED AUTHENTICATION
   * ==========================================================
   */

  if (
    result.error?.status === 401 &&
    !isLoginRequest
  ) {
    api.dispatch(
      logout(),
    );

    api.dispatch(
      baseApi.util.resetApiState(),
    );

    if (
      window.location.pathname !==
      "/login"
    ) {
      window.location.href =
        "/login";
    }
  }

  return result;
};

/*
 * ============================================================
 * BASE API
 * ============================================================
 */

export const baseApi =
  createApi({
    reducerPath: "api",

    baseQuery:
      baseQueryWithReauth,

    tagTypes: [
      "Dashboard",
      "Patient",
      "Appointment",
      "Dentist",
      "User",
      "DentalRecord",
      "TreatmentPlan",
      "Treatment",
      "Diagnosis",
      "Invoice",
      "Payment",
      "Notification",
      "AuditLog",
    ],

    endpoints: () => ({}),
  });