import { baseApi } from "../../services/baseApi";
import type { AuditLog } from "./auditLogTypes";

export const auditLogApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getAuditLogs: builder.query<AuditLog[], void>({
      query: () => "/audit-logs",
      providesTags: [{ type: "AuditLog", id: "LIST" }],
    }),
    getAuditLog: builder.query<AuditLog, number>({
      query: (id) => `/audit-logs/${id}`,
      providesTags: (_result, _error, id) => [{ type: "AuditLog", id }],
    }),
    getAuditLogsByUser: builder.query<AuditLog[], number>({
      query: (userId) => `/audit-logs/user/${userId}`,
    }),
    getAuditLogsByEntity: builder.query<AuditLog[], string>({
      query: (entity) => `/audit-logs/entity/${encodeURIComponent(entity)}`,
    }),
  }),
  overrideExisting: false,
});

export const {
  useGetAuditLogsQuery,
  useGetAuditLogQuery,
  useGetAuditLogsByUserQuery,
  useGetAuditLogsByEntityQuery,
} = auditLogApi;
