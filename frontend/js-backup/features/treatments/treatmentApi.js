import { baseApi } from "../../services/baseApi";
export const treatmentApi = baseApi.injectEndpoints({
    endpoints: (builder) => ({
        /*
         * GET /treatments
         */
        getTreatments: builder.query({
            query: () => "/treatments",
            providesTags: (result) => result
                ? [
                    ...result.map(({ id }) => ({
                        type: "Treatment",
                        id,
                    })),
                    {
                        type: "Treatment",
                        id: "LIST",
                    },
                ]
                : [
                    {
                        type: "Treatment",
                        id: "LIST",
                    },
                ],
        }),
        /*
         * GET /treatments/:id
         */
        getTreatment: builder.query({
            query: (id) => `/treatments/${id}`,
            providesTags: (_result, _error, id) => [
                {
                    type: "Treatment",
                    id,
                },
            ],
        }),
        /*
         * GET /treatments/plan/:planId
         */
        getTreatmentsByPlan: builder.query({
            query: (planId) => `/treatments/plan/${planId}`,
            providesTags: (_result, _error, planId) => [
                {
                    type: "Treatment",
                    id: `PLAN-${planId}`,
                },
            ],
        }),
        /*
         * POST /treatments
         */
        createTreatment: builder.mutation({
            query: (body) => ({
                url: "/treatments",
                method: "POST",
                body,
            }),
            invalidatesTags: (_result, _error, body) => [
                {
                    type: "Treatment",
                    id: "LIST",
                },
                ...(body.treatmentPlanId
                    ? [
                        {
                            type: "TreatmentPlan",
                            id: body.treatmentPlanId,
                        },
                        {
                            type: "Treatment",
                            id: `PLAN-${body.treatmentPlanId}`,
                        },
                    ]
                    : []),
            ],
        }),
        /*
         * PATCH /treatments/:id
         */
        updateTreatment: builder.mutation({
            query: ({ id, body, }) => ({
                url: `/treatments/${id}`,
                method: "PATCH",
                body,
            }),
            invalidatesTags: (_result, _error, { id, body, previousTreatmentPlanId, }) => {
                const planIds = new Set();
                if (body.treatmentPlanId) {
                    planIds.add(body.treatmentPlanId);
                }
                if (previousTreatmentPlanId) {
                    planIds.add(previousTreatmentPlanId);
                }
                return [
                    {
                        type: "Treatment",
                        id,
                    },
                    {
                        type: "Treatment",
                        id: "LIST",
                    },
                    ...Array.from(planIds).map((planId) => ({
                        type: "TreatmentPlan",
                        id: planId,
                    })),
                    ...Array.from(planIds).map((planId) => ({
                        type: "Treatment",
                        id: `PLAN-${planId}`,
                    })),
                ];
            },
        }),
        /*
         * DELETE /treatments/:id
         */
        deleteTreatment: builder.mutation({
            query: ({ id }) => ({
                url: `/treatments/${id}`,
                method: "DELETE",
            }),
            invalidatesTags: (_result, _error, { id, treatmentPlanId, }) => [
                {
                    type: "Treatment",
                    id,
                },
                {
                    type: "Treatment",
                    id: "LIST",
                },
                ...(treatmentPlanId
                    ? [
                        {
                            type: "TreatmentPlan",
                            id: treatmentPlanId,
                        },
                        {
                            type: "Treatment",
                            id: `PLAN-${treatmentPlanId}`,
                        },
                    ]
                    : []),
            ],
        }),
    }),
    overrideExisting: false,
});
export const { useGetTreatmentsQuery, useGetTreatmentQuery, useGetTreatmentsByPlanQuery, useCreateTreatmentMutation, useUpdateTreatmentMutation, useDeleteTreatmentMutation, } = treatmentApi;
