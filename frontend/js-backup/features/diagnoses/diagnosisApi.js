import { baseApi } from "../../services/baseApi";
export const diagnosisApi = baseApi.injectEndpoints({
    endpoints: (builder) => ({
        /*
         * GET /diagnoses
         */
        getDiagnoses: builder.query({
            query: () => "/diagnoses",
            providesTags: (result) => result
                ? [
                    ...result.map(({ id }) => ({
                        type: "Diagnosis",
                        id,
                    })),
                    {
                        type: "Diagnosis",
                        id: "LIST",
                    },
                ]
                : [
                    {
                        type: "Diagnosis",
                        id: "LIST",
                    },
                ],
        }),
        /*
         * GET /diagnoses/:id
         */
        getDiagnosis: builder.query({
            query: (id) => `/diagnoses/${id}`,
            providesTags: (_result, _error, id) => [
                {
                    type: "Diagnosis",
                    id,
                },
            ],
        }),
        /*
         * GET /diagnoses/patient/:patientId
         */
        getDiagnosesByPatient: builder.query({
            query: (patientId) => `/diagnoses/patient/${patientId}`,
            providesTags: (_result, _error, patientId) => [
                {
                    type: "Diagnosis",
                    id: `PATIENT-${patientId}`,
                },
            ],
        }),
        /*
         * POST /diagnoses
         */
        createDiagnosis: builder.mutation({
            query: (body) => ({
                url: "/diagnoses",
                method: "POST",
                body,
            }),
            invalidatesTags: (_result, _error, body) => [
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
        updateDiagnosis: builder.mutation({
            query: ({ id, body, }) => ({
                url: `/diagnoses/${id}`,
                method: "PATCH",
                body,
            }),
            invalidatesTags: (_result, _error, { id, patientId, }) => [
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
                            type: "Diagnosis",
                            id: `PATIENT-${patientId}`,
                        },
                    ]
                    : []),
            ],
        }),
        /*
         * DELETE /diagnoses/:id
         */
        deleteDiagnosis: builder.mutation({
            query: ({ id }) => ({
                url: `/diagnoses/${id}`,
                method: "DELETE",
            }),
            invalidatesTags: (_result, _error, { id, patientId, }) => [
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
                            type: "Diagnosis",
                            id: `PATIENT-${patientId}`,
                        },
                    ]
                    : []),
            ],
        }),
    }),
    overrideExisting: false,
});
export const { useGetDiagnosesQuery, useGetDiagnosisQuery, useGetDiagnosesByPatientQuery, useCreateDiagnosisMutation, useUpdateDiagnosisMutation, useDeleteDiagnosisMutation, } = diagnosisApi;
