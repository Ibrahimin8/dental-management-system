import { baseApi } from "../../services/baseApi";

import type {
  CreateDiagnosisPayload,
  Diagnosis,
  UpdateDiagnosisPayload,
} from "./diagnosisTypes";

export const diagnosisApi =
  baseApi.injectEndpoints({
    endpoints: (builder) => ({
      /*
       * GET /diagnoses
       */
      getDiagnoses: builder.query<
        Diagnosis[],
        void
      >({
        query: () => "/diagnoses",

        providesTags: (result) =>
          result
            ? [
                ...result.map(({ id }) => ({
                  type: "Diagnosis" as const,
                  id,
                })),

                {
                  type: "Diagnosis" as const,
                  id: "LIST",
                },
              ]
            : [
                {
                  type: "Diagnosis" as const,
                  id: "LIST",
                },
              ],
      }),

      /*
       * GET /diagnoses/:id
       */
      getDiagnosis: builder.query<
        Diagnosis,
        number
      >({
        query: (id) =>
          `/diagnoses/${id}`,

        providesTags: (
          _result,
          _error,
          id,
        ) => [
          {
            type: "Diagnosis",
            id,
          },
        ],
      }),

      /*
       * GET /diagnoses/patient/:patientId
       */
      getDiagnosesByPatient:
        builder.query<
          Diagnosis[],
          number
        >({
          query: (patientId) =>
            `/diagnoses/patient/${patientId}`,

          providesTags: (
            _result,
            _error,
            patientId,
          ) => [
            {
              type: "Diagnosis",
              id: `PATIENT-${patientId}`,
            },
          ],
        }),

      /*
       * POST /diagnoses
       */
      createDiagnosis:
        builder.mutation<
          Diagnosis,
          CreateDiagnosisPayload
        >({
          query: (body) => ({
            url: "/diagnoses",
            method: "POST",
            body,
          }),

          invalidatesTags: (
            _result,
            _error,
            body,
          ) => [
            {
              type: "Diagnosis",
              id: "LIST",
            },

            {
              type: "Diagnosis",
              id: `PATIENT-${body.patientId}`,
            },
          ],
        }),

      /*
       * PATCH /diagnoses/:id
       */
      updateDiagnosis:
        builder.mutation<
          Diagnosis,
          {
            id: number;

            body: UpdateDiagnosisPayload;

            /*
             * Pass the diagnosis's patientId
             * so the patient-scoped list also
             * gets invalidated on update.
             */
            patientId?: number;
          }
        >({
          query: ({
            id,
            body,
          }) => ({
            url: `/diagnoses/${id}`,
            method: "PATCH",
            body,
          }),

          invalidatesTags: (
            _result,
            _error,
            {
              id,
              patientId,
            },
          ) => [
            {
              type: "Diagnosis",
              id,
            },

            {
              type: "Diagnosis",
              id: "LIST",
            },

            ...(patientId
              ? [
                  {
                    type: "Diagnosis" as const,
                    id: `PATIENT-${patientId}`,
                  },
                ]
              : []),
          ],
        }),

      /*
       * DELETE /diagnoses/:id
       */
      deleteDiagnosis:
        builder.mutation<
          void,
          {
            id: number;

            patientId?: number;
          }
        >({
          query: ({ id }) => ({
            url: `/diagnoses/${id}`,
            method: "DELETE",
          }),

          invalidatesTags: (
            _result,
            _error,
            {
              id,
              patientId,
            },
          ) => [
            {
              type: "Diagnosis",
              id,
            },

            {
              type: "Diagnosis",
              id: "LIST",
            },

            ...(patientId
              ? [
                  {
                    type: "Diagnosis" as const,
                    id: `PATIENT-${patientId}`,
                  },
                ]
              : []),
          ],
        }),
    }),

    overrideExisting: false,
  });

export const {
  useGetDiagnosesQuery,
  useGetDiagnosisQuery,
  useGetDiagnosesByPatientQuery,
  useCreateDiagnosisMutation,
  useUpdateDiagnosisMutation,
  useDeleteDiagnosisMutation,
} = diagnosisApi;