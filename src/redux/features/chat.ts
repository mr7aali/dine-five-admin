import baseApi from "../api/baseApi";

interface GetAdminSupportTicketsArgs {
    status?: string;
    priority?: string;
    page?: number;
    limit?: number;
}

interface UpdateSupportTicketStatusArgs {
    ticketId: string;
    status: string;
}

interface GetAdminCustomerConversationsArgs {
    page?: number;
    limit?: number;
}

export const chatApi = baseApi.injectEndpoints({
    endpoints: (builder) => ({
        getOrCreateConversation: builder.mutation({
            query: (data) => ({
                url: "/api/v1/chat/conversations",
                method: "POST",
                body: data,
            }),
            invalidatesTags: ["Chat"],
        }),
        getMessages: builder.query({
            query: ({ conversationId, page = 1, limit = 20 }) =>
                `/api/v1/chat/conversations/${conversationId}/messages?page=${page}&limit=${limit}`,
            providesTags: ["Chat"],
        }),
        sendMessage: builder.mutation({
            query: (data) => ({
                url: "/api/v1/chat/message/customer-to-admin",
                method: "POST",
                body: data,
            }),
            invalidatesTags: ["Chat"],
        }),
        adminStartCustomerConversation: builder.mutation({
            query: (data) => ({
                url: "/api/v1/chat/admin/start-conversation",
                method: "POST",
                body: data,
            }),
            invalidatesTags: ["Chat"],
        }),

        // ---- FIXED: explicit generic + safe default handling ----
        getAdminCustomerConversations: builder.query<any, GetAdminCustomerConversationsArgs | void>({
            query: (args) => {
                const { page = 1, limit = 20 } = args || {};
                return `/api/v1/chat/conversations?page=${page}&limit=${limit}`;
            },
            providesTags: ["Chat"],
        }),

        adminSendMessage: builder.mutation({
            query: (data) => ({
                url: "/api/v1/chat/message/admin-to-customer",
                method: "POST",
                body: data,
            }),
            invalidatesTags: ["Chat"],
        }),
        adminToProvider: builder.mutation({
            query: (data) => ({
                url: "/api/v1/chat/message/provider-to-admin",
                method: "POST",
                body: data,
            }),
            invalidatesTags: ["Chat"],
        }),
        archiveConversation: builder.mutation({
            query: ({ conversationId, status = "ARCHIVED" }) => ({
                url: `/api/v1/chat/conversations/${conversationId}/archive`,
                method: "PATCH",
                body: { status },
            }),
            invalidatesTags: ["Chat"],
        }),
        getSupportTickets: builder.query({
            query: () => "/api/v1/support/my-tickets",
            providesTags: ["Chat"],
        }),

        // ---- FIXED: explicit generic + optional status/priority, no forced defaults ----
        getAdminSupportTickets: builder.query<any, GetAdminSupportTicketsArgs | void>({
            query: (args) => {
                const { status, priority, page = 1, limit = 10 } = args || {};
                const params = new URLSearchParams();
                if (status) params.append('status', status);
                if (priority) params.append('priority', priority);
                params.append('page', String(page));
                params.append('limit', String(limit));
                return `/api/v1/support/admin/tickets?${params.toString()}`;
            },
            providesTags: ["Chat"],
        }),

        // ---- NEW: actually update ticket status (resolve / reopen / etc.) ----
        updateSupportTicketStatus: builder.mutation<any, UpdateSupportTicketStatusArgs>({
            query: ({ ticketId, status }) => ({
                url: `/api/v1/support/admin/tickets/${ticketId}/status`,
                method: "PATCH",
                body: { status },
            }),
            invalidatesTags: ["Chat"],
        }),
    }),
});

export const {
    useGetOrCreateConversationMutation,
    useGetMessagesQuery,
    useSendMessageMutation,
    useAdminStartCustomerConversationMutation,
    useGetAdminCustomerConversationsQuery,
    useAdminSendMessageMutation,
    useAdminToProviderMutation,
    useArchiveConversationMutation,
    useGetSupportTicketsQuery,
    useGetAdminSupportTicketsQuery,
    useUpdateSupportTicketStatusMutation,
} = chatApi;