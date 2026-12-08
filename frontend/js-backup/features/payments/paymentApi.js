import { baseApi } from "../../services/baseApi";
export const paymentApi = baseApi.injectEndpoints({
    endpoints: (builder) => ({
        /*
         * GET /payments
         */
        getPayments: builder.query({
            query: () => "/payments",
            providesTags: (result) => result
                ? [
                    ...result.map(({ id }) => ({
                        type: "Payment",
                        id,
                    })),
                    {
                        type: "Payment",
                        id: "LIST",
                    },
                ]
                : [
                    {
                        type: "Payment",
                        id: "LIST",
                    },
                ],
        }),
        /*
         * GET /payments/:id
         */
        getPayment: builder.query({
            query: (id) => `/payments/${id}`,
            providesTags: (_result, _error, id) => [
                {
                    type: "Payment",
                    id,
                },
            ],
        }),
        /*
         * GET /payments/invoice/:invoiceId
         */
        getPaymentsByInvoice: builder.query({
            query: (invoiceId) => `/payments/invoice/${invoiceId}`,
            providesTags: (_result, _error, invoiceId) => [
                {
                    type: "Payment",
                    id: `INVOICE-${invoiceId}`,
                },
            ],
        }),
        /*
         * POST /payments
         *
         * Note: the response is NOT a bare
         * Payment -- it's { message, payment,
         * invoice, patient, payments }, per
         * the backend transaction return
         * shape.
         */
        createPayment: builder.mutation({
            query: (body) => ({
                url: "/payments",
                method: "POST",
                body,
            }),
            invalidatesTags: (_result, _error, body) => [
                {
                    type: "Payment",
                    id: "LIST",
                },
                {
                    type: "Payment",
                    id: `INVOICE-${body.invoiceId}`,
                },
                /*
                 * A payment changes the invoice's
                 * paidAmount and status, so the
                 * Invoice cache needs invalidating
                 * too.
                 */
                {
                    type: "Invoice",
                    id: body.invoiceId,
                },
                {
                    type: "Invoice",
                    id: "LIST",
                },
            ],
        }),
    }),
    overrideExisting: false,
});
export const { useGetPaymentsQuery, useGetPaymentQuery, useGetPaymentsByInvoiceQuery, useCreatePaymentMutation, } = paymentApi;
