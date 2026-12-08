import { baseApi } from "../../services/baseApi";
/**
 * ============================================================
 * TREATMENT PLAN API
 * ============================================================
 *
 * Backend endpoints:
 *
 * GET    /treatment-plans
 * GET    /treatment-plans/:id
 * GET    /treatment-plans/patient/:patientId
 * POST   /treatment-plans
 * PATCH  /treatment-plans/:id
 * DELETE /treatment-plans/:id
 *
 * IMPORTANT:
 *
 * Treatment plan creation now requires:
 *
 * appointmentId
 * patientId
 * name
 *
 * The appointment relationship is therefore represented in
 * CreateTreatmentPlanPayload.
 */
export const treatmentPlanApi = baseApi.injectEndpoints({
    endpoints: (builder) => ({
        /**
         * ======================================================
         * GET ALL TREATMENT PLANS
         * ======================================================
         *
         * GET /treatment-plans
         */
        getTreatmentPlans: builder.query({
            query: () => "/treatment-plans",
            providesTags: (result) => result
                ? [
                    ...result.map(({ id }) => ({
                        type: "TreatmentPlan",
                        id,
                    })),
                    {
                        type: "TreatmentPlan",
                        id: "LIST",
                    },
                ]
                : [
                    {
                        type: "TreatmentPlan",
                        id: "LIST",
                    },
                ],
        }),
        /**
         * ======================================================
         * GET TREATMENT PLAN BY ID
         * ======================================================
         *
         * GET /treatment-plans/:id
         */
        getTreatmentPlan: builder.query({
            query: (id) => `/treatment-plans/${id}`,
            providesTags: (_result, _error, id) => [
                {
                    type: "TreatmentPlan",
                    id,
                },
            ],
        }),
        /**
         * ======================================================
         * GET TREATMENT PLANS BY PATIENT
         * ======================================================
         *
         * GET /treatment-plans/patient/:patientId
         */
        getTreatmentPlansByPatient: builder.query({
            query: (patientId) => `/treatment-plans/patient/${patientId}`,
            providesTags: (_result, _error, patientId) => [
                {
                    type: "TreatmentPlan",
                    id: `PATIENT-${patientId}`,
                },
            ],
        }),
        getTreatmentPlanBudget: builder.query({
            query: (id) => `/treatment-plans/${id}/budget`,
            providesTags: (_result, _error, id) => [
                { type: "TreatmentPlan", id: `BUDGET-${id}` },
            ],
        }),
        /**
         * ======================================================
         * CREATE TREATMENT PLAN
         * ======================================================
         *
         * POST /treatment-plans
         *
         * Required payload:
         *
         * {
         *   appointmentId: number;
         *   patientId: number;
         *   name: string;
         *   description?: string;
         *   status?: TreatmentPlanStatus;
         *   totalCost?: number;
         * }
         *
         * The appointment and patient relationship must already
         * be validated by the backend.
         */
        createTreatmentPlan: builder.mutation({
            query: (body) => ({
                url: "/treatment-plans",
                method: "POST",
                body,
            }),
            invalidatesTags: [
                {
                    type: "TreatmentPlan",
                    id: "LIST",
                },
            ],
        }),
        /**
         * ======================================================
         * UPDATE TREATMENT PLAN
         * ======================================================
         *
         * PATCH /treatment-plans/:id
         *
         * IMPORTANT:
         *
         * appointmentId and patientId are intentionally not part
         * of UpdateTreatmentPlanPayload.
         *
         * This keeps the treatment plan attached to its original
         * clinical appointment after creation.
         */
        updateTreatmentPlan: builder.mutation({
            query: ({ id, body }) => ({
                url: `/treatment-plans/${id}`,
                method: "PATCH",
                body,
            }),
            invalidatesTags: (_result, _error, { id }) => [
                { type: "TreatmentPlan", id: `BUDGET-${id}` },
                {
                    type: "TreatmentPlan",
                    id,
                },
                {
                    type: "TreatmentPlan",
                    id: "LIST",
                },
            ],
        }),
        /**
         * ======================================================
         * DELETE TREATMENT PLAN
         * ======================================================
         *
         * DELETE /treatment-plans/:id
         */
        deleteTreatmentPlan: builder.mutation({
            query: (id) => ({
                url: `/treatment-plans/${id}`,
                method: "DELETE",
            }),
            invalidatesTags: [
                {
                    type: "TreatmentPlan",
                    id: "LIST",
                },
            ],
        }),
    }),
    overrideExisting: false,
});
/**
 * ============================================================
 * GENERATED RTK QUERY HOOKS
 * ============================================================
 */
export const { useGetTreatmentPlansQuery, useGetTreatmentPlanQuery, useGetTreatmentPlanBudgetQuery, useGetTreatmentPlansByPatientQuery, useCreateTreatmentPlanMutation, useUpdateTreatmentPlanMutation, useDeleteTreatmentPlanMutation, } = treatmentPlanApi;
