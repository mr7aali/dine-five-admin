import { baseApi } from "../api/baseApi";

export const dashboardApi = baseApi.injectEndpoints({
    endpoints: (builder) => ({
        getDashboardStats: builder.query({
            query: (filter) => `/api/v1/admin/analytics/overview?filter=${filter}`,
            providesTags: ["dashboardStats"],
        }),
        getRevenueStats: builder.query({
            query: (filter) => `/api/v1/admin/analytics/revenue?filter=${filter}`,
            providesTags: ["earnings-overview"],
        }),
        getOrderStats: builder.query({
            query: (filter) => `/api/v1/admin/analytics/orders?filter=${filter}`,
            providesTags: ["dashboardStats"],
        }),
        getRecentOrders: builder.query({
            query: () => `/api/v1/admin/analytics/recent-orders?page=1&limit=5`,
            providesTags: ["dashboardStats"],
        }),
        getActivities: builder.query({
            query: () => `/api/v1/activities?page=1&limit=10`,
            providesTags: ["dashboardStats"],
        }),
        getTopRestaurants: builder.query({
            query: (filter) => `/api/v1/admin/dashboard/top-restaurants?filter=${filter || 'month'}`,
            providesTags: ["dashboardStats"],
        }),
        getTrendingMenus: builder.query({
            query: (filter) => `/api/v1/admin/dashboard/trending-menus?filter=${filter || 'year'}`,
            providesTags: ["dashboardStats"],
        }),
        getRestaurantStats: builder.query({
            query: (restaurantId) => `/api/v1/admin/dashboard/stats/${restaurantId}`,
        }),
        getRestaurantProfile: builder.query({
            query: (restaurantId) => `/api/v1/admin/restaurants/${restaurantId}`,
            providesTags: (_result, _error, id) => [{ type: "RestaurantProfile", id }],
        }),
        getRestaurantExtraProfile: builder.query({
            query: (restaurantId) => `/api/v1/admin/restaurants/${restaurantId}/profile`,
            providesTags: (_result, _error, id) => [{ type: "RestaurantProfile", id }],
        }),
        getRestaurantPickupWindows: builder.query({
            query: (restaurantId) => `/api/v1/admin/restaurants/${restaurantId}/pickup-windows`,
        }),
        getRestaurantActivitySummary: builder.query({
            query: (restaurantId) => `/api/v1/admin/dashboard/activity-summary/${restaurantId}`,
        }),
        getRestaurantLocation: builder.query({
            query: (restaurantId) => `/api/v1/admin/restaurants/${restaurantId}/location`,
        }),
        getRestaurantCompliance: builder.query({
            query: (restaurantId) => `/api/v1/admin/restaurants/${restaurantId}/compliance`,
        }),
        blockRestaurant: builder.mutation({
            query: (restaurantId) => ({
                url: `/api/v1/admin/restaurants/${restaurantId}/block`,
                method: 'POST',
                body: {},
            }),
            invalidatesTags: (_result, _error, id) => [{ type: "RestaurantProfile", id }, "dashboardStats"],
        }),
        unblockRestaurant: builder.mutation({
            query: (restaurantId) => ({
                url: `/api/v1/admin/restaurants/${restaurantId}/unblock`,
                method: 'POST',
                body: {},
            }),
            invalidatesTags: (_result, _error, id) => [{ type: "RestaurantProfile", id }, "dashboardStats"],
        }),
        getRestaurantOrders: builder.query({
            query: (restaurantId) => `/api/v1/admin/providers/${restaurantId}/orders`,
        }),
        getRestaurantFoods: builder.query({
            query: ({ restaurantId, page = 1, limit = 20, status }: { restaurantId: string; page?: number; limit?: number; status?: string }) => {
                let url = `/api/v1/admin/restaurants/${restaurantId}/foods?page=${page}&limit=${limit}`;
                if (status && status !== 'all') url += `&status=${status}`;
                return url;
            },
        }),
        getRestaurantReviews: builder.query({
            query: ({ id, rating, page = 1, limit = 20 }) => {
                let url = `/api/v1/admin/providers/${id}/reviews?page=${page}&limit=${limit}`;
                if (rating && rating !== 'all') {
                    url += `&rating=${rating}`;
                }
                return url;
            },
        }),
        getGlobalReviews: builder.query({
            query: () => `/api/v1/admin/reviews?page=1&limit=5`,
            providesTags: ["dashboardStats"],
        }),
        getAllRestaurants: builder.query({
            query: ({ state, status, rating, page = 1, limit = 20 }) => {
                let url = `/api/v1/admin/restaurants?page=${page}&limit=${limit}`;
                if (state && state !== 'all_states' && state !== 'all') url += `&state=${state}`;
                if (status && status !== 'all_status' && status !== 'all') url += `&status=${status}`;
                if (rating && rating !== 'all_ratings' && rating !== 'all') url += `&rating=${rating}`;
                return url;
            },
            providesTags: ["dashboardStats"],
        }),
        approveRestaurant: builder.mutation({
            query: (restaurantId) => ({
                url: `/api/v1/admin/restaurants/${restaurantId}/approve`,
                method: 'POST',
            }),
            invalidatesTags: ["dashboardStats"],
        }),
        rejectRestaurant: builder.mutation({
            query: (restaurantId) => ({
                url: `/api/v1/admin/restaurants/${restaurantId}/reject`,
                method: 'POST',
            }),
            invalidatesTags: ["dashboardStats"],
        }),
        getPendingProviders: builder.query({
            query: (params) => {
              const queryStr = params ? new URLSearchParams(params).toString() : '';
              return `/api/v1/admin/providers/pending${queryStr ? `?${queryStr}` : ''}`;
            },
            providesTags: ["dashboardStats"],
        }),
        getProviderVerificationDetails: builder.query({
            query: (id) => `/api/v1/admin/providers/${id}/verification`,
            providesTags: (_result, _error, id) => [{ type: "RestaurantProfile", id }],
        }),
        verifyProvider: builder.mutation({
            query: ({ id, status, reason }: { id: string; status: 'APPROVED' | 'REJECTED'; reason?: string }) => ({
                url: `/api/v1/admin/providers/${id}/verify`,
                method: 'PATCH',
                body: { status, reason },
            }),
            invalidatesTags: (_result, _error, arg) => [{ type: "RestaurantProfile", id: arg.id }, "dashboardStats"],
        }),
        getCustomers: builder.query({
            query: ({ page = 1, limit = 10 }) =>
                `/api/v1/admin/users/customers?status=all_status&page=${page}&limit=${limit}`,
            providesTags: ["admin-users"],
        }),
        blockCustomer: builder.mutation({
            query: (id) => ({
                url: `/api/v1/admin/users/${id}/block`,
                method: 'PATCH',
                body: {},
            }),
            invalidatesTags: ["admin-users"],
        }),
        unblockCustomer: builder.mutation({
            query: (id) => ({
                url: `/api/v1/admin/users/${id}/unblock`,
                method: 'PATCH',
                body: {},
            }),
            invalidatesTags: ["admin-users"],
        }),
        getSingleCustomer: builder.query({
            query: (id) => `/api/v1/admin/customers/dashboard/${id}?page=1&limit=10`,
            providesTags: (_result, _error, id) => [{ type: "admin-users", id }],
        }),
        getCustomerProfile: builder.query({
            query: (id) => `/api/v1/admin/customers/dashboard/admin/${id}/profile`,
            providesTags: (_result, _error, id) => [{ type: "admin-users", id }],
        }),
        getTransactionOrders: builder.query({
            query: ({ providerId, status = 'all_status', page = 1, limit = 20, timeFilter, startDate, endDate }) => {
                let url = `/api/v1/admin/transactions-orders/${providerId ? providerId : ''}?page=${page}&limit=${limit}&status=${status}`;
                if (timeFilter && timeFilter !== 'all_time' && timeFilter !== 'custom') {
                    url += `&filter=${timeFilter}`;
                }
                if (startDate) {
                    url += `&startDate=${startDate}`;
                }
                if (endDate) {
                    url += `&endDate=${endDate}`;
                }
                return url;
            },
            providesTags: ["dashboardStats"],
        }),
        getOrderDetails: builder.query({
            query: (orderId) => `/api/v1/admin/orders/${orderId}`,
            providesTags: (_result, _error, id) => [{ type: "dashboardStats", id }],
        }),
        replyToReview: builder.mutation({
            query: ({ reviewId, comment }: { reviewId: string; comment: string }) => ({
                url: `/api/v1/reviews/${reviewId}/reply`,
                method: 'POST',
                body: { comment },
            }),
            invalidatesTags: ["dashboardStats"],
        }),
        getDonations: builder.query({
            query: ({ status = 'all', page = 1, limit = 20 }) =>
                `/api/v1/admin/donation/tokens?status=${status}&page=${page}&limit=${limit}`,
            providesTags: ["donations"],
        }),
        getDonationClaims: builder.query({
            query: ({ page = 1, limit = 10 }) =>
                `/api/v1/admin/donation/claims?page=${page}&limit=${limit}`,
            providesTags: ["donations"],
        }),
    }),
});

