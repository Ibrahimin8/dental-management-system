import {
  baseApi,
} from "../../services/baseApi";

import type {
  Dentist,
} from "./dentistTypes";

export const dentistApi =
  baseApi.injectEndpoints({
    endpoints: (builder) => ({
      getDentists:
        builder.query<
          Dentist[],
          void
        >({
          query: () =>
            "/dentists",

          providesTags: [
            "Dentist",
          ],
        }),

      getDentist:
        builder.query<
          Dentist,
          number
        >({
          query: (id) =>
            `/dentists/${id}`,
        }),
    }),
  });

export const {
  useGetDentistsQuery,
  useGetDentistQuery,
} = dentistApi;