import { useState } from "react";

import { useNavigate } from "react-router-dom";

import { useForm } from "react-hook-form";

import { z } from "zod";

import { zodResolver } from "@hookform/resolvers/zod";

import { useLoginMutation } from "../../features/auth/authApi";

import { useAppDispatch } from "../../hooks/useAppDispatch";

import { setCredentials } from "../../features/auth/authSlice";

const loginSchema = z.object({
  email: z
    .string()
    .trim()
    .email(
      "Please enter a valid email address",
    ),

  password: z
    .string()
    .min(
      6,
      "Password must contain at least 6 characters",
    ),
});

type LoginForm =
  z.infer<typeof loginSchema>;

export default function LoginPage() {
  const navigate = useNavigate();

  const dispatch = useAppDispatch();

  const [error, setError] =
    useState("");

  const [
    login,
    { isLoading },
  ] = useLoginMutation();

  const {
    register,
    handleSubmit,
    formState: {
      errors,
    },
  } = useForm<LoginForm>({
    resolver:
      zodResolver(loginSchema),

    defaultValues: {
      email: "",
      password: "",
    },
  });

  const onSubmit = async (
    data: LoginForm,
  ) => {
    try {
      setError("");

      /*
       * ==========================================================
       * LOGIN
       * ==========================================================
       *
       * authApi.ts must send:
       *
       * POST /auth/login
       *
       */

      const result =
        await login({
          email: data.email.trim(),
          password: data.password,
        }).unwrap();

      /*
       * ==========================================================
       * SAVE AUTHENTICATION
       * ==========================================================
       */

      dispatch(
        setCredentials({
          accessToken:
            result.accessToken,

          user: result.user,
        }),
      );

      /*
       * ==========================================================
       * FORCE TEMPORARY PASSWORD CHANGE
       * ==========================================================
       */

      if (
        result.user
          .mustChangePassword
      ) {
        navigate(
          "/change-password",
          {
            replace: true,
          },
        );

        return;
      }

      /*
       * ==========================================================
       * NORMAL LOGIN
       * ==========================================================
       */

      navigate(
        "/dashboard",
        {
          replace: true,
        },
      );
    } catch (err: any) {
      /*
       * ==========================================================
       * ERROR HANDLING
       * ==========================================================
       */

      const backendMessage =
        err?.data?.message;

      if (
        Array.isArray(
          backendMessage,
        )
      ) {
        setError(
          backendMessage.join(
            " ",
          ),
        );
      } else if (
        typeof backendMessage ===
        "string"
      ) {
        setError(
          backendMessage,
        );
      } else if (
        typeof err?.message ===
        "string"
      ) {
        setError(
          err.message,
        );
      } else {
        setError(
          "Invalid email or password.",
        );
      }
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-100 px-4 py-8">
      <div className="w-full max-w-md rounded-2xl bg-white p-8 shadow-lg">

        {/* ======================================================
            HEADER
            ====================================================== */}

        <div className="mb-8 text-center">

          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-blue-600 text-2xl text-white">
            🦷
          </div>

          <h1 className="text-2xl font-bold text-slate-900">
            Dental Management System
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            Sign in to your clinic account
          </p>

        </div>

        {/* ======================================================
            ERROR MESSAGE
            ====================================================== */}

        {error && (
          <div
            role="alert"
            className="mb-5 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700"
          >
            <p className="font-semibold">
              Login Failed
            </p>

            <p className="mt-1">
              {error}
            </p>
          </div>
        )}

        {/* ======================================================
            LOGIN FORM
            ====================================================== */}

        <form
          onSubmit={handleSubmit(
            onSubmit,
          )}
          className="space-y-5"
          noValidate
        >

          {/* ====================================================
              EMAIL
              ==================================================== */}

          <div>

            <label
              htmlFor="email"
              className="mb-2 block text-sm font-medium text-slate-700"
            >
              Email
            </label>

            <input
              id="email"
              {...register("email")}
              type="email"
              placeholder="admin@dental.com"
              autoComplete="email"
              disabled={isLoading}
              aria-invalid={
                !!errors.email
              }
              className="w-full rounded-lg border border-slate-300 bg-white px-4 py-3 text-slate-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 disabled:cursor-not-allowed disabled:bg-slate-100"
            />

            {errors.email && (
              <p
                role="alert"
                className="mt-1.5 text-sm text-red-500"
              >
                {
                  errors.email
                    .message
                }
              </p>
            )}

          </div>

          {/* ====================================================
              PASSWORD
              ==================================================== */}

          <div>

            <label
              htmlFor="password"
              className="mb-2 block text-sm font-medium text-slate-700"
            >
              Password
            </label>

            <input
              id="password"
              {...register(
                "password",
              )}
              type="password"
              placeholder="••••••••"
              autoComplete="current-password"
              disabled={isLoading}
              aria-invalid={
                !!errors.password
              }
              className="w-full rounded-lg border border-slate-300 bg-white px-4 py-3 text-slate-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 disabled:cursor-not-allowed disabled:bg-slate-100"
            />

            {errors.password && (
              <p
                role="alert"
                className="mt-1.5 text-sm text-red-500"
              >
                {
                  errors.password
                    .message
                }
              </p>
            )}

          </div>

          {/* ====================================================
              SUBMIT BUTTON
              ==================================================== */}

          <button
            type="submit"
            disabled={isLoading}
            className="inline-flex h-11 w-full items-center justify-center rounded-lg bg-blue-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
          >

            {isLoading ? (
              <>
                <span className="mr-2 h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />

                Signing in...
              </>
            ) : (
              "Sign In"
            )}

          </button>

        </form>

      </div>
    </div>
  );
}