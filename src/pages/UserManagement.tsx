import { useState, useMemo, useEffect } from 'react';
import { PageLoader } from '../components/ui/PageLoader';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { AdminLayout } from '../components/layout/AdminLayout';
import { Table } from '../components/ui/Table';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Avatar } from '../components/ui/Avatar';
import { Search, Star, MapPin, ShieldAlert, SearchX } from 'lucide-react';
import { FilterSelect } from '../components/ui/FilterSelect';
import { useGetAllRestaurantsQuery, useApproveRestaurantMutation, useRejectRestaurantMutation, useBlockRestaurantMutation, useUnblockRestaurantMutation, useGetCustomersQuery, useBlockCustomerMutation, useUnblockCustomerMutation } from '../redux/features/dashboardApi';

export function UserManagement() {
  const [searchParams] = useSearchParams();
  const [activeTab, setActiveTab] = useState<'restaurants' | 'customers'>(
    (searchParams.get('tab') as 'restaurants' | 'customers') || 'restaurants'
  );
  const [searchTerm, setSearchTerm] = useState(searchParams.get('search') || '');
  const [stateFilter, setStateFilter] = useState('all_states');
  const [statusFilter, setStatusFilter] = useState('all_status');
  const [ratingFilter, setRatingFilter] = useState('all_ratings');
  const [currentPage, setCurrentPage] = useState(1);
  const [restaurantPage, setRestaurantPage] = useState(1);
  const itemsPerPage = 10;
  const navigate = useNavigate();

  // Reset filters and pagination when changing tabs
  useEffect(() => {
    setStatusFilter('all_status');
    setStateFilter('all_states');
    setRatingFilter('all_ratings');
    setCurrentPage(1);
    setRestaurantPage(1);
  }, [activeTab]);

  // Reset pagination when searching or filtering
  useEffect(() => {
    setCurrentPage(1);
    setRestaurantPage(1);
  }, [searchTerm, stateFilter, statusFilter, ratingFilter]);

  // API Hooks for Restaurants
  const { data: restaurantsData, isLoading: isRestaurantsLoading } = useGetAllRestaurantsQuery({
    state: stateFilter,
    status: statusFilter,
    rating: ratingFilter,
    page: restaurantPage,
    limit: itemsPerPage
  }, { skip: activeTab !== 'restaurants' });

  // API Hooks for Customers
  const { data: customersDataAPI, isLoading: isCustomersLoading } = useGetCustomersQuery({
    page: 1, // Fetch everything for local pagination/search
    limit: 20
  }, { skip: activeTab !== 'customers' });

  const [approveRestaurant] = useApproveRestaurantMutation();
  const [rejectRestaurant] = useRejectRestaurantMutation();
  const [blockRestaurant] = useBlockRestaurantMutation();
  const [unblockRestaurant] = useUnblockRestaurantMutation();

  const [blockCustomer] = useBlockCustomerMutation();
  const [unblockCustomer] = useUnblockCustomerMutation();

  const handleApprove = async (id: string) => {
    try {
      await approveRestaurant(id).unwrap();
    } catch (err) {
      console.error('Failed to approve:', err);
    }
  };

  const handleReject = async (id: string) => {
    try {
      await rejectRestaurant(id).unwrap();
    } catch (err) {
      console.error('Failed to reject:', err);
    }
  };

  const handleBlock = async (id: string) => {
    try {
      await blockRestaurant(id).unwrap();
    } catch (err) {
      console.error('Failed to block:', err);
    }
  };

  const handleUnblock = async (id: string) => {
    try {
      await unblockRestaurant(id).unwrap();
    } catch (err) {
      console.error('Failed to unblock:', err);
    }
  };

  const handleCustomerBlockToggle = async (id: string, isBlocked: boolean) => {
    try {
      if (isBlocked) {
        await unblockCustomer(id).unwrap();
      } else {
        await blockCustomer(id).unwrap();
      }
    } catch (err) {
      console.error('Failed to toggle customer status:', err);
    }
  };

  const restaurantData = useMemo(() => {
    if (!restaurantsData?.restaurants) return [];
    return restaurantsData.restaurants.map((r: any) => ({
      id: r.restaurantId || r._id || r.id,
      _id: r._id,
      name: r.restaurantName || r.name,
      owner: r.owner,
      state: r.state || 'N/A',
      status: r.status, // approved, pending_approval, blocked
      listings: r.totalListings,
      revenue: `$${(r.revenue || 0).toLocaleString()} `,
      rating: (r.ratings || 0).toFixed(1)
    }));
  }, [restaurantsData]);

  const customerData = useMemo(() => {
    if (!customersDataAPI?.data) return [];
    return customersDataAPI.data.map((c: any) => ({
      id: c.id || c.userId || c._id,
      _id: c._id,
      userId: c.userId,
      name: c.fullName || 'N/A',
      email: c.email || 'N/A',
      orders: c.totalUpload?.totalService || 0,
      reviews: c.reviews?.totalReviews || 0,
      status: (c.status === 'blocked' || c.status === 'suspended') ? 'Blocked' : (c.status === 'pending_approval' ? 'Pending Approval' : 'Active'),
      isBlocked: c.status === 'blocked' || c.status === 'suspended',
      avatar: c.profilePicture
    }));
  }, [customersDataAPI]);

  const US_STATES = [
    'Alabama', 'Alaska', 'Arizona', 'Arkansas', 'California',
    'Colorado', 'Connecticut', 'Delaware', 'Florida', 'Georgia',
    'Hawaii', 'Idaho', 'Illinois', 'Indiana', 'Iowa',
    'Kansas', 'Kentucky', 'Louisiana', 'Maine', 'Maryland',
    'Massachusetts', 'Michigan', 'Minnesota', 'Mississippi', 'Missouri',
    'Montana', 'Nebraska', 'Nevada', 'New Hampshire', 'New Jersey',
    'New Mexico', 'New York', 'North Carolina', 'North Dakota', 'Ohio',
    'Oklahoma', 'Oregon', 'Pennsylvania', 'Rhode Island', 'South Carolina',
    'South Dakota', 'Tennessee', 'Texas', 'Utah', 'Vermont',
    'Virginia', 'Washington', 'West Virginia', 'Wisconsin', 'Wyoming'
  ];

  const stateOptions = useMemo(() => {
    return [
      { label: 'All States', value: 'all_states' },
      ...US_STATES.map((s) => ({ label: s, value: s }))
    ];
  }, []);

  const filteredRestaurants = useMemo(() => {
    return restaurantData.filter((r: any) => {
      const matchesSearch = (r.name || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
        (r.owner || '').toLowerCase().includes(searchTerm.toLowerCase());
      return matchesSearch;
    });
  }, [restaurantData, searchTerm]);

  const filteredCustomers = useMemo(() => {
    return customerData.filter((c: any) => {
      const matchesSearch = c.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        c.email.toLowerCase().includes(searchTerm.toLowerCase());

      const matchesStatus = statusFilter === 'all_status' ||
        (statusFilter === 'approved' && c.status === 'Active') ||
        (statusFilter === 'blocked' && c.status === 'Blocked') ||
        (statusFilter === 'pending_approval' && c.status === 'Pending Approval');

      return matchesSearch && matchesStatus;
    });
  }, [customerData, searchTerm, statusFilter]);

  const paginatedRestaurants = useMemo(() => {
    return filteredRestaurants;
  }, [filteredRestaurants]);

  const paginatedCustomers = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    return filteredCustomers.slice(start, start + itemsPerPage);
  }, [filteredCustomers, currentPage]);

  const isLoading = activeTab === 'restaurants' ? isRestaurantsLoading : isCustomersLoading;
  if (isLoading) {
    return (
      <AdminLayout>
        <PageLoader />
      </AdminLayout>
    );
  }

  return <AdminLayout>
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            User Management
          </h1>
          <p className="text-gray-500">Manage restaurants and customers</p>
        </div>
        <div className="flex gap-3">
          <Button variant={activeTab === 'restaurants' ? 'primary' : 'secondary'} onClick={() => setActiveTab('restaurants')}>
            Restaurants
          </Button>
          <Button variant={activeTab === 'customers' ? 'primary' : 'secondary'} onClick={() => setActiveTab('customers')}>
            Customers
          </Button>
        </div>
      </div>

      <div className="flex flex-col gap-6">
        <div className="flex flex-col xl:flex-row gap-4 items-start xl:items-center justify-between bg-white p-4 rounded-3xl border border-gray-100 shadow-sm">
          <div className="w-full xl:max-w-md relative group">
            <div className="absolute left-4 top-1/2 -translate-y-1/2 p-1.5 bg-gray-50 rounded-lg group-focus-within:bg-[#E4983A] transition-colors">
              <Search className="h-4 w-4 text-gray-400 group-focus-within:text-white transition-colors" />
            </div>
            <Input
              placeholder="Search restaurants, owners..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="!pl-16 bg-gray-50 border-transparent rounded-2xl px-4 py-3.5 font-medium focus:bg-white focus:ring-4 focus:ring-[#E4983A]/10 focus:border-[#E4983A] outline-none transition-all hover:bg-white hover:border-gray-200 shadow-none"
            />
          </div>

          <div className="flex flex-wrap gap-3 w-full xl:w-auto">
            {activeTab === 'restaurants' && (
              <>
                <FilterSelect
                  label="State"
                  icon={MapPin}
                  value={stateFilter}
                  onChange={setStateFilter}
                  options={stateOptions}
                />

                <FilterSelect
                  label="Rating"
                  icon={Star}
                  value={ratingFilter}
                  onChange={setRatingFilter}
                  options={[
                    { label: 'All Ratings', value: 'all_ratings' },
                    { label: '5 Stars', value: '5' },
                    { label: '4 Stars', value: '4' },
                    { label: '3 Stars', value: '3' },
                    { label: '2 Stars', value: '2' },
                    { label: '1 Star', value: '1' },
                  ]}
                />
              </>
            )}

            <FilterSelect
              label="Status"
              icon={ShieldAlert}
              value={statusFilter}
              onChange={setStatusFilter}
              options={activeTab === 'restaurants' ? [
                { label: 'All Status', value: 'all_status' },
                { label: 'Approved', value: 'approved' },
                { label: 'Pending Approval', value: 'pending_approval' },
                { label: 'Blocked', value: 'blocked' },
              ] : [
                { label: 'All Status', value: 'all_status' },
                { label: 'Active', value: 'approved' },
                { label: 'Pending Approval', value: 'pending_approval' },
                { label: 'Blocked', value: 'blocked' },
              ]}
            />
          </div>
        </div>

        {activeTab === 'restaurants' ? (
          isRestaurantsLoading ? (
            <div className="flex items-center justify-center h-64 bg-white rounded-3xl border border-gray-100 shadow-sm animate-pulse text-gray-400 font-medium">
              Loading restaurants...
            </div>
          ) : filteredRestaurants.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-64 bg-white rounded-3xl border border-gray-100 shadow-sm gap-3">
              <div className="p-4 bg-orange-50 rounded-2xl">
                <SearchX className="h-8 w-8 text-[#E4983A]" />
              </div>
              <p className="font-bold text-gray-800">No restaurants found</p>
              <p className="text-sm text-gray-400">
                {searchTerm ? `No results for "${searchTerm}"` : 'No restaurants available'}
              </p>
              {searchTerm && (
                <button onClick={() => setSearchTerm('')} className="text-sm font-semibold text-[#E4983A] hover:underline">
                  Clear search
                </button>
              )}
            </div>
          ) : (
            <Table
              data={paginatedRestaurants}
              currentPage={restaurantPage}
              totalPages={restaurantsData?.pagination?.totalPages || 1}
              totalResults={restaurantsData?.pagination?.totalRestaurants || 0}
              onPageChange={setRestaurantPage}
              columns={[
                { header: 'Restaurant Name', accessorKey: 'name', className: 'font-medium text-gray-900' },
                { header: 'Owner', accessorKey: 'owner' },
                { header: 'State', accessorKey: 'state' },
                {
                  header: 'Status',
                  cell: (item: any) => {
                    const status = item.status.toLowerCase();
                    return (
                      <Badge variant={status === 'approved' ? 'success' : status === 'pending_approval' ? 'warning' : 'error'}>
                        {status.replace('_', ' ')}
                      </Badge>
                    );
                  }
                },
                { header: 'Total Listings', accessorKey: 'listings' },
                { header: 'Revenue', accessorKey: 'revenue' },
                {
                  header: 'Rating',
                  cell: (item: any) => (
                    <div className="flex items-center gap-1">
                      <Star className="h-4 w-4 text-yellow-400 fill-yellow-400" />
                      <span className="font-bold text-gray-900">{item.rating}</span>
                    </div>
                  )
                },
                {
                  header: 'Actions',
                  cell: (item: any) => <div className="flex gap-2">
                    <Button size="sm" variant="secondary" onClick={() => navigate(`/restaurant/${item.id}`)}>
                      View
                    </Button>
                    {item.status.toLowerCase() === 'approved' ? (
                      <Button size="sm" variant="danger" onClick={() => handleBlock(item.id)}>
                        Block
                      </Button>
                    ) : item.status.toLowerCase() === 'blocked' ? (
                      <Button size="sm" variant="primary" onClick={() => handleUnblock(item.id)}>
                        Unblock
                      </Button>
                    ) : (
                      <>
                        <Button size="sm" variant="primary" onClick={() => handleApprove(item.id)}>
                          Approve
                        </Button>
                        <Button size="sm" variant="danger" onClick={() => handleReject(item.id)}>
                          Reject
                        </Button>
                      </>
                    )}
                  </div>
                }
              ]} />
          )
        ) : isCustomersLoading ? (
          <div className="flex items-center justify-center h-64 bg-white rounded-3xl border border-gray-100 shadow-sm animate-pulse text-gray-400 font-medium">
            Loading customers...
          </div>
        ) : filteredCustomers.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-64 bg-white rounded-3xl border border-gray-100 shadow-sm gap-3">
            <div className="p-4 bg-orange-50 rounded-2xl">
              <SearchX className="h-8 w-8 text-[#E4983A]" />
            </div>
            <p className="font-bold text-gray-800">No customers found</p>
            <p className="text-sm text-gray-400">
              {searchTerm ? `No results for "${searchTerm}"` : 'No customers available'}
            </p>
            {searchTerm && (
              <button onClick={() => setSearchTerm('')} className="text-sm font-semibold text-[#E4983A] hover:underline">
                Clear search
              </button>
            )}
          </div>
        ) : (
          <Table
            data={paginatedCustomers}
            currentPage={currentPage}
            totalPages={Math.ceil(filteredCustomers.length / itemsPerPage) || 1}
            totalResults={filteredCustomers.length}
            onPageChange={setCurrentPage}
            columns={[
              {
                header: 'Customer Name',
                cell: (item: any) => (
                  <div className="flex items-center gap-3">
                    <Avatar
                      src={item.avatar}
                      alt={item.name}
                      fallback={item.name.split(' ').map((n: string) => n[0]).join('')}
                      size="sm"
                    />
                    <span className="font-medium text-gray-900">{item.name}</span>
                  </div>
                )
              },
              { header: 'Email/Phone', accessorKey: 'email' },
              { header: 'Total Orders', accessorKey: 'orders' },
              { header: 'Reviews', accessorKey: 'reviews' },
              {
                header: 'Status',
                cell: (item: any) => {
                  const status = (item.status || 'Active').toLowerCase();
                  const variant = status === 'active' ? 'success' : status === 'blocked' ? 'error' : 'warning';
                  const label = status === 'pending_approval' ? 'Pending Approval' : item.status;
                  return <Badge variant={variant as any}>
                    {label}
                  </Badge>
                }
              },
              {
                header: 'Actions',
                cell: (item: any) => <div className="flex gap-2">
                  <Button size="sm" variant="secondary" onClick={() => navigate(`/users/customer/${item.userId}`)}>
                    Profile
                  </Button>
                  <Button
                    size="sm"
                    variant={item.status === 'Active' ? 'danger' : 'primary'}
                    onClick={() => handleCustomerBlockToggle(item.userId, item.isBlocked)}
                  >
                    {item.status === 'Active' ? 'Block' : 'Unblock'}
                  </Button>
                </div>
              }
            ]} />
        )}
      </div>
    </div>
  </AdminLayout>;
}
