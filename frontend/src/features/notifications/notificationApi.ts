import { baseApi } from "../../services/baseApi";

import type {
  DeleteNotificationResponse,
  MarkAllAsReadResponse,
  Notification,
  UnreadCountResponse,
} from "./notificationTypes";

export const notificationApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    /*
     * ============================================================
     * GET ALL NOTIFICATIONS
     * ============================================================
     *
     * GET /notifications
     */
    getNotifications: builder.query<
      Notification[],
      void
    >({
      query: () => "/notifications",

      providesTags: (result) =>
        result
          ? [
              ...result.map(
                (notification) => ({
                  type: "Notification" as const,
                  id: notification.id,
                }),
              ),
              {
                type: "Notification" as const,
                id: "LIST",
              },
            ]
          : [
              {
                type: "Notification" as const,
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
    getUnreadNotifications: builder.query<
      Notification[],
      void
    >({
      query: () => "/notifications/unread",

      providesTags: (result) =>
        result
          ? [
              ...result.map(
                (notification) => ({
                  type: "Notification" as const,
                  id: notification.id,
                }),
              ),
              {
                type: "Notification" as const,
                id: "UNREAD",
              },
            ]
          : [
              {
                type: "Notification" as const,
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
    getUnreadCount: builder.query<
      UnreadCountResponse,
      void
    >({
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
    markAsRead: builder.mutation<
      Notification,
      number
    >({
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
    markAllAsRead: builder.mutation<
      MarkAllAsReadResponse,
      void
    >({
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
    deleteNotification: builder.mutation<
      DeleteNotificationResponse,
      number
    >({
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

export const {
  useGetNotificationsQuery,
  useGetUnreadNotificationsQuery,
  useGetUnreadCountQuery,
  useMarkAsReadMutation,
  useMarkAllAsReadMutation,
  useDeleteNotificationMutation,
} = notificationApi;

