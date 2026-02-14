import React, { useState, useEffect } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';
import { useAuth } from '../../contexts/AuthContext';
import { useLanguage } from '../../contexts/LanguageContext';
import {
  Download,
  FileText,
  TrendingUp,
  DollarSign,
  Calendar,
  BarChart3,
  PieChart,
  Filter,
  Printer,
  Mail,
  Package,
  Clock,
  Users,
  CheckCircle,
  AlertCircle
} from 'lucide-react';

const Reports = () => {
  const { user } = useAuth();
  const { showUrdu } = useLanguage();
  const [sales, setSales] = useState([]);
  const [products, setProducts] = useState([]);
  const [services, setServices] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [expenses, setExpenses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [dateRange, setDateRange] = useState('month');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [reportType, setReportType] = useState('sales');

  // Check if user is service business
  const isServiceBusiness = user?.businessType === 'service' || user?.businessType === 'both';

  useEffect(() => {
    fetchData();
  }, [dateRange]);

  const fetchData = async () => {
    try {
      if (isServiceBusiness) {
        // Fetch service business data (no expenses for service businesses)
        const [appointmentsResponse, servicesResponse] = await Promise.all([
          axios.get('http://localhost:5000/api/appointments'),
          axios.get('http://localhost:5000/api/services')
        ]);
        
        setAppointments(appointmentsResponse.data);
        setServices(servicesResponse.data);
        setExpenses([]); // No expenses for service businesses
      } else {
        // Fetch retail business data
        const [salesResponse, productsResponse, expensesResponse] = await Promise.all([
          axios.get('http://localhost:5000/api/sales'),
          axios.get('http://localhost:5000/api/products'),
          axios.get('http://localhost:5000/api/expenses')
        ]);
        
        setSales(salesResponse.data);
        setProducts(productsResponse.data);
        setExpenses(expensesResponse.data);
      }
    } catch (error) {
      toast.error('رپورٹس ڈیٹا لانے میں خرابی / Error fetching report data');
    } finally {
      setLoading(false);
    }
  };

  const getFilteredData = () => {
    if (isServiceBusiness) {
      let filteredAppointments = [...appointments];
      
      // Filter by date range (only appointments for service businesses)
      if (dateRange === 'custom' && startDate && endDate) {
        const start = new Date(startDate);
        const end = new Date(endDate);
        filteredAppointments = filteredAppointments.filter(item => 
          new Date(item.appointmentDate) >= start && new Date(item.appointmentDate) <= end
        );
      } else if (dateRange === 'week') {
        const weekAgo = new Date();
        weekAgo.setDate(weekAgo.getDate() - 7);
        filteredAppointments = filteredAppointments.filter(item => 
          new Date(item.appointmentDate) >= weekAgo
        );
      } else if (dateRange === 'month') {
        const monthAgo = new Date();
        monthAgo.setMonth(monthAgo.getMonth() - 1);
        filteredAppointments = filteredAppointments.filter(item => 
          new Date(item.appointmentDate) >= monthAgo
        );
      }
      
      return { appointments: filteredAppointments, expenses: [] }; // No expenses for service businesses
    } else {
      // Retail business logic (original)
      let filteredSales = [...sales];
      let filteredExpenses = [...expenses];
      
      // Filter by date range
      if (dateRange === 'custom' && startDate && endDate) {
        const start = new Date(startDate);
        const end = new Date(endDate);
        filteredSales = filteredSales.filter(item => 
          new Date(item.date) >= start && new Date(item.date) <= end
        );
        filteredExpenses = filteredExpenses.filter(item => 
          new Date(item.date) >= start && new Date(item.date) <= end
        );
      } else if (dateRange === 'week') {
        const weekAgo = new Date();
        weekAgo.setDate(weekAgo.getDate() - 7);
        filteredSales = filteredSales.filter(item => 
          new Date(item.date) >= weekAgo
        );
        filteredExpenses = filteredExpenses.filter(item => 
          new Date(item.date) >= weekAgo
        );
      } else if (dateRange === 'month') {
        const monthAgo = new Date();
        monthAgo.setMonth(monthAgo.getMonth() - 1);
        filteredSales = filteredSales.filter(item => 
          new Date(item.date) >= monthAgo
        );
        filteredExpenses = filteredExpenses.filter(item => 
          new Date(item.date) >= monthAgo
        );
      }
      
      return { sales: filteredSales, expenses: filteredExpenses };
    }
  };

  const calculateServiceReport = () => {
    const { appointments } = getFilteredData(); // No expenses for service businesses
    
    // Calculate service metrics
    const completedAppointments = appointments.filter(a => a.status === 'completed');
    const scheduledAppointments = appointments.filter(a => a.status === 'scheduled');
    
    const totalRevenue = completedAppointments.reduce((sum, appointment) => {
      const service = services.find(s => s._id === appointment.serviceId);
      return sum + (service?.price || 0);
    }, 0);
    
    // Service performance analysis
    const serviceStats = {};
    completedAppointments.forEach(appointment => {
      const service = services.find(s => s._id === appointment.serviceId);
      if (service) {
        if (!serviceStats[service._id]) {
          serviceStats[service._id] = {
            name: service.name,
            category: service.category,
            count: 0,
            revenue: 0,
            duration: service.duration,
            price: service.price
          };
        }
        serviceStats[service._id].count++;
        serviceStats[service._id].revenue += service.price;
      }
    });
    
    // Most profitable services
    const topServices = Object.values(serviceStats)
      .sort((a, b) => b.revenue - a.revenue)
      .slice(0, 10);
    
    // Service categories performance
    const categoryStats = {};
    Object.values(serviceStats).forEach(service => {
      if (!categoryStats[service.category]) {
        categoryStats[service.category] = {
          count: 0,
          revenue: 0
        };
      }
      categoryStats[service.category].count++;
      categoryStats[service.category].revenue += service.revenue;
    });
    
    return {
      totalAppointments: appointments.length,
      completedAppointments: completedAppointments.length,
      scheduledAppointments: scheduledAppointments.length,
      totalRevenue,
      totalExpenses: 0, // No expenses for service businesses
      netProfit: totalRevenue, // Net profit equals revenue for service businesses
      averageServiceValue: completedAppointments.length > 0 ? totalRevenue / completedAppointments.length : 0,
      completionRate: appointments.length > 0 ? (completedAppointments.length / appointments.length * 100) : 0,
      serviceStats,
      topServices,
      categoryStats
    };
  };

  const calculateRetailReport = () => {
    const { sales, expenses } = getFilteredData();
    
    const totalRevenue = sales.reduce((sum, sale) => sum + (sale.totalAmount || 0), 0);
    const totalExpenses = expenses.reduce((sum, expense) => sum + (expense.amount || 0), 0);
    const netProfit = totalRevenue - totalExpenses;
    
    // Product performance
    const productStats = {};
    sales.forEach(sale => {
      sale.items?.forEach(item => {
        const product = products.find(p => p._id === item.productId);
        if (product) {
          if (!productStats[item.productId]) {
            productStats[item.productId] = {
              name: product.name,
              quantity: 0,
              revenue: 0
            };
          }
          productStats[item.productId].quantity += item.quantity;
          productStats[item.productId].revenue += item.quantity * item.price;
        }
      });
    });
    
    const topProducts = Object.values(productStats)
      .sort((a, b) => b.revenue - a.revenue)
      .slice(0, 10);
    
    return {
      totalSales: sales.length,
      totalRevenue,
      totalExpenses,
      netProfit,
      averageOrderValue: sales.length > 0 ? totalRevenue / sales.length : 0,
      productStats,
      topProducts
    };
  };

  const getReportData = () => {
    return isServiceBusiness ? calculateServiceReport() : calculateRetailReport();
  };

  const generateServiceReport = () => {
    const report = calculateServiceReport();
    
    const csvContent = report.totalAppointments === 0 ? [
      ['Service Report', '', '', `Period: ${startDate || 'All'} to ${endDate || 'Present'}`],
      [''],
      ['No Service Data Available'],
      [''],
      ['Summary'],
      ['Total Appointments', '0'],
      ['Completed Appointments', '0'],
      ['Total Revenue', 'Rs 0'],
      ['Total Expenses', 'Rs 0'],
      ['Net Profit', 'Rs 0'],
      [''],
      ['Note: Add some appointments to generate a detailed report']
    ].map(row => row.join(',')).join('\n') : [
      ['Service Report', '', '', `Period: ${startDate || 'All'} to ${endDate || 'Present'}`],
      [''],
      ['Summary'],
      ['Total Appointments', report.totalAppointments.toString()],
      ['Completed Appointments', report.completedAppointments.toString()],
      ['Scheduled Appointments', report.scheduledAppointments.toString()],
      ['Total Revenue', `Rs ${report.totalRevenue.toLocaleString()}`],
      ['Total Expenses', `Rs ${report.totalExpenses.toLocaleString()}`],
      ['Net Profit', `Rs ${report.netProfit.toLocaleString()}`],
      ['Average Service Value', `Rs ${report.averageServiceValue.toLocaleString()}`],
      ['Completion Rate', `${report.completionRate.toFixed(1)}%`],
      [''],
      ['Top Performing Services'],
      ['Service Name', 'Category', 'Completed Count', 'Revenue'],
      ...report.topServices.map(service => [
        service.name,
        service.category,
        service.count.toString(),
        `Rs ${service.revenue.toLocaleString()}`
      ])
    ].map(row => row.join(',')).join('\n');

    downloadCSV(csvContent, 'service-report.csv');
  };

  const generateSalesReport = () => {
    const report = calculateRetailReport();
    
    const csvContent = report.totalSales === 0 ? [
      ['Sales Report', '', '', `Period: ${startDate || 'All'} to ${endDate || 'Present'}`],
      [''],
      ['No Sales Data Available'],
      [''],
      ['Summary'],
      ['Total Revenue', 'Rs 0'],
      ['Total Profit', 'Rs 0'],
      ['Total Orders', '0'],
      ['Average Order Value', 'Rs 0'],
      [''],
      ['Note: Add some sales data to generate a detailed report']
    ].map(row => row.join(',')).join('\n') : [
      ['Sales Report', '', '', `Period: ${startDate || 'All'} to ${endDate || 'Present'}`],
      [''],
      ['Summary'],
      ['Total Revenue', `Rs ${report.totalRevenue.toLocaleString()}`],
      ['Total Profit', `Rs ${report.netProfit.toLocaleString()}`],
      ['Total Orders', report.totalSales.toString()],
      ['Average Order Value', `Rs ${report.averageOrderValue.toLocaleString()}`],
      [''],
      ['Top Selling Products'],
      ['Product', 'Quantity Sold', 'Revenue'],
      ...report.topProducts.map(product => 
        [product.name, product.quantity.toString(), `Rs ${product.revenue.toLocaleString()}`]
      )
    ].map(row => row.join(',')).join('\n');

    downloadCSV(csvContent, 'sales-report.csv');
  };

  const generateExpenseReport = () => {
    if (isServiceBusiness) {
      // Service businesses don't have expenses
      const csvContent = [
        ['Expense Report', '', '', `Period: ${startDate || 'All'} to ${endDate || 'Present'}`],
        [''],
        ['Service Business - No Expenses'],
        [''],
        ['Summary'],
        ['Total Expenses', 'Rs 0'],
        ['Note', 'Service businesses do not track expenses separately']
      ].map(row => row.join(',')).join('\n');
      
      downloadCSV(csvContent, 'expense-report.csv');
      return;
    }
    
    // Retail business expense report (original logic)
    const report = calculateRetailReport();
    const totalExpenses = report.totalExpenses;
    
    const csvContent = totalExpenses === 0 ? [
      ['Expense Report', '', '', `Period: ${startDate || 'All'} to ${endDate || 'Present'}`],
      [''],
      ['No Expense Data Available'],
      [''],
      ['Summary'],
      ['Total Expenses', 'Rs 0'],
      [''],
      ['Note: Add some expense data to generate a detailed report']
    ].map(row => row.join(',')).join('\n') : [
      ['Expense Report', '', '', `Period: ${startDate || 'All'} to ${endDate || 'Present'}`],
      [''],
      ['Summary'],
      ['Total Expenses', `Rs ${totalExpenses.toLocaleString()}`],
      [''],
      ['Note: Detailed expense breakdown available in full report']
    ].map(row => row.join(',')).join('\n');

    downloadCSV(csvContent, 'expense-report.csv');
  };

  const generateInventoryReport = () => {
    if (isServiceBusiness) {
      // Service inventory report
      const csvContent = services.length === 0 ? [
        ['Service Inventory Report'],
        [''],
        ['No Service Data Available'],
        [''],
        ['Note: Add some services to generate a detailed inventory report']
      ].map(row => row.join(',')).join('\n') : [
        ['Service Inventory Report'],
        [''],
        ['Service', 'Category', 'Duration (min)', 'Price (Rs)', 'Availability', 'Location'],
        ...services.map(service => [
          service.name,
          service.category || 'Uncategorized',
          service.duration.toString(),
          service.price.toString(),
          service.availability || 'unknown',
          service.location || 'not specified'
        ])
      ].map(row => row.join(',')).join('\n');

      downloadCSV(csvContent, 'service-inventory-report.csv');
    } else {
      // Retail inventory report (original)
      const csvContent = products.length === 0 ? [
        ['Inventory Report'],
        [''],
        ['No Product Data Available'],
        [''],
        ['Note: Add some products to generate a detailed inventory report']
      ].map(row => row.join(',')).join('\n') : [
        ['Inventory Report'],
        [''],
        ['Product', 'Category', 'Current Stock', 'Min Stock', 'Buying Price', 'Selling Price', 'Total Value'],
        ...products.map(product => [
          product.name,
          product.category || 'Uncategorized',
          product.stock.toString(),
          product.minStock.toString(),
          `Rs ${product.buyingPrice.toLocaleString()}`,
          `Rs ${product.sellingPrice.toLocaleString()}`,
          `Rs ${(product.stock * product.sellingPrice).toLocaleString()}`
        ])
      ].map(row => row.join(',')).join('\n');

      downloadCSV(csvContent, 'inventory-report.csv');
    }
  };

  const downloadCSV = (content, filename) => {
    try {
      if (!content || content.trim() === '') {
        toast.error('کوئی ڈیٹا نہیں ملا برآمد کرنے کے لیے / No data found to export');
        return;
      }

      const blob = new Blob([content], { type: 'text/csv;charset=utf-8;' });
      const link = document.createElement('a');
      const url = URL.createObjectURL(blob);
      
      link.setAttribute('href', url);
      link.setAttribute('download', filename);
      link.style.visibility = 'hidden';
      
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      
      setTimeout(() => URL.revokeObjectURL(url), 100);
      
      toast.success('رپورٹ ڈاؤن لوڈ ہو گئی / Report downloaded successfully');
    } catch (error) {
      console.error('Download error:', error);
      toast.error('ڈاؤن لوڈ میں خرابی / Download failed');
    }
  };

  const sendEmailReport = () => {
    const report = getReportData();
    const emailContent = `
Business Report - ${new Date().toLocaleDateString('ur-PK')}

${isServiceBusiness ? 'Service Summary:' : 'Sales Summary:'}
${isServiceBusiness ? 
  `- Total Appointments: ${report.totalAppointments}\n` +
  `- Completed Appointments: ${report.completedAppointments}\n` +
  `- Total Revenue: Rs ${report.totalRevenue.toLocaleString()}\n` +
  `- Net Profit: Rs ${report.netProfit.toLocaleString()}\n` +
  `- Completion Rate: ${report.completionRate?.toFixed(1) || 'N/A'}%`
:
  `- Total Revenue: Rs ${report.totalRevenue.toLocaleString()}\n` +
  `- Total Profit: Rs ${report.netProfit.toLocaleString()}\n` +
  `- Total Orders: ${report.totalSales || report.totalAppointments}\n` +
  `- Average Order Value: Rs ${report.averageOrderValue?.toLocaleString() || report.averageServiceValue?.toLocaleString()}`
}

Expense Summary:
- Total Expenses: Rs ${(isServiceBusiness ? calculateServiceReport().totalExpenses : calculateRetailReport().totalExpenses).toLocaleString()}

This is an automated report from Pakistan Business Management System.
    `;

    const subject = encodeURIComponent('Business Report');
    const body = encodeURIComponent(emailContent);
    window.open(`mailto:?subject=${subject}&body=${body}`);
  };

  const printReport = () => {
    const report = getReportData();
    const printContent = `
      <html>
        <head>
          <title>Business Report</title>
          <style>
            body { font-family: Arial, sans-serif; margin: 20px; }
            h1 { color: #333; border-bottom: 2px solid #333; padding-bottom: 10px; }
            h2 { color: #666; margin-top: 20px; }
            table { width: 100%; border-collapse: collapse; margin-top: 20px; }
            th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
            th { background-color: #f2f2f2; }
            .summary { background-color: #f9f9f9; padding: 15px; margin: 20px 0; }
          </style>
        </head>
        <body>
          <h1>${isServiceBusiness ? 'Service' : 'Business'} Report</h1>
          <p>Generated: ${new Date().toLocaleDateString('ur-PK')}</p>
          
          <div class="summary">
            <h2>${isServiceBusiness ? 'Service' : 'Sales'} Summary</h2>
            ${isServiceBusiness ? `
              <p>Total Appointments: ${report.totalAppointments}</p>
              <p>Completed Appointments: ${report.completedAppointments}</p>
              <p>Total Revenue: Rs ${report.totalRevenue.toLocaleString()}</p>
              <p>Net Profit: Rs ${report.netProfit.toLocaleString()}</p>
              <p>Completion Rate: ${report.completionRate?.toFixed(1)}%</p>
            ` : `
              <p>Total Revenue: Rs ${report.totalRevenue.toLocaleString()}</p>
              <p>Total Profit: Rs ${report.netProfit.toLocaleString()}</p>
              <p>Total Orders: ${report.totalSales || report.totalAppointments}</p>
              <p>Average Order Value: Rs ${report.averageOrderValue?.toLocaleString() || report.averageServiceValue?.toLocaleString()}</p>
            `}
          </div>
          
          <div class="summary">
            <h2>Expense Summary</h2>
            <p>Total Expenses: Rs ${(isServiceBusiness ? calculateServiceReport().totalExpenses : calculateRetailReport().totalExpenses).toLocaleString()}</p>
          </div>
        </body>
      </html>
    `;

    const printWindow = window.open('', '_blank');
    printWindow.document.write(printContent);
    printWindow.document.close();
    printWindow.print();
    
    toast.success('رپورٹ پرنٹ ہو رہی ہے / Report printing...');
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  const reportData = getReportData();

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 urdu-text">
            {showUrdu ? 'رپورٹس' : 'Reports'}
          </h1>
          <p className="text-gray-600">
            {showUrdu ? 'کاروباری رپورٹس اور برآمد / Business reports and exports' : 'Business reports and exports'}
          </p>
        </div>
      </div>

      {/* Report Type Selection */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <button
            onClick={() => setReportType('sales')}
            className={`p-4 rounded-lg border-2 transition-colors ${
              reportType === 'sales' 
                ? 'border-primary-500 bg-primary-50' 
                : 'border-gray-200 hover:border-gray-300'
            }`}
          >
            <BarChart3 className="h-8 w-8 mx-auto mb-2 text-primary-600" />
            <h3 className="font-semibold text-gray-900">
              {isServiceBusiness ? 'سروسز کی رپورٹ / Service Report' : 'فروخت کی رپورٹ / Sales Report'}
            </h3>
            <p className="text-sm text-gray-600 mt-1">
              {isServiceBusiness ? 'سروسز کا تجزیہ اور خلاصہ' : 'فروخت کا تجزیہ اور خلاصہ'}
            </p>
          </button>

          {!isServiceBusiness && (
            <button
              onClick={() => setReportType('expenses')}
              className={`p-4 rounded-lg border-2 transition-colors ${
                reportType === 'expenses' 
                  ? 'border-primary-500 bg-primary-50' 
                  : 'border-gray-200 hover:border-gray-300'
              }`}
            >
              <FileText className="h-8 w-8 mx-auto mb-2 text-primary-600" />
              <h3 className="font-semibold text-gray-900">خرچے کی رپورٹ / Expense Report</h3>
              <p className="text-sm text-gray-600 mt-1">خرچوں کا تجزیہ اور زمرہ بندی</p>
            </button>
          )}

          <button
            onClick={() => setReportType('inventory')}
            className={`p-4 rounded-lg border-2 transition-colors ${
              reportType === 'inventory' 
                ? 'border-primary-500 bg-primary-50' 
                : 'border-gray-200 hover:border-gray-300'
            }`}
          >
            {isServiceBusiness ? <Clock className="h-8 w-8 mx-auto mb-2 text-primary-600" /> : <Package className="h-8 w-8 mx-auto mb-2 text-primary-600" />}
            <h3 className="font-semibold text-gray-900">
              {isServiceBusiness ? 'سروس انوینٹری / Service Inventory' : 'انوینٹری رپورٹ / Inventory Report'}
            </h3>
            <p className="text-sm text-gray-600 mt-1">
              {isServiceBusiness ? 'سروسز کی تفصیل' : 'موجودہ اسٹاک کی تفصیل'}
            </p>
          </button>
        </div>
      </div>

      {/* Date Range Filter */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">تاریخ کی حد / Date Range</h3>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">شروع کی تاریخ / Start Date</label>
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">اختتام کی تاریخ / End Date</label>
            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">پہلے سے / Presets</label>
            <select
              value={dateRange}
              onChange={(e) => {
                setDateRange(e.target.value);
                const today = new Date();
                let start, end;
                
                switch(e.target.value) {
                  case 'today':
                    start = today;
                    end = today;
                    break;
                  case 'week':
                    start = new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000);
                    end = today;
                    break;
                  case 'month':
                    start = new Date(today.getFullYear(), today.getMonth(), 1);
                    end = new Date(today.getFullYear(), today.getMonth() + 1, 0);
                    break;
                  case 'year':
                    start = new Date(today.getFullYear(), 0, 1);
                    end = new Date(today.getFullYear(), 11, 31);
                    break;
                  default:
                    start = '';
                    end = '';
                }
                
                setStartDate(start ? start.toISOString().split('T')[0] : '');
                setEndDate(end ? end.toISOString().split('T')[0] : '');
              }}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
            >
              <option value="all">تمام وقت / All Time</option>
              <option value="today">آج / Today</option>
              <option value="week">اس ہفتہ / This Week</option>
              <option value="month">اس مہینہ / This Month</option>
              <option value="year">اس سال / This Year</option>
            </select>
          </div>
        </div>
      </div>

      {/* Report Content */}
      {reportType === 'sales' && (
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            {isServiceBusiness ? 'سروسز کا خلاصہ / Service Summary' : 'فروخت کا خلاصہ / Sales Summary'}
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <div className="text-center">
              <p className="text-sm text-gray-600">
                {isServiceBusiness ? 'کل اپائنٹمنٹس' : 'کل آمدنی'}
              </p>
              <p className="text-2xl font-bold text-green-600">
                {isServiceBusiness ? reportData.totalAppointments : reportData.totalSales}
              </p>
            </div>
            <div className="text-center">
              <p className="text-sm text-gray-600">
                {isServiceBusiness ? 'مکمل ہوئی' : 'کل منافع'}
              </p>
              <p className="text-2xl font-bold text-blue-600">
                {isServiceBusiness ? reportData.completedAppointments : 'Rs ' + reportData.netProfit.toLocaleString()}
              </p>
            </div>
            <div className="text-center">
              <p className="text-sm text-gray-600">
                {isServiceBusiness ? 'شیڈولڈ' : 'کل آرڈر'}
              </p>
              <p className="text-2xl font-bold text-purple-600">
                {isServiceBusiness ? reportData.scheduledAppointments : reportData.totalSales}
              </p>
            </div>
            <div className="text-center">
              <p className="text-sm text-gray-600">
                {isServiceBusiness ? 'اوسط قیمت' : 'اوسط آرڈر ویلیو'}
              </p>
              <p className="text-2xl font-bold text-orange-600">
                Rs {(isServiceBusiness ? reportData.averageServiceValue : reportData.averageOrderValue).toLocaleString()}
              </p>
            </div>
          </div>
          
          {isServiceBusiness && reportData.topServices && reportData.topServices.length > 0 && (
            <div className="mt-6">
              <h4 className="font-semibold text-gray-900 mb-3">سب زیادہ کمانے والی سروسز / Top Performing Services</h4>
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">سروس</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">قسم</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">مکمل ہوئی</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">آمدنی</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {reportData.topServices.map((service, index) => (
                      <tr key={index}>
                        <td className="px-6 py-4 text-sm">{service.name}</td>
                        <td className="px-6 py-4 text-sm">{service.category}</td>
                        <td className="px-6 py-4 text-sm">{service.count}</td>
                        <td className="px-6 py-4 text-sm font-medium">Rs {service.revenue.toLocaleString()}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {!isServiceBusiness && reportData.topProducts && reportData.topProducts.length > 0 && (
            <div className="mt-6">
              <h4 className="font-semibold text-gray-900 mb-3">سب زیادہ فروخت ہونے والے پروڈکٹس / Top Selling Products</h4>
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">پروڈکٹ</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">مقدار</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">آمدنی</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {reportData.topProducts.map((product, index) => (
                      <tr key={index}>
                        <td className="px-6 py-4 text-sm">{product.name}</td>
                        <td className="px-6 py-4 text-sm">{product.quantity}</td>
                        <td className="px-6 py-4 text-sm font-medium">Rs {product.revenue.toLocaleString()}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}

      {!isServiceBusiness && reportType === 'expenses' && (
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">خرچوں کا خلاصہ / Expense Summary</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="text-center">
              <p className="text-sm text-gray-600">کل خرچے</p>
              <p className="text-2xl font-bold text-red-600">
                Rs {calculateRetailReport().totalExpenses.toLocaleString()}
              </p>
            </div>
            <div className="text-center">
              <p className="text-sm text-gray-600">صاف آمدنی</p>
              <p className="text-2xl font-bold text-green-600">
                Rs {reportData.netProfit.toLocaleString()}
              </p>
            </div>
          </div>
        </div>
      )}

      {reportType === 'inventory' && (
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            {isServiceBusiness ? 'سروس انوینٹری / Service Inventory' : 'انوینٹری رپورٹ / Inventory Report'}
          </h3>
          <div className="text-center py-8">
            <p className="text-gray-500">
              {isServiceBusiness ? 
                `${services.length} سروسز دستیاب ہیں / ${services.length} services available` :
                `${products.length} پروڈکٹس موجود ہیں / ${products.length} products available`
              }
            </p>
            <p className="text-sm text-gray-400 mt-2">
              برآمد کرنے کے لیے CSV برآمد بٹن پر کلک کریں / Click Export CSV to download
            </p>
          </div>
        </div>
      )}

      {/* Action Buttons */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">ایکشنز / Actions</h3>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <button
            onClick={() => {
              if (reportType === 'sales') {
                if (isServiceBusiness) generateServiceReport();
                else generateSalesReport();
              } else if (reportType === 'expenses') {
                generateExpenseReport();
              } else {
                generateInventoryReport();
              }
            }}
            className="flex items-center justify-center px-4 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
          >
            <Download className="h-5 w-5 mr-2" />
            CSV برآمد کریں / Export CSV
          </button>
          
          <button
            onClick={printReport}
            className="flex items-center justify-center px-4 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            <Printer className="h-5 w-5 mr-2" />
            پرنٹ کریں / Print Report
          </button>
          
          <button
            onClick={sendEmailReport}
            className="flex items-center justify-center px-4 py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors"
          >
            <Mail className="h-5 w-5 mr-2" />
            ای میل کریں / Email Report
          </button>
        </div>
      </div>
    </div>
  );
};

export default Reports;
