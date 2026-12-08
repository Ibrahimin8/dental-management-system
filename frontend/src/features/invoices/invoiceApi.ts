import { baseApi } from "../../services/baseApi";

import type {
  CreateInvoicePayload,
  Invoice,
  UpdateInvoicePayload,
} from "./invoiceTypes";

export const invoiceApi =
  baseApi.injectEndpoints({
    endpoints: (builder) => ({
      /*
       * ==========================================================
       * GET /invoices
       * ==========================================================
       */
      getInvoices: builder.query<
        Invoice[],
        void
      >({
        query: () => "/invoices",

        providesTags: (result) =>
          result
            ? [
                ...result.flatMap(
                  (invoice) => {
                    const tags: Array<{ type: "Invoice"; id: string | number }> = [
                      {
                        type: "Invoice" as const,
                        id: invoice.id,
                      },
                    ];

                    if (
                      invoice.patientId
                    ) {
                      tags.push({
                        type:
                          "Invoice" as const,
                        id: `PATIENT-${invoice.patientId}`,
                      });
                    }

                    if (
                      invoice.treatmentPlanId
                    ) {
                      tags.push({
                        type:
                          "Invoice" as const,
                        id: `TREATMENT-PLAN-${invoice.treatmentPlanId}`,
                      });
                    }

                    return tags;
                  },
                ),

                {
                  type: "Invoice" as const,
                  id: "LIST",
                },
              ]
            : [
                {
                  type: "Invoice" as const,
                  id: "LIST",
                },
              ],
      }),

      /*
       * ==========================================================
       * GET /invoices/:id
       * ==========================================================
       */
      getInvoice: builder.query<
        Invoice,
        number
      >({
        query: (id) =>
          `/invoices/${id}`,

        providesTags: (
          result,
          _error,
          id,
        ) => [
          {
            type: "Invoice" as const,
            id,
          },

          ...(result?.patientId
            ? [
                {
                  type:
                    "Invoice" as const,
                  id: `PATIENT-${result.patientId}`,
                },
              ]
            : []),

          ...(result?.treatmentPlanId
            ? [
                {
                  type:
                    "Invoice" as const,
                  id: `TREATMENT-PLAN-${result.treatmentPlanId}`,
                },
              ]
            : []),
        ],
      }),

      /*
       * ==========================================================
       * GET /invoices/patient/:patientId
       * ==========================================================
       */
      getInvoicesByPatient:
        builder.query<
          Invoice[],
          number
        >({
          query: (patientId) =>
            `/invoices/patient/${patientId}`,

          providesTags: (
            result,
            _error,
            patientId,
          ) => [
            {
              type: "Invoice" as const,
              id: `PATIENT-${patientId}`,
            },

            ...(result
              ? result
                  .filter(
                    (invoice) =>
                      invoice
                        .treatmentPlanId !==
                      null &&
                      invoice
                        .treatmentPlanId !==
                      undefined,
                  )
                  .map(
                    (invoice) => ({
                      type:
                        "Invoice" as const,
                      id: `TREATMENT-PLAN-${invoice.treatmentPlanId}`,
                    }),
                  )
              : []),
          ],
        }),

      /*
       * ==========================================================
       * POST /invoices
       * ==========================================================
       */
      createInvoice:
        builder.mutation<
          Invoice,
          CreateInvoicePayload
        >({
          query: (body) => ({
            url: "/invoices",
            method: "POST",
            body,
          }),

          invalidatesTags: (
            _result,
            _error,
            body,
          ) => [
            {
              type: "Invoice" as const,
              id: "LIST",
            },

            {
              type: "Invoice" as const,
              id: `PATIENT-${body.patientId}`,
            },

            ...(body.treatmentPlanId
              ? [
                  {
                    type:
                      "Invoice" as const,
                    id: `TREATMENT-PLAN-${body.treatmentPlanId}`,
                  },
                  { type: "TreatmentPlan" as const, id: `BUDGET-${body.treatmentPlanId}` },
                ]
              : []),
          ],
        }),

      /*
       * ==========================================================
       * PATCH /invoices/:id
       * ==========================================================
       */
      updateInvoice:
        builder.mutation<
          Invoice,
          {
            id: number;
            body: UpdateInvoicePayload;
            patientId?: number;
            previousTreatmentPlanId?: number | null;
          }
        >({
          query: ({
            id,
            body,
          }) => ({
            url: `/invoices/${id}`,
            method: "PATCH",
            body,
          }),

          invalidatesTags: (
            result,
            _error,
            {
              id,
              patientId,
              previousTreatmentPlanId,
            },
          ) => [
            {
              type: "Invoice" as const,
              id,
            },

            {
              type: "Invoice" as const,
              id: "LIST",
            },

            ...(patientId
              ? [
                  {
                    type:
                      "Invoice" as const,
                    id: `PATIENT-${patientId}`,
                  },
                ]
              : []),

            ...(previousTreatmentPlanId
              ? [
                  {
                    type:
                      "Invoice" as const,
                    id: `TREATMENT-PLAN-${previousTreatmentPlanId}`,
                  },
                  { type: "TreatmentPlan" as const, id: `BUDGET-${previousTreatmentPlanId}` },
                ]
              : []),

            ...(result?.treatmentPlanId
              ? [
                  {
                    type:
                      "Invoice" as const,
                    id: `TREATMENT-PLAN-${result.treatmentPlanId}`,
                  },
                  { type: "TreatmentPlan" as const, id: `BUDGET-${result.treatmentPlanId}` },
                ]
              : []),
          ],
        }),
    }),

    overrideExisting: false,
  });

export const {
  useGetInvoicesQuery,
  useGetInvoiceQuery,
  useGetInvoicesByPatientQuery,
  useCreateInvoiceMutation,
  useUpdateInvoiceMutation,
} = invoiceApi;

