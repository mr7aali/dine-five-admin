import { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { AdminLayout } from '../components/layout/AdminLayout';
import { LineChart } from '../components/charts/LineChart';
import { BarChart } from '../components/charts/BarChart';
import { DonutChart } from '../components/charts/DonutChart';
import { KPICard } from '../components/dashboard/KPICard';
import { Table } from '../components/ui/Table';
import { Leaf, DollarSign, Utensils } from 'lucide-react';
import { GlobalFilter, FilterRange } from '../components/ui/GlobalFilter';

import { format } from 'date-fns';
import { useGetCustomerFeedbackQuery, useGetTopPerformingRestaurantsQuery, useGetAnalyticsOverviewQuery, useGetDetailedStatsQuery } from '../redux/features/analytics';
import { useGetOrderStatsQuery } from '../redux/features/dashboardApi';

export function Analytics() {
  const [timeFilter, setTimeFilter] = useState<any>('7d');
  const [customDates, setCustomDates] = useState<{ start: Date; end: Date } | undefined>();
  const [selectedProviderId] = useState(''); // Default ID as requested
  const navigate = useNavigate();

  // Fetch feedback data
  const { data: feedbackApiResponse } = useGetCustomerFeedbackQuery(selectedProviderId);

  // Fetch top restaurants data
  const { data: topRestaurantsResponse, isLoading: topRestaurantsLoading } = useGetTopPerformingRestaurantsQuery({ page: 1, limit: 5 });

  // Fetch analytics overview data
  // Fetch analytics overview data
  const { data: analyticsOverview, isLoading: analyticsLoading } = useGetAnalyticsOverviewQuery(selectedProviderId);

  // Determine API filter based on timeFilter
  const apiFilter = useMemo(() => {
    const map: Record<string, string> = {
      'today': 'today',
      '7d': 'week',
      '30d': 'month',
      '12m': 'year',
      'year': 'year',
      'custom': 'custom'
    };
    return map[timeFilter] || 'week';
  }, [timeFilter]);

  // Fetch Detailed Stats
  const { data: detailedStatsResponse } = useGetDetailedStatsQuery({
    timeRange: apiFilter,
    startDate: customDates ? format(customDates.start, 'dd-MM-yyyy') : undefined,
    endDate: customDates ? format(customDates.end, 'dd-MM-yyyy') : undefined
  });

  // Transform Detailed Stats Data
  const transformedDetailedData = useMemo(() => {
    const apiData = detailedStatsResponse?.data;
    if (!apiData) return {
      incomeOverview: [],
      orderVolume: [],
      activeCustomers: [],
      stateAnalysis: []
    };

    return {
      incomeOverview: apiData.incomeOverview.map((item: any) => ({
        name: item.label,
        income: item.income
      })),
      orderVolume: apiData.orderVolume.map((item: any) => ({
        name: item.label,
        value: item.count
      })),
      activeCustomers: apiData.activeCustomers.map((item: any) => ({
        name: item.label,
        active: item.count
      })),
      stateAnalysis: apiData.stateAnalysis.map((item: any) => ({
        name: item.state,
        value: item.count
      }))
    };
  }, [detailedStatsResponse]);

  // Fetch Order Stats
  const { data: ordersResponse, isLoading: isOrdersLoading } = useGetOrderStatsQuery(apiFilter === 'custom' ? 'year' : apiFilter);

  // Transform Order Data
  const orderStatsData = useMemo(() => {
    if (!ordersResponse?.data?.values) return [];

    const { labels, values } = ordersResponse.data;
    return labels.map((label: string, index: number) => ({
      name: label,
      income: values[index] || 0,
      orders: values[index] || 0
    }));
  }, [ordersResponse]);

  // Transform Feedback Data for DonutChart
  const feedbackData = useMemo(() => {
    const apiData = feedbackApiResponse?.CustomerFeedback;
    if (!apiData) return [
      { name: '5 Stars', value: 0 },
      { name: '4 Stars', value: 0 },
      { name: '3 Stars', value: 0 },
      { name: '1-2 Stars', value: 0 }
    ];

    return [
      { name: '5 Stars', value: apiData["5Stars"] || 0 },
      { name: '4 Stars', value: apiData["4Stars"] || 0 },
      { name: '3 Stars', value: apiData["3Stars"] || 0 },
      { name: '1-2 Stars', value: (apiData["1Stars"] || 0) + (apiData["2Stars"] || 0) }
    ];
  }, [feedbackApiResponse]);

  // Transform Top Restaurants Data for Table
  const topRestaurants = useMemo(() => {
    const apiData = topRestaurantsResponse?.data?.topRestaurants;
    if (!apiData || !Array.isArray(apiData)) return [];

    return apiData.map((r: any, index: number) => ({
      rank: index + 1,
      id: r.restaurantId,
      name: r.restaurantName,
      orders: r.totalOrders,
      revenue: `$${(r.totalRevenue || 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
    }));
  }, [topRestaurantsResponse]);

  return <AdminLayout>
    <div className="space-y-8">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            Analytics & Reports
          </h1>
          <p className="text-gray-500">
            Platform performance and sustainability metrics
          </p>
        </div>
        <GlobalFilter onFilterChange={(range: FilterRange, customDates?: { start: Date; end: Date }) => {
          setTimeFilter(range);
          if (customDates) setCustomDates(customDates);
        }} />
      </div>

      {/* Impact KPIs */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <KPICard
          title="Orders Overview"
          value={analyticsLoading ? "..." : (analyticsOverview?.OrdersOverview?.totalOrders || 0).toLocaleString()}
          change="15%"
          trend="up"
          icon={Utensils}
          color="orange"
        />
        <KPICard
          title="Platform Profit"
          value={analyticsLoading ? "..." : `$${(analyticsOverview?.platformProfit || 0).toLocaleString()}`}
          change="8%"
          trend="up"
          icon={DollarSign}
          color="blue"
        />
      </div>

      {/* Charts Grid Row 1 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="h-[400px]">
          <LineChart
            title="Orders Overview"
            data={transformedDetailedData.incomeOverview.length > 0 ? transformedDetailedData.incomeOverview : orderStatsData}
            height={350}
            lines={[{ key: 'income', color: '#E4983A', name: 'Income' }]}
          />
        </div>
        <div className="h-[400px]">
          <BarChart title="State-based Analysis" data={transformedDetailedData.stateAnalysis} height={350} />
        </div>
      </div>

      {/* Charts Grid Row 2 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="h-[400px]">
          <LineChart
            title="Customer Analysis"
            data={transformedDetailedData.activeCustomers}
            height={350}
            lines={[{ key: 'active', color: '#E4983A', name: 'Active Customers' }]}
            variant="area"
          />
        </div>
        <div className="h-[400px]">
          <BarChart title="Orders Overview (Vol)" data={transformedDetailedData.orderVolume} height={350} />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-[400px]">
        <div className="h-full">
          <DonutChart title="Customer Feedback" data={feedbackData} height={350} showFilter={false} />
        </div>
        <div className="lg:col-span-2 h-full bg-white rounded-xl shadow-sm border border-gray-100 p-6 overflow-y-auto">
          <h3 className="text-lg font-bold text-gray-900 mb-6">
            Top Performing Restaurants
          </h3>
          {topRestaurantsLoading ? (
            <div className="flex items-center justify-center h-48 animate-pulse text-gray-400 font-medium">
              Loading top restaurants...
            </div>
          ) : (
            <Table data={topRestaurants} columns={[{
              header: 'Rank',
              accessorKey: 'rank',
              className: 'w-16'
            }, {
              header: 'Restaurant Name',
              cell: (item) => (
                <span
                  className="font-medium text-gray-900 cursor-pointer hover:text-[#E4983A] transition-colors"
                  onClick={() => navigate(`/restaurant/${item.id}`)}
                >
                  {item.name}
                </span>
              )
            }, {
              header: 'Total Orders',
              accessorKey: 'orders'
            }, {
              header: 'Total Revenue',
              accessorKey: 'revenue',
              className: 'text-[#E4983A] font-bold'
            }]} />
          )}
        </div>
      </div>

      {/* Bottom Padding */}
      <div className="h-8"></div>
    </div>
  </AdminLayout>;
}
