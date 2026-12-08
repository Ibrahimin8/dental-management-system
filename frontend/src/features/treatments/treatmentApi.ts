import { baseApi } from "../../services/baseApi";

import type {
  CreateTreatmentPayload,
  Treatment,
  UpdateTreatmentPayload,
} from "./treatmentTypes";

export const treatmentApi =
  baseApi.injectEndpoints({
    endpoints: (builder) => ({
      /*
       * GET /treatments
       */
      getTreatments: builder.query<
        Treatment[],
        void
      >({
        query: () => "/treatments",

        providesTags: (result) =>
          result
            ? [
                ...result.map(({ id }) => ({
                  type: "Treatment" as const,
                  id,
                })),

                {
                  type: "Treatment" as const,
                  id: "LIST",
                },
              ]
            : [
                {
                  type: "Treatment" as const,
                  id: "LIST",
                },
              ],
      }),

      /*
       * GET /treatments/:id
       */
      getTreatment: builder.query<
        Treatment,
        number
      >({
        query: (id) =>
          `/treatments/${id}`,

        providesTags: (
          _result,
          _error,
          id,
        ) => [
          {
            type: "Treatment",
            id,
          },
        ],
      }),

      /*
       * GET /treatments/plan/:planId
       */
      getTreatmentsByPlan:
        builder.query<
          Treatment[],
          number
        >({
          query: (planId) =>
            `/treatments/plan/${planId}`,

          providesTags: (
            _result,
            _error,
            planId,
          ) => [
            {
              type: "Treatment",
              id: `PLAN-${planId}`,
            },
          ],
        }),

      /*
       * POST /treatments
       */
      createTreatment:
        builder.mutation<
          Treatment,
          CreateTreatmentPayload
        >({
          query: (body) => ({
            url: "/treatments",
            method: "POST",
            body,
          }),

          invalidatesTags: (
            _result,
            _error,
            body,
          ) => [
            {
              type: "Treatment",
              id: "LIST",
            },

            ...(body.treatmentPlanId
              ? [
                  {
                    type: "TreatmentPlan" as const,
                    id: body.treatmentPlanId,
                  },

                  {
                    type: "Treatment" as const,
                    id: `PLAN-${body.treatmentPlanId}`,
                  },
                ]
              : []),
          ],
        }),

      /*
       * PATCH /treatments/:id
       */
      updateTreatment:
        builder.mutation<
          Treatment,
          {
            id: number;

            body: UpdateTreatmentPayload;

            previousTreatmentPlanId?: number | null;
          }
        >({
          query: ({
            id,
            body,
          }) => ({
            url: `/treatments/${id}`,
            method: "PATCH",
            body,
          }),

          invalidatesTags: (
            _result,
            _error,
            {
              id,
              body,
              previousTreatmentPlanId,
            },
          ) => {
            const planIds =
              new Set<number>();

            if (
              body.treatmentPlanId
            ) {
              planIds.add(
                body.treatmentPlanId,
              );
            }

            if (
              previousTreatmentPlanId
            ) {
              planIds.add(
                previousTreatmentPlanId,
              );
            }

            return [
              {
                type: "Treatment" as const,
                id,
              },

              {
                type: "Treatment" as const,
                id: "LIST",
              },

              ...Array.from(
                planIds,
              ).map((planId) => ({
                type:
                  "TreatmentPlan" as const,
                id: planId,
              })),

              ...Array.from(
                planIds,
              ).map((planId) => ({
                type:
                  "Treatment" as const,
                id: `PLAN-${planId}`,
              })),
            ];
          },
        }),

      /*
       * DELETE /treatments/:id
       */
      deleteTreatment:
        builder.mutation<
          void,
          {
            id: number;

            treatmentPlanId?:
              | number
              | null;
          }
        >({
          query: ({ id }) => ({
            url: `/treatments/${id}`,
            method: "DELETE",
          }),

          invalidatesTags: (
            _result,
            _error,
            {
              id,
              treatmentPlanId,
            },
          ) => [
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
                    type:
                      "TreatmentPlan" as const,
                    id: treatmentPlanId,
                  },

                  {
                    type:
                      "Treatment" as const,
                    id: `PLAN-${treatmentPlanId}`,
                  },
                ]
              : []),
          ],
        }),
    }),

    overrideExisting: false,
  });

export const {
  useGetTreatmentsQuery,
  useGetTreatmentQuery,
  useGetTreatmentsByPlanQuery,
  useCreateTreatmentMutation,
  useUpdateTreatmentMutation,
  useDeleteTreatmentMutation,
} = treatmentApi;