export const { useGetDashboardStatsQuery, useGetRevenueStatsQuery, useGetOrderStatsQuery, useGetRecentOrdersQuery, useGetActivitiesQuery, useGetTopRestaurantsQuery, useGetTrendingMenusQuery, useGetRestaurantStatsQuery, useGetRestaurantProfileQuery, useGetRestaurantExtraProfileQuery, useGetRestaurantPickupWindowsQuery, useGetRestaurantActivitySummaryQuery, useGetRestaurantLocationQuery, useGetRestaurantComplianceQuery, useBlockRestaurantMutation, useUnblockRestaurantMutation, useGetRestaurantOrdersQuery, useGetRestaurantFoodsQuery, useGetRestaurantReviewsQuery, useGetGlobalReviewsQuery, useGetAllRestaurantsQuery, useApproveRestaurantMutation, useRejectRestaurantMutation, useGetPendingProvidersQuery, useGetProviderVerificationDetailsQuery, useVerifyProviderMutation, useGetCustomersQuery, useBlockCustomerMutation, useUnblockCustomerMutation, useGetSingleCustomerQuery, useGetCustomerProfileQuery, useGetTransactionOrdersQuery, useGetOrderDetailsQuery, useReplyToReviewMutation, useGetDonationsQuery, useGetDonationClaimsQuery } = dashboardApi;
