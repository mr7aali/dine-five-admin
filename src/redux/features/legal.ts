import { baseApi } from "../api/baseApi";

export const legalApi = baseApi.injectEndpoints({
    endpoints: (builder) => ({
        getLegalDocuments: builder.query({
            query: (params) => {
                const { search, status, page = 1, limit = 5 } = params || {};
                let url = `/api/v1/admin/legal/documents?page=${page}&limit=${limit}`;
                if (search) url += `&search=${search}`;
                if (status) url += `&status=${status}`;
                return url;
            },
            providesTags: ["LegalDocuments"],
        }),
        // GET by documentKey → /api/v1/legal/:key
        getLegalDocumentByKey: builder.query({
            query: (key: string) => `/api/v1/legal/${key}`,
            providesTags: (_result, _error, key) => [{ type: "LegalDocuments", id: key }],
        }),
        deleteLegalDocument: builder.mutation({
            query: (id) => ({
                url: `/api/v1/admin/legal/documents/${id}`,
                method: 'DELETE',
            }),
            invalidatesTags: ["LegalDocuments"],
        }),
        createLegalDocument: builder.mutation({
            query: (data) => ({
                url: `/api/v1/admin/legal/documents`,
                method: 'POST',
                body: {
                    DocumentName: data.DocumentName,
                    documentKey: data.documentKey,
                    Type: data.Type || 'HTML',
                    Size: data.Siye || data.Size || `${(data.content || '').length} B`,
                    Siye: data.Siye || data.Size || `${(data.content || '').length} B`,
                    fileUrl: data.fileUrl || '',
                    content: data.content || '',
                    Status: data.Status || 'Active'
                }
            }),
            invalidatesTags: ["LegalDocuments"],
        }),
        updateLegalDocumentStatus: builder.mutation({
            query: ({ id, Status }) => ({
                url: `/api/v1/admin/legal/documents/${id}`,
                method: 'PATCH',
                body: { Status }
            }),
            invalidatesTags: ["LegalDocuments"],
        }),
        updateLegalDocument: builder.mutation({
            query: ({ id, ...data }) => ({
                url: `/api/v1/admin/legal/documents/${id}`,
                method: 'PATCH',
                body: {
                    DocumentName: data.DocumentName,
                    documentKey: data.documentKey,
                    Type: data.Type,
                    Size: data.Siye || data.Size || (data.content ? `${data.content.length} B` : undefined),
                    Siye: data.Siye || data.Size || (data.content ? `${data.content.length} B` : undefined),
                    fileUrl: data.fileUrl,
                    content: data.content,
                    Status: data.Status
                }
            }),
            invalidatesTags: ["LegalDocuments"],
        }),
        // PATCH by documentKey → /api/v1/legal/:key
        updateLegalDocumentByKey: builder.mutation({
            query: ({ key, content }) => ({
                url: `/api/v1/legal/${key}`,
                method: 'PATCH',
                body: { content },
            }),
            invalidatesTags: (_result, _error, { key }) => [
                { type: "LegalDocuments", id: key },
                "LegalDocuments",
            ],
        }),
        // Food Guide Endpoints
        getFoodGuide: builder.query({
            query: () => `/api/v1/admin/food-guide`,
            providesTags: ["FoodGuide"],
        }),
        updateFoodGuide: builder.mutation({
            query: (data) => ({
                url: `/api/v1/admin/food-guide`,
                method: 'PATCH',
                body: data,
            }),
            invalidatesTags: ["FoodGuide"],
        }),
    }),
});

export const {
    useGetLegalDocumentsQuery,
    useGetLegalDocumentByKeyQuery,
    useDeleteLegalDocumentMutation,
    useCreateLegalDocumentMutation,
    useUpdateLegalDocumentStatusMutation,
    useUpdateLegalDocumentMutation,
    useUpdateLegalDocumentByKeyMutation,
    useGetFoodGuideQuery,
    useUpdateFoodGuideMutation,
} = legalApi;
