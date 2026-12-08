import { baseApi } from "../../services/baseApi";
export const invoiceApi = baseApi.injectEndpoints({
    endpoints: (builder) => ({
        /*
         * ==========================================================
         * GET /invoices
         * ==========================================================
         */
        getInvoices: builder.query({
            query: () => "/invoices",
            providesTags: (result) => result
                ? [
                    ...result.flatMap((invoice) => {
                        const tags = [
                            {
                                type: "Invoice",
                                id: invoice.id,
                            },
                        ];
                        if (invoice.patientId) {
                            tags.push({
                                type: "Invoice",
                                id: `PATIENT-${invoice.patientId}`,
                            });
                        }
                        if (invoice.treatmentPlanId) {
                            tags.push({
                                type: "Invoice",
                                id: `TREATMENT-PLAN-${invoice.treatmentPlanId}`,
                            });
                        }
                        return tags;
                    }),
                    {
                        type: "Invoice",
                        id: "LIST",
                    },
                ]
                : [
                    {
                        type: "Invoice",
                        id: "LIST",
                    },
                ],
        }),
        /*
         * ==========================================================
         * GET /invoices/:id
         * ==========================================================
         */
        getInvoice: builder.query({
            query: (id) => `/invoices/${id}`,
            providesTags: (result, _error, id) => [
                {
                    type: "Invoice",
                    id,
                },
                ...(result?.patientId
                    ? [
                        {
                            type: "Invoice",
                            id: `PATIENT-${result.patientId}`,
                        },
                    ]
                    : []),
                ...(result?.treatmentPlanId
                    ? [
                        {
                            type: "Invoice",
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
        getInvoicesByPatient: builder.query({
            query: (patientId) => `/invoices/patient/${patientId}`,
            providesTags: (result, _error, patientId) => [
                {
                    type: "Invoice",
                    id: `PATIENT-${patientId}`,
                },
                ...(result
                    ? result
                        .filter((invoice) => invoice
                        .treatmentPlanId !==
                        null &&
                        invoice
                            .treatmentPlanId !==
                            undefined)
                        .map((invoice) => ({
                        type: "Invoice",
                        id: `TREATMENT-PLAN-${invoice.treatmentPlanId}`,
                    }))
                    : []),
            ],
        }),
        /*
         * ==========================================================
         * POST /invoices
         * ==========================================================
         */
        createInvoice: builder.mutation({
            query: (body) => ({
                url: "/invoices",
                method: "POST",
                body,
            }),
            invalidatesTags: (_result, _error, body) => [
                {
                    type: "Invoice",
                    id: "LIST",
                },
                {
                    type: "Invoice",
                    id: `PATIENT-${body.patientId}`,
                },
                ...(body.treatmentPlanId
                    ? [
                        {
                            type: "Invoice",
                            id: `TREATMENT-PLAN-${body.treatmentPlanId}`,
                        },
                        { type: "TreatmentPlan", id: `BUDGET-${body.treatmentPlanId}` },
                    ]
                    : []),
            ],
        }),
        /*
         * ==========================================================
         * PATCH /invoices/:id
         * ==========================================================
         */
        updateInvoice: builder.mutation({
            query: ({ id, body, }) => ({
                url: `/invoices/${id}`,
                method: "PATCH",
                body,
            }),
            invalidatesTags: (result, _error, { id, patientId, previousTreatmentPlanId, }) => [
                {
                    type: "Invoice",
                    id,
                },
                {
                    type: "Invoice",
                    id: "LIST",
                },
                ...(patientId
                    ? [
                        {
                            type: "Invoice",
                            id: `PATIENT-${patientId}`,
                        },
                    ]
                    : []),
                ...(previousTreatmentPlanId
                    ? [
                        {
                            type: "Invoice",
                            id: `TREATMENT-PLAN-${previousTreatmentPlanId}`,
                        },
                        { type: "TreatmentPlan", id: `BUDGET-${previousTreatmentPlanId}` },
                    ]
                    : []),
                ...(result?.treatmentPlanId
                    ? [
                        {
                            type: "Invoice",
                            id: `TREATMENT-PLAN-${result.treatmentPlanId}`,
                        },
                        { type: "TreatmentPlan", id: `BUDGET-${result.treatmentPlanId}` },
                    ]
                    : []),
            ],
        }),
    }),
    overrideExisting: false,
});
export const { useGetInvoicesQuery, useGetInvoiceQuery, useGetInvoicesByPatientQuery, useCreateInvoiceMutation, useUpdateInvoiceMutation, } = invoiceApi;
