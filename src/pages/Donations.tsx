import { useState, useMemo } from 'react';
import { AdminLayout } from '../components/layout/AdminLayout';
import { Table } from '../components/ui/Table';
import { Badge } from '../components/ui/Badge';
import { Card } from '../components/ui/Card';
import { FilterSelect } from '../components/ui/FilterSelect';
import { Gift, Heart, UserCheck, Loader2, Store, Utensils } from 'lucide-react';
import { useGetDonationClaimsQuery, useGetDonationsQuery } from '../redux/features/dashboardApi';
import { format } from 'date-fns';

const formatDateTime = (value?: string | null) => {
  if (!value) return 'N/A';
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? 'N/A' : format(date, 'MMM dd, yyyy HH:mm');
};

const formatMoney = (value: unknown) => {
  const amount = Number(value);
  return `$${(Number.isFinite(amount) ? amount : 0).toFixed(2)}`;
};

export function Donations() {
  const [currentPage, setCurrentPage] = useState(1);
  const [claimsPage, setClaimsPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState('all');

  const { data: apiResponse, isLoading } = useGetDonationsQuery({
    status: statusFilter,
    page: currentPage,
    limit: 10,
  });
  const { data: claimsResponse, isLoading: isClaimsLoading } = useGetDonationClaimsQuery({
    page: claimsPage,
    limit: 10,
  });

  const tokens = useMemo(() => {
    if (!apiResponse?.data?.tokens) return [];
    return apiResponse.data.tokens.map((item: any) => ({
      id: item._id,
      tokenId: item.tokenId,
      donorName: item.donorUserId?.fullName || 'Anonymous',
      donorEmail: item.donorUserId?.email || '',
      mealCount: item.mealCount,
      totalPaid: formatMoney(item.totalPaid),
      status: item.status,
      claimedByName: item.claimedByUserId?.fullName || null,
      createdAt: formatDateTime(item.createdAt),
      claimedAt: item.claimedAt ? formatDateTime(item.claimedAt) : null,
    }));
  }, [apiResponse]);

  const claims = useMemo(() => {
    if (!claimsResponse?.data?.claims) return [];
    return claimsResponse.data.claims.map((item: any) => ({
      id: item._id,
      tokenId: item.tokenId,
      customerName: item.customer?.name || 'Unknown customer',
      customerEmail: item.customer?.email || '',
      restaurantName: item.restaurant?.name || 'Unknown restaurant',
      restaurantEmail: item.restaurant?.email || '',
      restaurantPhone: item.restaurant?.phone || '',
      restaurantAddress: [item.restaurant?.address, item.restaurant?.city, item.restaurant?.state]
        .filter(Boolean)
        .join(', '),
      restaurantImage: item.restaurant?.image || '',
      foodTitle: item.food?.title || 'Free meal',
      foodImage: item.food?.image || '',
      orderId: item.order?.orderId || 'N/A',
      orderStatus: item.order?.status || 'unknown',
      mealCount: Number(item.mealCount || 0),
      pricePerMeal: formatMoney(item.food?.price ?? item.pricePerMeal),
      fundedTotal: formatMoney(
        Number(item.food?.price ?? item.pricePerMeal ?? 0) * Number(item.mealCount || 0)
      ),
      restaurantAmount: formatMoney(item.order?.vendorAmount),
      claimedAt: formatDateTime(item.claimedAt),
      receivedAt: formatDateTime(item.order?.createdAt),
    }));
  }, [claimsResponse]);

  const summary = apiResponse?.data?.summary || { total: 0, available: 0, claimed: 0 };
  const pagination = apiResponse?.data?.pagination;
  const claimsPagination = claimsResponse?.data?.pagination;
  const totalFreeMealOrders = claimsResponse?.data?.summary?.totalClaims || 0;

  if (isLoading && !apiResponse) {
    return (
      <AdminLayout>
        <div className="flex items-center justify-center min-h-[400px]">
          <Loader2 className="h-10 w-10 text-[#E4983A] animate-spin" />
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Donations Management</h1>
          <p className="text-gray-500">Monitor donated tokens and free meals received by customers</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <Card className="p-6">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-blue-50 rounded-xl">
                <Gift className="h-6 w-6 text-blue-600" />
              </div>
              <div>
                <p className="text-sm text-gray-500">Total Tokens</p>
                <p className="text-2xl font-bold text-gray-900">{summary.total}</p>
              </div>
            </div>
          </Card>
          <Card className="p-6">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-orange-50 rounded-xl">
                <Heart className="h-6 w-6 text-[#E4983A]" />
              </div>
              <div>
                <p className="text-sm text-gray-500">Available</p>
                <p className="text-2xl font-bold text-gray-900">{summary.available}</p>
              </div>
            </div>
          </Card>
          <Card className="p-6">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-green-50 rounded-xl">
                <UserCheck className="h-6 w-6 text-green-600" />
              </div>
              <div>
                <p className="text-sm text-gray-500">Claimed Tokens</p>
                <p className="text-2xl font-bold text-gray-900">{summary.claimed}</p>
              </div>
            </div>
          </Card>
          <Card className="p-6">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-emerald-50 rounded-xl">
                <Utensils className="h-6 w-6 text-emerald-600" />
              </div>
              <div>
                <p className="text-sm text-gray-500">Free Meals Ordered</p>
                <p className="text-2xl font-bold text-gray-900">{totalFreeMealOrders}</p>
              </div>
            </div>
          </Card>
        </div>

        <div className="flex bg-white p-4 rounded-3xl border border-gray-100 shadow-sm justify-end">
          <FilterSelect
            label="Status"
            value={statusFilter}
            onChange={(val) => {
              setStatusFilter(val);
              setCurrentPage(1);
            }}
            options={[
              { label: 'All Status', value: 'all' },
              { label: 'Available', value: 'available' },
              { label: 'Claimed', value: 'claimed' },
            ]}
          />
        </div>

        <Card>
          <div className="p-6 border-b border-gray-100">
            <h3 className="font-bold text-gray-900">Donation Tokens</h3>
          </div>
          <Table
            data={tokens}
            isLoading={isLoading}
            currentPage={pagination?.page || currentPage}
            totalPages={pagination?.totalPages || 1}
            totalResults={pagination?.total || tokens.length}
            onPageChange={setCurrentPage}
            columns={[
              {
                header: 'Token ID',
                accessorKey: 'tokenId',
                className: 'font-mono text-xs text-gray-600',
              },
              {
                header: 'Donor',
                cell: (item: any) => (
                  <div>
                    <p className="font-medium text-gray-900">{item.donorName}</p>
                    <p className="text-xs text-gray-500">{item.donorEmail}</p>
                  </div>
                ),
              },
              {
                header: 'Meals',
                accessorKey: 'mealCount',
                className: 'font-bold text-center',
              },
              {
                header: 'Total Paid',
                accessorKey: 'totalPaid',
                className: 'font-semibold text-[#E4983A]',
              },
              {
                header: 'Status',
                cell: (item: any) => {
                  const status = item.status.toLowerCase();
                  return (
                    <Badge variant={status === 'available' ? 'success' : 'default'}>
                      {status === 'available' ? 'Available' : 'Claimed'}
                    </Badge>
                  );
                },
              },
              {
                header: 'Claimed By',
                cell: (item: any) => item.claimedByName ? (
                  <div>
                    <p className="text-sm font-medium text-gray-900">{item.claimedByName}</p>
                    <p className="text-xs text-gray-500">{item.claimedAt}</p>
                  </div>
                ) : (
                  <span className="text-gray-400 italic">Unclaimed</span>
                ),
              },
              {
                header: 'Created At',
                accessorKey: 'createdAt',
                className: 'text-xs text-gray-500',
              },
            ]}
          />
        </Card>

        <Card>
          <div className="p-6 border-b border-gray-100 flex items-center justify-between">
            <div>
              <h3 className="font-bold text-gray-900">Claimed Free Meals</h3>
              <p className="text-sm text-gray-500 mt-1">Customers who used a donated token to order from a restaurant</p>
            </div>
            <Badge variant="success">{totalFreeMealOrders} orders</Badge>
          </div>
          <Table
            data={claims}
            isLoading={isClaimsLoading}
            currentPage={claimsPagination?.page || claimsPage}
            totalPages={claimsPagination?.totalPages || 1}
            totalResults={claimsPagination?.total || claims.length}
            onPageChange={setClaimsPage}
            columns={[
              {
                header: 'Customer',
                cell: (item: any) => (
                  <div>
                    <p className="font-semibold text-gray-900">{item.customerName}</p>
                    <p className="text-xs text-gray-500">{item.customerEmail || 'No email'}</p>
                    <p className="text-xs text-gray-400 mt-1">Token: {item.tokenId}</p>
                  </div>
                ),
              },
              {
                header: 'Restaurant',
                cell: (item: any) => (
                  <div className="flex items-start gap-3 min-w-[260px]">
                    {item.restaurantImage ? (
                      <img src={item.restaurantImage} alt="" className="h-10 w-10 rounded-lg object-cover" />
                    ) : (
                      <div className="h-10 w-10 rounded-lg bg-orange-50 flex items-center justify-center">
                        <Store className="h-5 w-5 text-[#E4983A]" />
                      </div>
                    )}
                    <div>
                      <p className="font-semibold text-gray-900">{item.restaurantName}</p>
                      <p className="text-xs text-gray-500">{item.restaurantEmail || item.restaurantPhone || 'No contact'}</p>
                      <p className="text-xs text-gray-400 max-w-[230px] whitespace-normal">{item.restaurantAddress || 'Address unavailable'}</p>
                    </div>
                  </div>
                ),
              },
              {
                header: 'Meal / Order',
                cell: (item: any) => (
                  <div className="flex items-center gap-3 min-w-[190px]">
                    {item.foodImage ? (
                      <img src={item.foodImage} alt="" className="h-10 w-10 rounded-lg object-cover" />
                    ) : (
                      <div className="h-10 w-10 rounded-lg bg-emerald-50 flex items-center justify-center">
                        <Utensils className="h-5 w-5 text-emerald-600" />
                      </div>
                    )}
                    <div>
                      <p className="font-medium text-gray-900">{item.foodTitle}</p>
                      <p className="text-xs text-gray-500">{item.orderId}</p>
                      <Badge variant="default">{item.orderStatus}</Badge>
                    </div>
                  </div>
                ),
              },
              {
                header: 'Meals',
                accessorKey: 'mealCount',
                className: 'font-bold text-center',
              },
              {
                header: 'Price',
                cell: (item: any) => (
                  <div>
                    <p className="font-semibold text-gray-900">{item.fundedTotal}</p>
                    <p className="text-xs text-gray-500">{item.pricePerMeal} per meal</p>
                    <p className="text-xs text-emerald-600">Restaurant: {item.restaurantAmount}</p>
                  </div>
                ),
              },
              {
                header: 'Time',
                cell: (item: any) => (
                  <div className="min-w-[170px]">
                    <p className="text-xs font-medium text-gray-700">Ordered: {item.receivedAt}</p>
                    <p className="text-xs text-gray-500 mt-1">Claimed: {item.claimedAt}</p>
                  </div>
                ),
              },
            ]}
          />
        </Card>
      </div>
    </AdminLayout>
  );
}