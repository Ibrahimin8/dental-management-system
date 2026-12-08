import { baseApi } from "../../services/baseApi";
export const notificationApi = baseApi.injectEndpoints({
    endpoints: (builder) => ({
        /*
         * ============================================================
         * GET ALL NOTIFICATIONS
         * ============================================================
         *
         * GET /notifications
         */
        getNotifications: builder.query({
            query: () => "/notifications",
            providesTags: (result) => result
                ? [
                    ...result.map((notification) => ({
                        type: "Notification",
                        id: notification.id,
                    })),
                    {
                        type: "Notification",
                        id: "LIST",
                    },
                ]
                : [
                    {
                        type: "Notification",
                        id: "LIST",
                    },
                ],
        }),
        /*
         * ============================================================
         * GET UNREAD NOTIFICATIONS
         * ============================================================
         *
         * GET /notifications/unread
         */
        getUnreadNotifications: builder.query({
            query: () => "/notifications/unread",
            providesTags: (result) => result
                ? [
                    ...result.map((notification) => ({
                        type: "Notification",
                        id: notification.id,
                    })),
                    {
                        type: "Notification",
                        id: "UNREAD",
                    },
                ]
                : [
                    {
                        type: "Notification",
                        id: "UNREAD",
                    },
                ],
        }),
        /*
         * ============================================================
         * GET UNREAD COUNT
         * ============================================================
         *
         * GET /notifications/unread/count
         */
        getUnreadCount: builder.query({
            query: () => "/notifications/unread/count",
            providesTags: [
                {
                    type: "Notification",
                    id: "COUNT",
                },
            ],
        }),
        /*
         * ============================================================
         * MARK ONE NOTIFICATION AS READ
         * ============================================================
         *
         * PATCH /notifications/:id/read
         */
        markAsRead: builder.mutation({
            query: (id) => ({
                url: `/notifications/${id}/read`,
                method: "PATCH",
            }),
            invalidatesTags: (_result, _error, id) => [
                {
                    type: "Notification",
                    id,
                },
                {
                    type: "Notification",
                    id: "UNREAD",
                },
                {
                    type: "Notification",
                    id: "COUNT",
                },
            ],
        }),
        /*
         * ============================================================
         * MARK ALL NOTIFICATIONS AS READ
         * ============================================================
         *
         * PATCH /notifications/read-all
         */
        markAllAsRead: builder.mutation({
            query: () => ({
                url: "/notifications/read-all",
                method: "PATCH",
            }),
            invalidatesTags: [
                {
                    type: "Notification",
                    id: "LIST",
                },
                {
                    type: "Notification",
                    id: "UNREAD",
                },
                {
                    type: "Notification",
                    id: "COUNT",
                },
            ],
        }),
        /*
         * ============================================================
         * DELETE NOTIFICATION
         * ============================================================
         *
         * DELETE /notifications/:id
         */
        deleteNotification: builder.mutation({
            query: (id) => ({
                url: `/notifications/${id}`,
                method: "DELETE",
            }),
            invalidatesTags: (_result, _error, id) => [
                {
                    type: "Notification",
                    id,
                },
                {
                    type: "Notification",
                    id: "LIST",
                },
                {
                    type: "Notification",
                    id: "UNREAD",
                },
                {
                    type: "Notification",
                    id: "COUNT",
                },
            ],
        }),
    }),
    overrideExisting: false,
});
export const { useGetNotificationsQuery, useGetUnreadNotificationsQuery, useGetUnreadCountQuery, useMarkAsReadMutation, useMarkAllAsReadMutation, useDeleteNotificationMutation, } = notificationApi;
