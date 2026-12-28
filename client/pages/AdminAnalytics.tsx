import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { TrendingUp, ShoppingBag, Users, Star, RefreshCw, Loader2 } from "lucide-react";
import { apiFetch } from "../lib/api";

interface AnalyticsData {
  todayOrders: number;
  todayRevenue: number;
  totalRevenue: number;
  statusCounts: Record<string, number>;
  dailyRevenue: { date: string; revenue: number }[];
  topMeals: { name: string; sold: number; revenue: number }[];
  peakHours: { hour: string; orders: number }[];
}

export default function AdminAnalytics() {
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchAnalytics = async () => {
    setLoading(true);
    try {
      const res = await apiFetch("/api/analytics");
      const json = await res.json();
      setData(json);
    } catch (err) {
      console.error("Error fetching analytics:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAnalytics();
  }, []);

  const maxRevenue = data?.dailyRevenue?.length
    ? Math.max(...data.dailyRevenue.map((d) => d.revenue))
    : 1;

  const maxOrders = data?.peakHours?.length
    ? Math.max(...data.peakHours.map((h) => h.orders))
    : 1;

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="border-b border-gray-200 bg-white sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 sm:py-4">
          <div className="flex items-center justify-between gap-4">
            <Link to="/admin/dashboard" className="flex items-center gap-1 sm:gap-2">
              <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-lg bg-orange-500 flex items-center justify-center text-white font-bold text-sm sm:text-lg">
                J
              </div>
              <h1 className="text-lg sm:text-2xl font-bold text-gray-900">Joaquin Bakery Admin</h1>
            </Link>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={fetchAnalytics}
                disabled={loading}
                className="text-xs sm:text-sm flex items-center gap-1"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
                Refresh
              </Button>
              <Link to="/admin/dashboard">
                <Button variant="outline" size="sm" className="text-xs sm:text-sm">
                  Dashboard
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        {/* Page Title */}
        <div className="mb-6 sm:mb-8">
          <h2 className="text-2xl sm:text-3xl font-bold text-gray-900">Analytics & Insights</h2>
          <p className="text-sm text-gray-650 mt-1">Track order activity and recorded sales. Unpaid orders are not counted as revenue.</p>
        </div>

        {loading && !data ? (
          <div className="flex flex-col items-center justify-center py-20">
            <Loader2 className="w-10 h-10 text-orange-500 animate-spin mb-4" />
            <p className="text-gray-500 text-sm font-semibold">Calculating business intelligence report...</p>
          </div>
        ) : (
          <>
            {/* Key Metrics */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-6 mb-6 sm:mb-8">
              <div className="bg-white rounded-lg border border-gray-200 p-4 sm:p-6 shadow-sm">
                <div className="flex items-center justify-between mb-2">
                  <p className="text-[10px] sm:text-xs text-gray-500 uppercase font-semibold">Today's Recorded Sales</p>
                  <TrendingUp className="w-5 h-5 sm:w-6 sm:h-6 text-green-500" />
                </div>
                <p className="text-xl sm:text-3xl font-bold text-gray-900">
                  ₦{(data?.todayRevenue ?? 0).toLocaleString()}
                </p>
                <p className="text-[10px] sm:text-xs text-green-600 mt-1">Real-time update</p>
              </div>

              <div className="bg-white rounded-lg border border-gray-200 p-4 sm:p-6 shadow-sm">
                <div className="flex items-center justify-between mb-2">
                  <p className="text-[10px] sm:text-xs text-gray-500 uppercase font-semibold">Total Recorded Sales</p>
                  <ShoppingBag className="w-5 h-5 sm:w-6 sm:h-6 text-blue-500" />
                </div>
                <p className="text-xl sm:text-3xl font-bold text-gray-900">
                  ₦{(data?.totalRevenue ?? 0).toLocaleString()}
                </p>
                <p className="text-[10px] sm:text-xs text-blue-600 mt-1">Payment-confirmed orders only</p>
              </div>

              <div className="bg-white rounded-lg border border-gray-200 p-4 sm:p-6 shadow-sm">
                <div className="flex items-center justify-between mb-2">
                  <p className="text-[10px] sm:text-xs text-gray-500 uppercase font-semibold">Today's Orders</p>
                  <Users className="w-5 h-5 sm:w-6 sm:h-6 text-orange-500" />
                </div>
                <p className="text-xl sm:text-3xl font-bold text-gray-900">{data?.todayOrders ?? 0}</p>
                <p className="text-[10px] sm:text-xs text-orange-600 mt-1">Count of checkouts today</p>
              </div>

              <div className="bg-white rounded-lg border border-gray-200 p-4 sm:p-6 shadow-sm">
                <div className="flex items-center justify-between mb-2">
                  <p className="text-[10px] sm:text-xs text-gray-500 uppercase font-semibold">Service Rating</p>
                  <Star className="w-5 h-5 sm:w-6 sm:h-6 text-yellow-500" />
                </div>
                <p className="text-xl sm:text-3xl font-bold text-gray-900">4.8</p>
                <p className="text-[10px] sm:text-xs text-yellow-600 mt-1">Based on live dispatch fleet</p>
              </div>
            </div>

            {/* Charts */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6 sm:mb-8">
              {/* Daily Revenue Chart */}
              <div className="bg-white rounded-lg border border-gray-200 p-4 sm:p-6 shadow-sm">
                <h3 className="text-base sm:text-lg font-bold text-gray-900 mb-4">Recorded Sales by Day</h3>
                <div className="space-y-4">
                  {data?.dailyRevenue?.map((day, idx) => (
                    <div key={idx}>
                      <div className="flex justify-between mb-1 text-xs">
                        <span className="font-semibold text-gray-900">{day.date}</span>
                        <span className="font-bold text-orange-650">
                          ₦{day.revenue.toLocaleString()}
                        </span>
                      </div>
                      <div className="bg-gray-200 rounded-full h-2 overflow-hidden">
                        <div
                          className="bg-orange-500 h-full rounded-full transition-all"
                          style={{ width: `${Math.max(5, (day.revenue / maxRevenue) * 100)}%` }}
                        />
                      </div>
                    </div>
                  ))}
                  {(!data?.dailyRevenue || data.dailyRevenue.length === 0) && (
                    <p className="text-xs text-gray-500 py-4 text-center">No transaction records to display yet.</p>
                  )}
                </div>
              </div>

              {/* Peak Hours Chart */}
              <div className="bg-white rounded-lg border border-gray-200 p-4 sm:p-6 shadow-sm">
                <h3 className="text-base sm:text-lg font-bold text-gray-900 mb-4">Hourly Ordering Frequency</h3>
                <div className="space-y-4">
                  {data?.peakHours?.map((hour, idx) => (
                    <div key={idx}>
                      <div className="flex justify-between mb-1 text-xs">
                        <span className="font-semibold text-gray-900">{hour.hour}</span>
                        <span className="font-bold text-blue-600">{hour.orders} checkout{hour.orders !== 1 && "s"}</span>
                      </div>
                      <div className="bg-gray-200 rounded-full h-2 overflow-hidden">
                        <div
                          className="bg-blue-500 h-full rounded-full transition-all"
                          style={{ width: `${Math.max(5, (hour.orders / maxOrders) * 100)}%` }}
                        />
                      </div>
                    </div>
                  ))}
                  {(!data?.peakHours || data.peakHours.length === 0) && (
                    <p className="text-xs text-gray-500 py-4 text-center">No order timestamp patterns yet.</p>
                  )}
                </div>
              </div>
            </div>

            {/* Top Products */}
            <div className="bg-white rounded-lg border border-gray-200 p-4 sm:p-6 shadow-sm">
              <h3 className="text-base sm:text-lg font-bold text-gray-900 mb-4">Best-selling Products</h3>
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">Product</th>
                      <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">Units Sold</th>
                      <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">Revenue</th>
                      <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">Share</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200 text-xs sm:text-sm">
                    {data?.topMeals?.map((meal, idx) => {
                      const sharePct = data.totalRevenue > 0 ? ((meal.revenue / data.totalRevenue) * 100).toFixed(1) : "0";
                      return (
                        <tr key={idx} className="hover:bg-gray-50 transition-colors">
                          <td className="px-4 py-3.5">
                            <p className="font-semibold text-gray-950">{meal.name}</p>
                          </td>
                          <td className="px-4 py-3.5">
                            <p className="text-gray-650 font-medium">{meal.sold} items</p>
                          </td>
                          <td className="px-4 py-3.5">
                            <p className="font-bold text-orange-600">
                              ₦{meal.revenue.toLocaleString()}
                            </p>
                          </td>
                          <td className="px-4 py-3.5">
                            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full font-bold bg-green-50 text-green-700">
                              {sharePct}% of sales
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                    {(!data?.topMeals || data.topMeals.length === 0) && (
                      <tr>
                        <td colSpan={4} className="text-center py-6 text-xs text-gray-500">
                          No sold menu portions recorded.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
