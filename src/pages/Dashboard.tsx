import { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { AdminLayout } from "../components/layout/AdminLayout";
import { KPICard } from "../components/dashboard/KPICard";
import { LineChart } from "../components/charts/LineChart";
import { BarChart } from "../components/charts/BarChart";
import { TrendingWidget } from "../components/dashboard/TrendingWidget";
import { TopRestaurants } from "../components/dashboard/TopRestaurants";
import { ActivityFeed } from "../components/dashboard/ActivityFeed";
import { CustomerReviews } from "../components/dashboard/CustomerReviews";
import { ShoppingBag, Users, DollarSign } from "lucide-react";
import { Table } from "../components/ui/Table";
import { Badge } from "../components/ui/Badge";
import { GlobalFilter, FilterRange } from "../components/ui/GlobalFilter";
import {
  useGetDashboardStatsQuery,
  useGetRevenueStatsQuery,
  useGetOrderStatsQuery,
  useGetRecentOrdersQuery,
} from "../redux/features/dashboardApi";

// Base data for different time periods


export function Dashboard() {
  const navigate = useNavigate();
  const [timeFilter, setTimeFilter] = useState<FilterRange>("month");

  // Dynamically compute data based on selected filter
  const { data: analyticsData, error } = useGetDashboardStatsQuery(timeFilter);

  if (error) console.error("Dashboard Analytics Error:", error);
  console.log("Dashboard Analytics Data:", analyticsData);

  const kpiData = useMemo(() => {
    const totalOrders = analyticsData?.data?.totalOrders ?? 0;
    const totalCustomers = analyticsData?.data?.totalCustomers ?? 0;
    const totalRevenue = analyticsData?.data?.totalRevenue ?? 0;
    return [
      {
        title: "Total Orders",
        value: totalOrders.toLocaleString(),
        change: "0%",
        trend: "up" as const,
        icon: ShoppingBag,
        color: "orange" as const,
      },
      {
        title: "Total Customers",
        value: totalCustomers.toLocaleString(),
        change: "0%",
        trend: "up" as const,
        icon: Users,
        color: "orange" as const,
      },
      {
        title: "Total Revenue",
        value: `$${totalRevenue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
        change: "0%",
        trend: "up" as const,
        icon: DollarSign,
        color: "orange" as const,
      },
    ];
  }, [analyticsData]);

  // Revenue Data
  const { data: revenueStats } = useGetRevenueStatsQuery(timeFilter);

  const revenueData = useMemo(() => {
    if (revenueStats?.data) {
      return revenueStats.data.labels.map((label: string, index: number) => ({
        name: label,
        income: revenueStats.data.values[index],
      }));
    }
    return [];
  }, [revenueStats]);

  // Order Data
  const { data: orderStats } = useGetOrderStatsQuery(timeFilter);

  const orderStatusData = useMemo(() => {
    if (orderStats?.data) {
      return orderStats.data.labels.map((label: string, index: number) => ({
        name: label,
        value: orderStats.data.values[index],
      }));
    }
    return [];
  }, [orderStats]);

  // Recent Orders Data
  const { data: recentOrdersData } = useGetRecentOrdersQuery({});

  const formattedRecentOrders = useMemo(() => {
    if (recentOrdersData?.data) {
      return recentOrdersData.data.map((order: any) => ({
        id: order.orderId,
        menu: order.menu?.title || "Unknown Item",
        category: "", // API doesn't provide category yet
        qty: order.quantity,
        amount: `$${order.totalPrice.toFixed(2)}`,
        customer: order.customerName,
        status: order.status.charAt(0).toUpperCase() + order.status.slice(1), // Capitalize
        img: order.menu?.image || "https://via.placeholder.com/100", // Fallback image
      }));
    }
    return [];
  }, [recentOrdersData]);

  return (
    <AdminLayout>
      <div className="flex flex-col gap-8">
        {/* Main Layout */}
        <div className="flex flex-col xl:flex-row gap-8">
          {/* Main Content Area */}
          <div className="flex-1 space-y-8 min-w-0">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
                <p className="text-gray-500 font-medium">
                  Hello Orlando, welcome back!
                </p>
              </div>
              <GlobalFilter
                onFilterChange={(range: FilterRange, custom) => {
                  console.log("Filter changed:", range, custom);
                  setTimeFilter(range);
                }}
              />
            </div>

            {/* KPI Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {kpiData.slice(0, 3).map((kpi, i) => (
                <div key={i} className="h-40">
                  <KPICard {...kpi} />
                </div>
              ))}
            </div>

            {/* Charts Row 1 - Total Revenue Full Width */}
            <div className="h-[400px]">
              <LineChart
                title="Total Revenue"
                data={revenueData}
                height={300}
                lines={[{ key: "income", color: "#E4983A", name: "Revenue" }]}
              />
            </div>

            {/* Charts Row 2 - Orders Overview */}
            <div className="h-[400px]">
              <BarChart
                title="Orders Overview"
                data={orderStatusData}
                height={300}
              />
            </div>

            {/* Recent Orders Table */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-bold text-gray-900">
                  Recent Orders
                </h3>
                <button
                  onClick={() => navigate("/orders")}
                  className="text-sm font-medium text-[#E4983A] hover:text-[#E4983A] transition-colors"
                >
                  See All Orders
                </button>
              </div>
              <Table
                data={formattedRecentOrders}
                onRowClick={(item) => navigate(`/orders/${item.id}`)}
                columns={[
                  {
                    header: "Order ID",
                    accessorKey: "id",
                    cell: (item: any) => (
                      <button
                        onClick={() => navigate(`/orders/${item.id}`)}
                        className="text-[#E4983A] hover:text-[#E4983A] font-medium hover:underline transition-colors"
                      >
                        {item.id}
                      </button>
                    ),
                  },
                  {
                    header: "Menu",
                    cell: (item: any) => (
                      <div className="flex items-center gap-3">
                        <img
                          src={item.img}
                          alt=""
                          className="w-10 h-10 rounded-lg object-cover"
                        />
                        <div>
                          <p className="font-medium text-gray-900">
                            {item.menu}
                          </p>
                          <p className="text-xs text-gray-500">
                            {item.category}
                          </p>
                        </div>
                      </div>
                    ),
                  },
                  {
                    header: "Qty",
                    accessorKey: "qty",
                  },
                  {
                    header: "Amount",
                    accessorKey: "amount",
                    cell: (item: any) => (
                      <span className="font-medium text-[#E4983A]">
                        {item.amount}
                      </span>
                    ),
                  },
                  {
                    header: "Customer",
                    accessorKey: "customer",
                  },
                  {
                    header: "Status",
                    cell: (item: any) => (
                      <Badge
                        variant={
                          item.status === "Completed"
                            ? "success"
                            : item.status === "Cancelled"
                              ? "error"
                              : "warning"
                        }
                      >
                        {item.status}
                      </Badge>
                    ),
                  },
                ]}
              />
            </div>

            {/* Customer Reviews moved here */}
            <CustomerReviews />
          </div>

          {/* Right Sidebar (Unified) */}
          <div className="w-full xl:w-80 space-y-8">
            <TrendingWidget />
            <TopRestaurants />
            <ActivityFeed />
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}
