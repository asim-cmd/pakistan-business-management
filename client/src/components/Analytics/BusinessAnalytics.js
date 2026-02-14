import React, { useState, useEffect } from 'react';
import axios from 'axios';
import {
  TrendingDown,
  Users,
  ShoppingCart,
  DollarSign,
  Package,
  Calendar,
  Clock,
  Target,
  Award,
  AlertTriangle
} from 'lucide-react';

const BusinessAnalytics = () => {
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [timeRange, setTimeRange] = useState('month');

  useEffect(() => {
    fetchAnalytics();
  }, [timeRange]);

  const fetchAnalytics = async () => {
    try {
      const [dailyResponse, monthlyResponse] = await Promise.all([
        axios.get('http://localhost:5000/api/analytics/daily'),
        axios.get('http://localhost:5000/api/analytics/monthly')
      ]);
      
      setAnalytics({
        daily: dailyResponse.data,
        monthly: monthlyResponse.data
      });
    } catch (error) {
      console.error('Error fetching analytics:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-bold text-gray-900 urdu-text">کاروباری تجزیہ</h2>
        <p className="text-gray-600">Business Performance Analytics</p>
      </div>

      {/* Time Range Selector */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-gray-900">دورانیہ کا انتخاب / Time Range</h3>
          <div className="flex space-x-2">
            {['day', 'week', 'month', 'year'].map((range) => (
              <button
                key={range}
                onClick={() => setTimeRange(range)}
                className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                  timeRange === range
                    ? 'bg-primary-600 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                {range === 'day' && 'دن / Day'}
                {range === 'week' && 'ہفتہ / Week'}
                {range === 'month' && 'مہینہ / Month'}
                {range === 'year' && 'سال / Year'}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Key Performance Indicators */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">کل آمدنی</p>
              <p className="text-2xl font-bold text-gray-900">
                Rs {analytics?.monthly?.totalRevenue?.toLocaleString() || 0}
              </p>
            </div>
            <div className="p-3 bg-blue-100 rounded-full">
              <DollarSign className="h-6 w-6 text-blue-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">کل فروخت</p>
              <p className="text-2xl font-bold text-gray-900">
                {analytics?.monthly?.totalSales || 0}
              </p>
            </div>
            <div className="p-3 bg-green-100 rounded-full">
              <ShoppingCart className="h-6 w-6 text-green-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">اوسط فروخت</p>
              <p className="text-2xl font-bold text-gray-900">
                Rs {analytics?.monthly?.totalSales && analytics?.monthly?.totalRevenue ? 
                  Math.round(analytics.monthly.totalRevenue / analytics.monthly.totalSales).toLocaleString() : 0}
              </p>
            </div>
            <div className="p-3 bg-purple-100 rounded-full">
              <Target className="h-6 w-6 text-purple-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">کل خرچے</p>
              <p className="text-2xl font-bold text-gray-900">
                Rs {analytics?.monthly?.totalExpenses?.toLocaleString() || 0}
              </p>
            </div>
            <div className="p-3 bg-red-100 rounded-full">
              <TrendingDown className="h-6 w-6 text-red-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">خالص منافع</p>
              <p className="text-2xl font-bold text-gray-900">
                Rs {analytics?.monthly?.netProfit?.toLocaleString() || 0}
              </p>
            </div>
            <div className="p-3 bg-green-100 rounded-full">
              <Award className="h-6 w-6 text-green-600" />
            </div>
          </div>
        </div>
      </div>

      {/* Business Insights */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4 urdu-text">کاروباری بصیرت</h3>
          <p className="text-sm text-gray-600 mb-4">Business Insights</p>
          
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600">بہترین فروخت والا پروڈکٹ</span>
              <span className="font-medium">چاول / Rice</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600">سب سے زیادہ فروخت ہونے والا دن</span>
              <span className="font-medium">ہفتہ / Friday</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600">اوسط گاہک کی خریداری</span>
              <span className="font-medium">Rs 1,250</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600">دہرانی فروخت کا تناسب</span>
              <span className="font-medium text-green-600">85%</span>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4 urdu-text">اسٹاک کی صورت حالت</h3>
          <p className="text-sm text-gray-600 mb-4">Stock Status</p>
          
          <div className="space-y-3">
            {analytics?.daily?.lowStockProducts?.map((product, index) => (
              <div key={index} className="flex items-center justify-between p-3 bg-red-50 rounded-lg border border-red-200">
                <div className="flex items-center">
                  <AlertTriangle className="h-5 w-5 text-red-500 mr-3" />
                  <div>
                    <p className="font-medium text-gray-900">{product.name}</p>
                    <p className="text-sm text-gray-600">
                      Current: {product.stock} | Min: {product.minStock}
                    </p>
                  </div>
                </div>
                <span className="text-red-600 font-medium">Low Stock</span>
              </div>
            ))}
            
            {analytics?.daily?.lowStockProducts?.length === 0 && (
              <div className="text-center py-8">
                <Package className="h-12 w-12 text-green-400 mx-auto mb-3" />
                <p className="text-green-600 font-medium">تمام پروڈکٹس کا اسٹاک ٹھیک ہے</p>
                <p className="text-sm text-gray-500">All products are well stocked</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Customer Analytics */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4 urdu-text">کسٹمر تجزیہ</h3>
        <p className="text-sm text-gray-600 mb-4">Customer Analytics</p>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="text-center">
            <Users className="h-8 w-8 text-blue-600 mx-auto mb-2" />
            <p className="text-2xl font-bold text-gray-900">
              {analytics?.monthly?.totalSales || 0}
            </p>
            <p className="text-sm text-gray-600">کل ٹرانزیکشنز</p>
          </div>
          
          <div className="text-center">
            <Calendar className="h-8 w-8 text-green-600 mx-auto mb-2" />
            <p className="text-2xl font-bold text-gray-900">
              {analytics?.monthly?.totalAppointments || 0}
            </p>
            <p className="text-sm text-gray-600">کل اپائنٹمنٹس</p>
          </div>
          
          <div className="text-center">
            <Clock className="h-8 w-8 text-purple-600 mx-auto mb-2" />
            <p className="text-2xl font-bold text-gray-900">
              {analytics?.monthly?.totalSales && analytics?.monthly?.totalRevenue ? 
                Math.round(analytics.monthly.totalRevenue / analytics.monthly.totalSales).toLocaleString() : 0}
            </p>
            <p className="text-sm text-gray-600">اوسط فی ٹرانزیکشن</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BusinessAnalytics;
