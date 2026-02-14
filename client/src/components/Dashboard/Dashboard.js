import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../../contexts/AuthContext';
import { useLanguage } from '../../contexts/LanguageContext';
import {
  TrendingUp,
  TrendingDown,
  Package,
  ShoppingCart,
  AlertTriangle,
  DollarSign,
  Calendar,
  Users,
  ArrowUpRight,
  ArrowDownRight,
  Clock,
  CheckCircle
} from 'lucide-react';
import { USE_MOCK_DATA, mockDashboardData } from '../../utils/api';

const Dashboard = () => {
  const { user } = useAuth();
  const { showUrdu } = useLanguage();
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [recentProducts, setRecentProducts] = useState([]);
  const [recentServices, setRecentServices] = useState([]);
  const [recentSales, setRecentSales] = useState([]);
  const [recentAppointments, setRecentAppointments] = useState([]);
  const [lowStockProducts, setLowStockProducts] = useState([]);
  const [upcomingAppointments, setUpcomingAppointments] = useState([]);
  const [lastUpdated, setLastUpdated] = useState(new Date());
  const [autoRefresh, setAutoRefresh] = useState(true);
  const [refreshInterval, setRefreshInterval] = useState(30000); // 30 seconds

  useEffect(() => {
    fetchDashboardData();
    
    // Set up auto-refresh
    if (autoRefresh) {
      const interval = setInterval(() => {
        fetchDashboardData();
        setLastUpdated(new Date());
      }, refreshInterval);
      
      return () => clearInterval(interval);
    }
  }, [autoRefresh, refreshInterval]);

  const fetchDashboardData = async () => {
    try {
      if (USE_MOCK_DATA) {
        // Use mock data for deployed version
        setAnalytics(mockDashboardData);
        setRecentProducts([
          { id: 1, name: 'Product A', stock: 25, price: 500 },
          { id: 2, name: 'Product B', stock: 50, price: 300 }
        ]);
        setRecentServices([
          { id: 1, name: 'Consultation', status: 'completed' },
          { id: 2, name: 'Repair', status: 'pending' }
        ]);
        setRecentSales(mockDashboardData.recentActivity.filter(item => item.type === 'sale'));
        setRecentAppointments(mockDashboardData.recentActivity.filter(item => item.type === 'appointment'));
      } else {
        // Use real API for local development
        const [analyticsRes, productsRes, servicesRes, salesRes, appointmentsRes] = await Promise.all([
          axios.get('http://localhost:5000/api/analytics/daily'),
          axios.get('http://localhost:5000/api/products'),
          axios.get('http://localhost:5000/api/services'),
          axios.get('http://localhost:5000/api/sales'),
          axios.get('http://localhost:5000/api/appointments')
        ]);

        setAnalytics(analyticsRes.data);
        
        // Process recent products
        const products = productsRes.data || [];
        setRecentProducts(products.slice(-5).reverse());
      setLowStockProducts(products.filter(p => p.stock < 10).slice(0, 5));

      // Process recent services
      const services = servicesRes.data || [];
      setRecentServices(services.slice(-5).reverse());

      // Process recent sales
      const sales = salesRes.data || [];
      setRecentSales(sales.slice(-5).reverse());

      // Process recent appointments
      const appointments = appointmentsRes.data || [];
      setRecentAppointments(appointments.slice(-5).reverse());
      
      // Get upcoming appointments
      const today = new Date();
      const upcoming = appointments.filter(apt => new Date(apt.date) >= today).slice(0, 5);
      setUpcomingAppointments(upcoming);

    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  // Add custom styles for animations
  const dashboardStyles = `
    @keyframes fadeIn {
      from { opacity: 0; transform: translateY(10px); }
      to { opacity: 1; transform: translateY(0); }
    }
    
    @keyframes slideIn {
      from { transform: translateX(-20px); opacity: 0; }
      to { transform: translateX(0); opacity: 1; }
    }
    
    @keyframes pulse {
      0%, 100% { opacity: 1; }
      50% { opacity: 0.5; }
    }
    
    .animate-fade-in {
      animation: fadeIn 0.5s ease-in-out;
    }
    
    .animate-slide-in {
      animation: slideIn 0.3s ease-out;
    }
    
    .animate-pulse {
      animation: pulse 2s infinite;
    }
    
    .hover-scale-105:hover {
      transform: scale(1.05);
    }
    
    .hover-shadow-lg:hover {
      box-shadow: 0 10px 25px -5px rgba(0, 0, 0, 0.1);
    }
    
    .group-hover\:rotate-12:hover svg {
      transform: rotate(12deg);
    }
    
    .transition-all {
      transition: all 0.3s ease;
    }
  `;

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  // Service business specific stats
  const serviceStatCards = [
    {
      title: showUrdu ? 'آج کی اپائنٹمنٹس' : "Today's Appointments",
      value: upcomingAppointments.length.toLocaleString(),
      icon: Calendar,
      color: 'bg-purple-500',
      trend: upcomingAppointments.length > 0 ? 'up' : 'neutral',
      subtitle: showUrdu ? 'آج کی کل' : 'Total for today'
    },
    {
      title: showUrdu ? 'مکمل ہوئی سروسیں' : "Completed Services",
      value: recentAppointments.filter(apt => apt.status === 'completed').length.toLocaleString(),
      icon: CheckCircle,
      color: 'bg-green-500',
      trend: 'up',
      subtitle: showUrdu ? 'اس ہفتے' : 'This week'
    },
    {
      title: showUrdu ? 'کل کمائی' : "Total Revenue",
      value: `Rs ${analytics?.totalRevenue?.toLocaleString() || '0'}`,
      icon: DollarSign,
      color: 'bg-blue-500',
      trend: analytics?.totalRevenue > 0 ? 'up' : 'neutral',
      subtitle: showUrdu ? 'مہینے بھر' : 'Monthly total'
    },
    {
      title: showUrdu ? 'اوسط فی سروس' : "Average per Service",
      value: `Rs ${analytics?.averageServiceValue?.toFixed(0) || '0'}`,
      icon: TrendingUp,
      color: 'bg-orange-500',
      trend: 'up',
      subtitle: showUrdu ? 'اوسط قیمت' : 'Average price'
    },
    {
      title: showUrdu ? 'کل سروسیں' : "Total Services",
      value: recentServices.length.toLocaleString(),
      icon: Package,
      color: 'bg-indigo-500',
      trend: 'up',
      subtitle: showUrdu ? 'دستیاب سروسیں' : 'Available services'
    }
  ];

  // Retail business specific stats
  const retailStatCards = [
    {
      title: showUrdu ? 'آج کی فروخت' : "Today's Sales",
      value: `Rs ${recentSales.reduce((sum, sale) => sum + (sale.total || 0), 0).toLocaleString()}`,
      icon: ShoppingCart,
      color: 'bg-blue-500',
      trend: recentSales.length > 0 ? 'up' : 'neutral',
      subtitle: showUrdu ? `${recentSales.length} آرڈرز` : `${recentSales.length} orders`
    },
    {
      title: showUrdu ? 'کل آمدنی' : "Total Revenue",
      value: `Rs ${analytics?.totalRevenue?.toLocaleString() || '0'}`,
      icon: DollarSign,
      color: 'bg-green-500',
      trend: analytics?.totalRevenue > 0 ? 'up' : 'neutral',
      subtitle: showUrdu ? 'مہینے بھر' : 'Monthly total'
    },
    {
      title: showUrdu ? 'کل آرڈرز' : "Total Orders",
      value: recentSales.length.toLocaleString(),
      icon: Package,
      color: 'bg-purple-500',
      trend: recentSales.length > 0 ? 'up' : 'neutral',
      subtitle: showUrdu ? 'اس ہفتے' : 'This week'
    },
    {
      title: showUrdu ? 'اوسط آرڈر ویلیو' : "Average Order Value",
      value: `Rs ${analytics?.averageOrderValue?.toLocaleString() || '0'}`,
      icon: TrendingUp,
      color: 'bg-orange-500',
      trend: 'up',
      subtitle: showUrdu ? 'فی آرڈر اوسط' : 'Per order average'
    },
    {
      title: showUrdu ? 'کل پروڈکٹس' : "Total Products",
      value: recentProducts.length.toLocaleString(),
      icon: Package,
      color: 'bg-indigo-500',
      trend: 'up',
      subtitle: showUrdu ? `${lowStockProducts.length} کم اسٹاک` : `${lowStockProducts.length} low stock`
    }
  ];

  const isServiceBusiness = user?.businessType === 'service' || user?.businessType === 'both';
  const statCards = isServiceBusiness ? serviceStatCards : retailStatCards;

  // Service business specific quick actions
  const serviceQuickActions = [
    {
      title: showUrdu ? 'نئی سروس شروع کریں' : 'New Service',
      titleEn: showUrdu ? 'New Service' : 'New Service',
      description: showUrdu ? 'ایک نئی سروس بکائیں' : 'Book a new service',
      descriptionEn: showUrdu ? 'Book a new service' : 'Book a new service',
      icon: Calendar,
      color: 'bg-purple-600 hover:bg-purple-700',
      link: '/services'
    },
    {
      title: showUrdu ? 'اپائنٹمنٹس منیج کریں' : 'Manage Appointments',
      titleEn: showUrdu ? 'Manage Appointments' : 'Manage Appointments',
      description: showUrdu ? 'تمام اپائنٹمنٹس دیکھیں' : 'View all appointments',
      descriptionEn: showUrdu ? 'View all appointments' : 'View all appointments',
      icon: Clock,
      color: 'bg-blue-600 hover:bg-blue-700',
      link: '/appointments'
    },
    {
      title: showUrdu ? 'آج کی کارکردگی' : "Today's Performance",
      titleEn: showUrdu ? "Today's Performance" : "Today's Performance",
      description: showUrdu ? 'مکمل تجزیہ دیکھیں' : 'View detailed analytics',
      descriptionEn: showUrdu ? 'View detailed analytics' : 'View detailed analytics',
      icon: TrendingUp,
      color: 'bg-green-600 hover:bg-green-700',
      link: '/analytics'
    }
  ];

  // Retail business specific quick actions
  const retailQuickActions = [
    {
      title: showUrdu ? 'نیا پروڈکٹ شامل کریں' : 'Add Product',
      titleEn: showUrdu ? 'Add Product' : 'Add Product',
      description: showUrdu ? 'اسٹاک میں نئی شے کریں' : 'Add new items to inventory',
      descriptionEn: showUrdu ? 'Add new items to inventory' : 'Add new items to inventory',
      icon: Package,
      color: 'bg-blue-600 hover:bg-blue-700',
      link: '/products'
    },
    {
      title: showUrdu ? 'نیا فروخت ریکارڈ کریں' : 'New Sale',
      titleEn: showUrdu ? 'New Sale' : 'New Sale',
      description: showUrdu ? 'فروخت کا ریکارڈ بنائیں' : 'Record a new sale',
      descriptionEn: showUrdu ? 'Record a new sale' : 'Record a new sale',
      icon: ShoppingCart,
      color: 'bg-green-600 hover:bg-green-700',
      link: '/sales'
    },
    {
      title: showUrdu ? 'تجزیہ دیکھیں' : 'View Analytics',
      titleEn: showUrdu ? 'View Analytics' : 'View Analytics',
      description: showUrdu ? 'مکمل کارکردگی کا تجزیہ' : 'View detailed analytics',
      descriptionEn: showUrdu ? 'View detailed analytics' : 'View detailed analytics',
      icon: TrendingUp,
      color: 'bg-purple-600 hover:bg-purple-700',
      link: '/analytics'
    }
  ];

  const quickActions = isServiceBusiness ? serviceQuickActions : retailQuickActions;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 urdu-text">
            {isServiceBusiness ? (showUrdu ? 'سروس ڈیش بورڈ' : 'Dashboard') : (showUrdu ? 'ڈیش بورڈ' : 'Dashboard')}
          </h1>
          <p className="text-gray-600">
            {isServiceBusiness ? (showUrdu ? 'آج کی سروس کارکردگی / Today\'s service performance' : 'آج کی کاروباری کارکردگی / Today\'s business performance') : (showUrdu ? 'آج کی کاروباری کارکردگی / Today\'s business performance' : 'Today\'s business performance')}
          </p>
        </div>
        
        {/* Dynamic Refresh Controls */}
        <div className="flex items-center space-x-4 mt-4 sm:mt-0">
          <div className="flex items-center space-x-2">
            <label className="flex items-center text-sm text-gray-600">
              <input
                type="checkbox"
                checked={autoRefresh}
                onChange={(e) => setAutoRefresh(e.target.checked)}
                className="mr-2 h-4 w-4 text-primary-600 rounded focus:ring-primary-500"
              />
              <span className={showUrdu ? 'urdu-text' : ''}>
                {showUrdu ? 'خود کارتازہ' : 'Auto Refresh'}
              </span>
            </label>
            
            <select
              value={refreshInterval}
              onChange={(e) => setRefreshInterval(Number(e.target.value))}
              disabled={!autoRefresh}
              className="px-3 py-1 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 text-sm"
            >
              <option value={5000}>{showUrdu ? '5 سیکنڈ' : '5 seconds'}</option>
              <option value={10000}>{showUrdu ? '10 سیکنڈ' : '10 seconds'}</option>
              <option value={30000}>{showUrdu ? '30 سیکنڈ' : '30 seconds'}</option>
              <option value={60000}>{showUrdu ? '1 منٹ' : '1 minute'}</option>
            </select>
          </div>
          
          {/* Real-time Status Indicator */}
          <div className="flex items-center space-x-2">
            <div className={`h-2 w-2 rounded-full ${loading ? 'bg-yellow-500 animate-pulse' : 'bg-green-500'}`}></div>
            <span className="text-sm text-gray-600">
              {loading ? (showUrdu ? 'ڈیٹا لوڈ ہو رہا ہے...' : 'Loading...') : (showUrdu ? 'تازہ تھالا' : 'Updated')}
            </span>
            <span className="text-xs text-gray-500">
              {showUrdu ? 'آخری تازہ: ' : 'Last: '} {lastUpdated.toLocaleTimeString()}
            </span>
          </div>
          
          {/* Manual Refresh Button */}
          <button
            onClick={fetchDashboardData}
            className="inline-flex items-center px-3 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors"
          >
            <svg className="animate-spin h-4 w-4 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v2M12 12.01l2.348 2.348a1 1 0 001.414 0l1.414-1.414A1 1 0 001.414 0L4 12.01V4a1 1 0 001.414 0l-1.414 1.414A1 1 0 001.414 0z" />
            </svg>
            {showUrdu ? 'تازہ کریں' : 'Refresh'}
          </button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {statCards.map((stat, index) => (
          <div key={index} className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 hover:shadow-md transition-all duration-300 transform hover:scale-105">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600 urdu-text">{stat.title}</p>
                <div className="flex items-center space-x-2">
                  <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
                  {stat.trend === 'up' && (
                    <div className="flex items-center text-green-600 animate-fade-in">
                      <ArrowUpRight className="h-4 w-4 mr-1" />
                      <span className="text-sm">+12.5% from yesterday</span>
                    </div>
                  )}
                  {stat.trend === 'down' && (
                    <div className="flex items-center text-red-600 animate-fade-in">
                      <ArrowDownRight className="h-4 w-4 mr-1" />
                      <span className="text-sm">-5.2% from yesterday</span>
                    </div>
                  )}
                </div>
                {stat.subtitle && (
                  <p className="text-xs text-gray-500 mt-1 animate-fade-in">{stat.subtitle}</p>
                )}
              </div>
              <div className={`p-3 rounded-full ${stat.color} transform transition-transform duration-300 hover:scale-110`}>
                <stat.icon className="h-6 w-6 text-white" />
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Quick Actions */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4 urdu-text">
          {isServiceBusiness ? 'فوری کارروائیاں / Quick Actions' : 'فوری کارروائیاں / Quick Actions'}
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {quickActions.map((action, index) => (
            <button
              key={index}
              onClick={() => window.location.href = action.link}
              className={`p-4 rounded-lg text-white transition-all duration-300 transform hover:scale-105 hover:shadow-lg ${action.color}`}
            >
              <action.icon className="h-8 w-8 mx-auto mb-2 transition-transform duration-300 group-hover:rotate-12" />
              <h3 className="font-medium urdu-text transition-colors duration-300 group-hover:text-white">{action.title}</h3>
              <p className="text-sm opacity-90 mt-1 transition-opacity duration-300 group-hover:opacity-100 urdu-text">{action.description}</p>
            </button>
          ))}
        </div>
      </div>

      {/* Performance Chart */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-gray-900 urdu-text">
            {isServiceBusiness ? 'کارکردگی کا گراف / Performance Chart' : 'کارکردگی کا گراف / Performance Chart'}
          </h2>
          
          {/* Data Status Indicator */}
          <div className="flex items-center space-x-2">
            <div className={`h-2 w-2 rounded-full ${loading ? 'bg-yellow-500 animate-pulse' : 'bg-green-500'} ${!autoRefresh ? 'animate-pulse' : ''}`}></div>
            <span className="text-sm text-gray-600">
              {loading ? (showUrdu ? 'ڈیٹا لوڈ ہو رہا ہے...' : 'Loading...') : 
                (!autoRefresh ? (showUrdu ? 'آٹوٹی ڈیٹا نہیں' : 'Auto-refresh disabled') : 
                  (showUrdu ? 'تازہ تھالا' : 'Updated')
              )}
            </span>
            <span className="text-xs text-gray-500 ml-2">
              {showUrdu ? 'آخری تازہ: ' : 'Last: '} {lastUpdated.toLocaleTimeString()}
            </span>
          </div>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Simple Bar Chart */}
          <div>
            <h3 className="text-sm font-medium text-gray-700 mb-3 urdu-text">
              {showUrdu ? 'ہفتہ وار کارکردگی / Weekly Performance' : 'Weekly Performance'}
            </h3>
            <div className="space-y-2">
              {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((day, index) => {
                // Calculate actual data for each day
                const dayData = analytics?.dailyData?.[day.toLowerCase()] || {};
                const value = isServiceBusiness 
                  ? (dayData.totalAppointments || 0)
                  : (dayData.totalSales || 0);
                
                const maxValue = Math.max(...(analytics?.dailyData ? Object.values(analytics.dailyData).map(d => 
                  isServiceBusiness ? d.totalAppointments : d.totalSales
                ) : [0]));
                
                return (
                  <div key={day} className="flex items-center">
                    <span className="text-xs text-gray-600 w-8">{day}</span>
                    <div className="flex-1 mx-2 bg-gray-200 rounded-full h-6 relative">
                      <div 
                        className="bg-gradient-to-r from-blue-500 to-green-500 h-6 rounded-full flex items-center justify-end pr-2 transition-all duration-500"
                        style={{ width: `${Math.min((value / maxValue) * 100, 100)}%` }}
                      >
                        <span className="text-xs text-white font-medium">
                          {isServiceBusiness ? value : `Rs${value.toLocaleString()}`}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
          
          {/* Summary Stats */}
          <div>
            <h3 className="text-sm font-medium text-gray-700 mb-3 urdu-text">
              {showUrdu ? 'خلاصہ / Summary' : 'Summary'}
            </h3>
            <div className="space-y-3">
              <div className="flex justify-between items-center p-3 bg-blue-50 rounded-lg">
                <span className="text-sm text-gray-700">
                  {showUrdu ? 'اوسط روزانہ / Daily Average' : 'Daily Average'}
                </span>
                <span className="text-sm font-bold text-blue-600">
                  {isServiceBusiness 
                    ? (analytics?.dailyData?.averageAppointments?.toFixed(1) || '0')
                    : `Rs ${analytics?.dailyData?.averageOrderValue?.toFixed(0) || '0'}`
                  }
                </span>
              </div>
              <div className="flex justify-between items-center p-3 bg-green-50 rounded-lg">
                <span className="text-sm text-gray-700">
                  {showUrdu ? 'بہترین دن / Best Day' : 'Best Day'}
                </span>
                <span className="text-sm font-bold text-green-600">
                  {(() => {
                    if (!analytics?.dailyData) return showUrdu ? 'نامعلوم' : 'No data';
                    const bestDay = Object.entries(analytics.dailyData).reduce((best, [day, data]) => 
                      (isServiceBusiness ? data.totalAppointments : data.totalSales) > (isServiceBusiness ? best[1]?.totalAppointments : best[1]?.totalSales)
                    ).map(([day]) => day)[0];
                    return bestDay.charAt(0).toUpperCase() + bestDay.slice(1);
                  })()}
                </span>
              </div>
              <div className="flex justify-between items-center p-3 bg-purple-50 rounded-lg">
                <span className="text-sm text-gray-700">
                  {showUrdu ? 'ترقی کی شرح / Growth Rate' : 'Growth Rate'}
                </span>
                <span className="text-sm font-bold text-purple-600">
                  {(() => {
                    if (!analytics?.dailyData) return '0%';
                    const values = Object.values(analytics.dailyData);
                    const validValues = values.filter(v => isServiceBusiness ? v.totalAppointments > 0 : v.totalSales > 0);
                    if (validValues.length < 2) return '0%';
                    
                    const firstValue = validValues[0];
                    const lastValue = validValues[validValues.length - 1];
                    const growth = ((lastValue - firstValue) / firstValue * 100).toFixed(1);
                    return `${growth > 0 ? '+' : ''}${growth}%`;
                  })()}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Recent Activity */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4 urdu-text">
          {isServiceBusiness ? 'حالیہ سرگرمی / Recent Activity' : 'حالیہ سرگرمی / Recent Activity'}
        </h2>
        <div className="space-y-3">
          {isServiceBusiness ? (
            <>
              {upcomingAppointments.slice(0, 3).map((apt, index) => (
                <div key={index} className="flex items-center p-3 bg-blue-50 rounded-lg">
                  <Calendar className="h-5 w-5 text-blue-600 mr-3" />
                  <div>
                    <p className="font-medium text-blue-900">
                      {showUrdu ? 'اپائنٹمنٹ بک ہو گئی' : 'Appointment Booked'}
                    </p>
                    <p className="text-sm text-blue-700">
                      {apt.customerName} - {new Date(apt.date).toLocaleDateString()}
                    </p>
                  </div>
                </div>
              ))}
              {recentAppointments.slice(0, 3).map((apt, index) => (
                <div key={index} className="flex items-center p-3 bg-green-50 rounded-lg">
                  <CheckCircle className="h-5 w-5 text-green-600 mr-3" />
                  <div>
                    <p className="font-medium text-green-900">
                      {showUrdu ? 'سروس مکمل ہو گئی' : 'Service Completed'}
                    </p>
                    <p className="text-sm text-green-700">
                      {apt.serviceName} - {apt.customerName}
                    </p>
                  </div>
                </div>
              ))}
            </>
          ) : (
            <>
              {recentSales.slice(0, 3).map((sale, index) => (
                <div key={index} className="flex items-center p-3 bg-green-50 rounded-lg">
                  <ShoppingCart className="h-5 w-5 text-green-600 mr-3" />
                  <div>
                    <p className="font-medium text-green-900">
                      {showUrdu ? 'نیا فروخت ریکارڈ' : 'New Sale Recorded'}
                    </p>
                    <p className="text-sm text-green-700">
                      {sale.customerName || 'Walk-in'} - Rs {sale.total?.toLocaleString()}
                    </p>
                  </div>
                </div>
              ))}
              {lowStockProducts.slice(0, 2).map((product, index) => (
                <div key={index} className="flex items-center p-3 bg-orange-50 rounded-lg">
                  <AlertTriangle className="h-5 w-5 text-orange-600 mr-3" />
                  <div>
                    <p className="font-medium text-orange-900">
                      {showUrdu ? 'کم اسٹاک وارننگ' : 'Low Stock Warning'}
                    </p>
                    <p className="text-sm text-orange-700">
                      {product.name} - {product.stock} {product.unit} remaining
                    </p>
                  </div>
                </div>
              ))}
              {recentProducts.slice(0, 2).map((product, index) => (
                <div key={index} className="flex items-center p-3 bg-purple-50 rounded-lg">
                  <Package className="h-5 w-5 text-purple-600 mr-3" />
                  <div>
                    <p className="font-medium text-purple-900">
                      {showUrdu ? 'نیا پروڈکٹ شامل کیا' : 'New Product Added'}
                    </p>
                    <p className="text-sm text-purple-700">
                      {product.name} - Rs {product.price?.toLocaleString()}
                    </p>
                  </div>
                </div>
              ))}
            </>
          )}
        </div>
      </div>

      {/* Quick Insights */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4 urdu-text">
          {showUrdu ? 'ہشیارے اور تجاویز / Insights & Suggestions' : 'Insights & Suggestions'}
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {isServiceBusiness ? (
            <>
              <div className="p-4 bg-blue-50 rounded-lg border-l-4 border-blue-500">
                <h4 className="font-medium text-blue-900 mb-2 urdu-text">
                  {showUrdu ? 'آج کے لیے تیار ہوں / Be Ready for Today' : 'Be Ready for Today'}
                </h4>
                <p className="text-sm text-blue-700">
                  {showUrdu 
                    ? `آج آپ کے پاس ${upcomingAppointments.length} اپائنٹمنٹس ہیں۔ پہلے سے تیاری کریں۔ ${upcomingAppointments.length > 1 ? 'پہلے سے زیادہ مشکل ہوں گے۔' : ''}`
                    : `You have ${upcomingAppointments.length} appointment${upcomingAppointments.length > 1 ? 's' : ''} today. ${upcomingAppointments.length > 1 ? 'Be prepared.' : ''}`
                  }
                </p>
              </div>
              
              <div className="p-4 bg-green-50 rounded-lg border-l-4 border-green-500">
                <h4 className="font-medium text-green-900 mb-2 urdu-text">
                  {showUrdu ? 'بہترین کارکردگی / Top Performance' : 'Top Performance'}
                </h4>
                <p className="text-sm text-green-700">
                  {showUrdu 
                    ? (() => {
                        const completedServices = recentAppointments.filter(apt => apt.status === 'completed');
                        const topService = completedServices.reduce((top, apt) => {
                          const serviceCount = recentAppointments.filter(a => a.serviceName === apt.serviceName).length;
                          return serviceCount > top.count ? {count: serviceCount, serviceName: apt.serviceName} : top;
                        }, {count: 0, serviceName: ''});
                        return topService.serviceName || showUrdu ? 'کوئی سروس' : 'No service';
                      })()
                    : (() => {
                        const topSale = recentSales.reduce((top, sale) => (sale.total || 0) > (top.total || 0) ? sale : top, {total: 0});
                        return topSale.customerName || showUrdu ? 'کوئی فروخت' : 'No sale';
                      })()
                  }
                </p>
              </div>
              
              <div className="p-4 bg-purple-50 rounded-lg border-l-4 border-purple-500">
                <h4 className="font-medium text-purple-900 mb-2 urdu-text">
                  {showUrdu ? 'اوقات بہتر بنائیں / Optimize Timing' : 'Optimize Timing'}
                </h4>
                <p className="text-sm text-purple-700">
                  {showUrdu 
                    ? (() => {
                        const appointmentHours = recentAppointments.map(apt => {
                          const hour = new Date(apt.date).getHours();
                          return hour >= 10 && hour <= 14 ? hour : null;
                        }).filter(h => h !== null);
                        
                        if (appointmentHours.length === 0) return showUrdu ? 'کوئی اوقات دستیاب ہیں' : 'No appointment data';
                        
                        const peakHour = appointmentHours.reduce((peak, hour, index, array) => {
                          const count = array.filter(h => h === hour).length;
                          return count > peak.count ? {count, hour} : peak;
                        }, {count: 0, hour: 0});
                        
                        return showUrdu 
                          ? `دوپہر کے اوقات ${peakHour.hour}:00-${peakHour.hour + 1}:00 میں زیادہ ترجیحات ہوتی ہیں۔`
                          : `Afternoon (${peakHour.hour}:00-${peakHour.hour + 1}:00) has the most appointments.`
                    })()
                    : (() => {
                        const salesByHour = recentSales.reduce((hours, sale) => {
                          const hour = new Date(sale.date).getHours();
                          hours[hour] = (hours[hour] || 0) + 1;
                          return hours;
                        }, {});
                        
                        const peakHour = Object.entries(salesByHour).reduce((peak, [hour, count]) => 
                          count > peak.count ? {count, hour} : peak, 
                          {count: 0, hour: 0}
                        );
                        
                        return showUrdu 
                          ? `فروخت کے بہترین وقت ${peakHour.hour}:00-${peakHour.hour + 1}:00 میں زیادہ ہوتی ہیں۔`
                          : `Peak sales time: ${peakHour.hour}:00-${peakHour.hour + 1}:00`
                    })()
                  }
                </p>
              </div>
            </>
          ) : (
            <>
              <div className="p-4 bg-orange-50 rounded-lg border-l-4 border-orange-500">
                <h4 className="font-medium text-orange-900 mb-2 urdu-text">
                  {showUrdu ? 'اسٹاک مینجمنٹ / Stock Management' : 'Stock Management'}
                </h4>
                <p className="text-sm text-orange-700">
                  {showUrdu 
                    ? `کل ${lowStockProducts.length} پروڈکٹس کم اسٹاک پر ہیں۔ ${lowStockProducts.length > 1 ? 'فوری آرڈر دیں ضرورت ہے۔' : ''}`
                    : `${lowStockProducts.length} products are low on stock. ${lowStockProducts.length > 1 ? 'Order immediately.' : ''}`
                  }
                </p>
              </div>
              
              <div className="p-4 bg-blue-50 rounded-lg border-l-4 border-blue-500">
                <h4 className="font-medium text-blue-900 mb-2 urdu-text">
                  {showUrdu ? 'بیچنے والے پروڈکٹس / Top Selling' : 'Top Selling'}
                </h4>
                <p className="text-sm text-blue-700">
                  {showUrdu 
                    ? (() => {
                        const productSales = recentProducts.reduce((sales, product) => {
                          const productTotalSales = recentSales.reduce((total, sale) => 
                            sale.items?.reduce((itemTotal, item) => 
                              item.name === product.name ? (itemTotal + (item.quantity || 1)) : itemTotal, 0), 0);
                          return productTotalSales > sales.total ? product : sales;
                        }, {total: 0, name: '', totalSales: 0});
                        
                        const topProduct = Object.values(productSales).reduce((top, product) => 
                          product.totalSales > top.totalSales ? product : top, {total: 0});
                        
                        return topProduct.name || showUrdu ? 'کوئی پروڈکٹ' : 'No product';
                      })()
                    : (() => {
                        const totalRevenue = recentSales.reduce((total, sale) => total + (sale.total || 0), 0);
                        const averageSale = totalRevenue / recentSales.length;
                        
                        return showUrdu 
                          ? `اوسط فروخت Rs ${averageSale.toFixed(0)} ہر۔`
                          : `Average sale: Rs ${averageSale.toFixed(0)}`;
                      })()
                  }
                </p>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
