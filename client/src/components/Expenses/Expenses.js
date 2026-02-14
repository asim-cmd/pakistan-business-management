import React, { useState, useEffect } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';
import { useLanguage } from '../../contexts/LanguageContext';
import {
  Plus,
  Search,
  DollarSign,
  Calendar,
  Receipt,
  Edit,
  Trash2,
  TrendingUp,
  TrendingDown,
  Filter,
  Upload,
  Building,
  User,
  Phone,
  Mail,
  Star,
  Bell,
  X
} from 'lucide-react';

const Expenses = () => {
  const { showUrdu } = useLanguage();
  const [expenses, setExpenses] = useState([]);
  const [suppliers, setSuppliers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [activeTab, setActiveTab] = useState('expenses');
  const [editingExpense, setEditingExpense] = useState(null);
  const [editingSupplier, setEditingSupplier] = useState(null);
  const [notifications, setNotifications] = useState([]);
  const [showNotifications, setShowNotifications] = useState(false);
  const [newCategory, setNewCategory] = useState('');
  const [showAddCategory, setShowAddCategory] = useState(false);
  const [otherExpenseType, setOtherExpenseType] = useState('');
  const [formData, setFormData] = useState({
    description: '',
    amount: '',
    category: '',
    date: new Date().toISOString().split('T')[0],
    dueDate: '',
    receipt: null,
    supplier: ''
  });
  const [supplierForm, setSupplierForm] = useState({
    name: '',
    businessType: '',
    phone: '',
    email: '',
    address: '',
    paymentTerms: 'COD',
    rating: 5,
    notes: ''
  });

  // Get dynamic categories from expenses data
  const categories = [...new Set(expenses.map(expense => expense?.category).filter(Boolean))];

  // Add filters
  const [monthFilter, setMonthFilter] = useState('');
  const [dayFilter, setDayFilter] = useState('');

  useEffect(() => {
    fetchExpenses();
    fetchSuppliers();
  }, []);

  // Check for due date notifications
  useEffect(() => {
    const checkDueDates = () => {
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      
      const upcomingExpenses = expenses.filter(expense => {
        if (!expense.dueDate) return false;
        
        const dueDate = new Date(expense.dueDate);
        dueDate.setHours(0, 0, 0, 0);
        
        const daysUntilDue = Math.ceil((dueDate - today) / (1000 * 60 * 60 * 24));
        
        return daysUntilDue >= 0 && daysUntilDue <= 7; // Notify for expenses due in next 7 days
      });

      const newNotifications = upcomingExpenses.map(expense => {
        const dueDate = new Date(expense.dueDate);
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        dueDate.setHours(0, 0, 0, 0);
        
        const daysUntilDue = Math.ceil((dueDate - today) / (1000 * 60 * 60 * 24));
        
        let message = '';
        let type = '';
        
        if (daysUntilDue === 0) {
          message = `آج "${expense.description}" کی ادھی تاریخ ہے / "${expense.description}" is due TODAY`;
          type = 'urgent';
        } else if (daysUntilDue === 1) {
          message = `کل "${expense.description}" کی ادھی تاریخ ہے / "${expense.description}" is due TOMORROW`;
          type = 'urgent';
        } else if (daysUntilDue <= 3) {
          message = `${daysUntilDue} دن میں "${expense.description}" کی ادھی تاریخ ہے / "${expense.description}" due in ${daysUntilDue} days`;
          type = 'warning';
        } else {
          message = `${daysUntilDue} دن میں "${expense.description}" کی ادھی تاریخ ہے / "${expense.description}" due in ${daysUntilDue} days`;
          type = 'info';
        }
        
        return {
          id: expense._id,
          message,
          type,
          expense,
          daysUntilDue
        };
      });

      setNotifications(newNotifications);
      
      // Show toast notifications for urgent items
      newNotifications.forEach(notif => {
        if (notif.type === 'urgent') {
          toast.error(notif.message, { duration: 5000 });
        }
      });
    };

    checkDueDates();
    
    // Check daily
    const interval = setInterval(checkDueDates, 24 * 60 * 60 * 1000); // Check every 24 hours
    
    return () => clearInterval(interval);
  }, [expenses]);

  const fetchExpenses = async () => {
    try {
      const response = await axios.get('http://localhost:5000/api/expenses');
      setExpenses(response.data);
    } catch (error) {
      toast.error('خرچے لانے میں خرابی / Error fetching expenses');
    }
  };

  const fetchSuppliers = async () => {
    try {
      // Mock supplier data for now
      const mockSuppliers = [
        {
          _id: '1',
          name: 'ABC Trading Co.',
          businessType: 'Wholesale',
          phone: '0300-1234567',
          email: 'info@abctrading.com',
          address: 'Karachi, Pakistan',
          paymentTerms: 'COD',
          rating: 5,
          totalPurchases: 150000,
          lastPurchase: '2024-01-15'
        },
        {
          _id: '2',
          name: 'XYZ Suppliers',
          businessType: 'Retail',
          phone: '0321-9876543',
          email: 'sales@xyzsuppliers.com',
          address: 'Lahore, Pakistan',
          paymentTerms: '30 Days',
          rating: 4,
          totalPurchases: 85000,
          lastPurchase: '2024-01-10'
        }
      ];
      setSuppliers(mockSuppliers);
    } catch (error) {
      console.error('Error fetching suppliers:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const formDataToSend = new FormData();
      Object.keys(formData).forEach(key => {
        if (key !== 'receipt') {
          formDataToSend.append(key, formData[key]);
        }
      });

      if (formData.receipt) {
        formDataToSend.append('receipt', formData.receipt);
      }

      if (editingExpense) {
        await axios.put(`/api/expenses/${editingExpense._id}`, formDataToSend, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });
        toast.success('خرچہ اپ ڈیٹ ہو گیا / Expense updated');
      } else {
        await axios.post('/api/expenses', formDataToSend, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });
        toast.success('خرچہ شامل ہو گیا / Expense added');
      }

      fetchExpenses();
      setShowModal(false);
      setEditingExpense(null);
      resetForm();
    } catch (error) {
      toast.error(error.response?.data?.message || 'خرابی / Error');
    }
  };

  const handleEdit = (expense) => {
    setEditingExpense(expense);
    setFormData({
      description: expense.description,
      amount: expense.amount.toString(),
      category: expense.category,
      date: new Date(expense.date).toISOString().split('T')[0],
      dueDate: expense.dueDate ? new Date(expense.dueDate).toISOString().split('T')[0] : '',
      receipt: expense.receipt || null
    });
    setShowModal(true);
  };

  const handleCategoryChange = (value) => {
    if (value === 'دوسرے خرچے / Other Expenses') {
      const expenseType = prompt(
        'براۓ خرچے کی قسم کیا ہے؟\n\n' +
        '1. ادویزٹمنٹ / Advertisement\n' +
        '2. ٹرول میں / Travel\n' +
        '3. انٹرٹینمنٹ / Entertainment\n' +
        '4. خیرات کی خرید / Groceries\n' +
        '5. طبیعت / Health\n' +
        '6. تعلیم / Education\n' +
        '7. دھی / Donation\n' +
        '8. کوئی بغیر ہوائی / Emergency\n' +
        '9. دوسرے / Other (please specify)',
        '\n\n' +
        'براۓ نمبر 1-9 میں سےlect کریں / Enter number 1-9'
      );
      
      if (expenseType) {
        const otherCategories = [
          'ادویزٹمنٹ / Advertisement',
          'ٹرول میں / Travel', 
          'انٹرٹینمنٹ / Entertainment',
          'خیرات کی خرید / Groceries',
          'طبیعت / Health',
          'تعلیم / Education',
          'دھی / Donation',
          'کوئی بغیر ہوائی / Emergency',
          'دوسرے / Other'
        ];
        
        const selectedCategory = otherCategories[parseInt(expenseType) - 1] || 'دوسرے / Other';
        setFormData({...formData, category: selectedCategory, otherExpenseType: selectedCategory});
      }
    } else {
      setFormData({...formData, category: value, otherExpenseType: ''});
    }
  };

  const handleDelete = async (expenseId) => {
    if (window.confirm('کیا آپ یقینی طور پر اس خرچے کو حذف کرنا چاہتے ہیں؟ / Are you sure you want to delete this expense?')) {
      try {
        await axios.delete(`/api/expenses/${expenseId}`);
        toast.success('خرچہ حذف ہو گیا / Expense deleted');
        fetchExpenses();
      } catch (error) {
        toast.error('خرچہ حذف کرنے میں خرابی / Error deleting expense');
      }
    }
  };

  const resetForm = () => {
    setFormData({
      description: '',
      amount: '',
      category: '',
      date: new Date().toISOString().split('T')[0],
      dueDate: '',
      receipt: null
    });
  };

  // Calculate last month's and yesterday's expenses summary
  const getLastMonthExpenses = () => {
    const now = new Date();
    const lastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    const endOfLastMonth = new Date(now.getFullYear(), now.getMonth(), 0);
    
    return expenses.filter(expense => {
      const expenseDate = new Date(expense?.date);
      return expenseDate >= lastMonth && expenseDate < endOfLastMonth;
    });
  };

  const getYesterdayExpenses = () => {
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    yesterday.setHours(0, 0, 0, 0);
    
    return expenses.filter(expense => {
      const expenseDate = new Date(expense?.date);
      return expenseDate.toDateString() === yesterday.toDateString();
    });
  };

  const lastMonthExpenses = getLastMonthExpenses();
  const yesterdayExpenses = getYesterdayExpenses();
  
  // Calculate category totals for last month
  const categoryTotals = lastMonthExpenses.reduce((acc, expense) => {
    const category = expense?.category || 'Uncategorized';
    acc[category] = (acc[category] || 0) + (expense?.amount || 0);
    return acc;
  }, {});

  // Sort categories by amount (largest first)
  const sortedCategories = Object.entries(categoryTotals)
    .sort(([,a], [,b]) => b - a)
    .slice(0, 5); // Top 5 categories

  const filteredExpenses = expenses.filter(expense => {
    // Text search filter
    const matchesSearch = 
      (expense?.description || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      (expense?.category || '').toLowerCase().includes(searchTerm.toLowerCase());
    
    // Month filter
    const matchesMonth = !monthFilter || 
      new Date(expense?.date).toLocaleDateString('en-US', { month: 'long' }) === monthFilter;
    
    // Day filter
    const matchesDay = !dayFilter || 
      new Date(expense?.date).getDate().toString() === dayFilter;
    
    return matchesSearch && matchesMonth && matchesDay;
  });

  const totalExpenses = filteredExpenses.reduce((sum, expense) => sum + (expense?.amount || 0), 0);
  const thisMonthExpenses = filteredExpenses
    .filter(expense => {
      const expenseDate = new Date(expense.date);
      const now = new Date();
      return expenseDate.getMonth() === now.getMonth() && 
             expenseDate.getFullYear() === now.getFullYear();
    })
    .reduce((sum, expense) => sum + (expense?.amount || 0), 0);

  const expensesByCategory = categories.reduce((acc, category) => {
    const categoryTotal = filteredExpenses
      .filter(expense => expense?.category === category)
      .reduce((sum, expense) => sum + (expense?.amount || 0), 0);
    acc[category] = categoryTotal;
    return acc;
  }, {});

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Notifications */}
      {notifications.length > 0 && (
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center">
              <Bell className="h-5 w-5 text-yellow-600 mr-2" />
              <h3 className="text-lg font-medium text-yellow-800">
                ادھی تاریخ کی یاد دہانیاں / Due Date Notifications
              </h3>
            </div>
            <button
              onClick={() => setShowNotifications(!showNotifications)}
              className="text-yellow-600 hover:text-yellow-800"
            >
              {showNotifications ? <X className="h-5 w-5" /> : <Bell className="h-5 w-5" />}
            </button>
          </div>
          
          {showNotifications && (
            <div className="space-y-2">
              {notifications.map((notif) => (
                <div
                  key={notif.id}
                  className={`p-3 rounded-lg border ${
                    notif.type === 'urgent'
                      ? 'bg-red-100 border-red-200 text-red-800'
                      : notif.type === 'warning'
                      ? 'bg-orange-100 border-orange-200 text-orange-800'
                      : 'bg-blue-100 border-blue-200 text-blue-800'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-medium">{notif.message}</p>
                    <span className="text-xs">
                      {notif.daysUntilDue === 0 ? 'آج' : `${notif.daysUntilDue} دن`}
                    </span>
                  </div>
                  <div className="text-xs mt-1">
                    رقم: Rs {notif.expense.amount.toLocaleString()}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 urdu-text">
            {showUrdu ? 'خرچے' : 'Expenses'}
          </h1>
          <p className="text-gray-600">
            {showUrdu ? 'خرچوں کا انتظام / Manage expenses' : 'Manage expenses'}
          </p>
        </div>
        <button
          onClick={() => {
            resetForm();
            setEditingExpense(null);
            setShowModal(true);
          }}
          className="mt-4 sm:mt-0 inline-flex items-center px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors"
        >
          <Plus className="h-5 w-5 mr-2" />
          {showUrdu ? 'نیا خرچہ / Add Expense' : 'Add Expense'}
        </button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">
                {showUrdu ? 'کل خرچے' : 'Total Expenses'}
              </p>
              <p className="text-2xl font-bold text-gray-900">Rs {totalExpenses.toLocaleString()}</p>
            </div>
            <div className="p-3 bg-red-100 rounded-full">
              <TrendingUp className="h-6 w-6 text-red-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">
                {showUrdu ? 'اس مہینے کے خرچے' : "This Month's Expenses"}
              </p>
              <p className="text-2xl font-bold text-gray-900">Rs {thisMonthExpenses.toLocaleString()}</p>
            </div>
            <div className="p-3 bg-orange-100 rounded-full">
              <Calendar className="h-6 w-6 text-orange-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">اوسط خرچہ</p>
              <p className="text-2xl font-bold text-gray-900">
                Rs {filteredExpenses.length > 0 ? Math.round(totalExpenses / filteredExpenses.length).toLocaleString() : 0}
              </p>
            </div>
            <div className="p-3 bg-blue-100 rounded-full">
              <DollarSign className="h-6 w-6 text-blue-600" />
            </div>
          </div>
        </div>
      </div>

      {/* Search and Filter */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
          <input
            type="text"
            placeholder={showUrdu ? 'خرچے تلاش کریں / Search expenses...' : 'Search expenses...'}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
          />
        </div>
        
        <select
          value={monthFilter}
          onChange={(e) => setMonthFilter(e.target.value)}
          className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
        >
          <option value="">تمام مہینے / All Months</option>
          {['January', 'February', 'March', 'April', 'May', 'June', 
            'July', 'August', 'September', 'October', 'November', 'December'].map(month => (
            <option key={month} value={month}>{month}</option>
          ))}
        </select>
        
        <select
          value={dayFilter}
          onChange={(e) => setDayFilter(e.target.value)}
          className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
        >
          <option value="">تمام دن / All Days</option>
          {Array.from({length: 31}, (_, i) => i + 1).map(day => (
            <option key={day} value={day.toString()}>{day}</option>
          ))}
        </select>
        
        <button className="inline-flex items-center px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50">
          <Filter className="h-5 w-5 mr-2" />
          فلٹر / Filter
        </button>
      </div>

      {/* Last Month Expense Summary */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4 urdu-text">پچلے مہینے کا خلاصہ / Last Month Summary</h3>
        
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Yesterday's Expenses */}
          <div>
            <h4 className="text-md font-medium text-gray-700 mb-3 urdu-text">کل کے خرچے / Yesterday's Expenses</h4>
            <div className="space-y-2">
              {yesterdayExpenses.length > 0 ? (
                yesterdayExpenses.slice(0, 3).map((expense, index) => (
                  <div key={expense._id} className="p-3 bg-orange-50 rounded-lg border-l-4 border-orange-400">
                    <div className="flex justify-between items-start">
                      <div>
                        <p className="text-sm font-medium text-gray-800">{expense?.description || 'No description'}</p>
                        <p className="text-xs text-gray-600">{expense?.category || 'No category'}</p>
                      </div>
                      <span className="text-sm font-bold text-orange-600">Rs {(expense?.amount || 0).toLocaleString()}</span>
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-sm text-gray-500">کل کوئی خرچہ نہیں / No expenses yesterday</p>
              )}
              {yesterdayExpenses.length > 3 && (
                <p className="text-xs text-gray-400 mt-2">اور {yesterdayExpenses.length - 3} مزید خرچے... / and {yesterdayExpenses.length - 3} more expenses...</p>
              )}
            </div>
          </div>

          {/* Top Categories */}
          <div>
            <h4 className="text-md font-medium text-gray-700 mb-3 urdu-text">سب سے زیادہ زمرے / Top Categories</h4>
            <div className="space-y-2">
              {sortedCategories.length > 0 ? (
                sortedCategories.map(([category, amount], index) => (
                  <div key={category} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <span className="text-sm font-medium text-gray-700">{category}</span>
                    <span className="text-sm font-bold text-primary-600">Rs {amount.toLocaleString()}</span>
                  </div>
                ))
              ) : (
                <p className="text-sm text-gray-500">پچلے مہینے میں کوئی خرچہ نہیں / No expenses last month</p>
              )}
            </div>
          </div>

          {/* Summary Stats */}
          <div>
            <h4 className="text-md font-medium text-gray-700 mb-3 urdu-text">خلاصہ جات / Summary Stats</h4>
            <div className="space-y-3">
              <div className="flex justify-between p-3 bg-blue-50 rounded-lg">
                <span className="text-sm text-gray-700">کل خرچے / Total</span>
                <span className="text-sm font-bold text-blue-600">Rs {lastMonthExpenses.reduce((sum, e) => sum + (e?.amount || 0), 0).toLocaleString()}</span>
              </div>
              <div className="flex justify-between p-3 bg-green-50 rounded-lg">
                <span className="text-sm text-gray-700">اوسط خرچہ / Average</span>
                <span className="text-sm font-bold text-green-600">
                  Rs {lastMonthExpenses.length > 0 ? Math.round(lastMonthExpenses.reduce((sum, e) => sum + (e?.amount || 0), 0) / lastMonthExpenses.length).toLocaleString() : 0}
                </span>
              </div>
              <div className="flex justify-between p-3 bg-purple-50 rounded-lg">
                <span className="text-sm text-gray-700">کل خرچے / Count</span>
                <span className="text-sm font-bold text-purple-600">{lastMonthExpenses.length}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Expenses by Category */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4 urdu-text">زمرہ کے مطابق خرچے</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {Object.entries(expensesByCategory).map(([category, amount]) => (
            <div key={category} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
              <span className="text-sm font-medium text-gray-700">{category}</span>
              <span className="font-semibold text-gray-900">Rs {amount.toLocaleString()}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Expenses List */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  تاریخ / Date
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  ادھی تاریخ / Due Date
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  تفصیل / Description
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  زمرہ / Category
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  رقم / Amount
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                رسید / Receipt
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  کارروائیاں / Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredExpenses.map((expense) => (
                <tr key={expense._id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {new Date(expense?.date || new Date()).toLocaleDateString('ur-PK')}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm">
                    {expense?.dueDate ? (
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                        new Date(expense.dueDate) < new Date() 
                          ? 'bg-red-100 text-red-800' 
                          : new Date(expense.dueDate).toDateString() === new Date().toDateString()
                          ? 'bg-yellow-100 text-yellow-800'
                          : 'bg-green-100 text-green-800'
                      }`}>
                        {new Date(expense.dueDate).toLocaleDateString('ur-PK')}
                        {new Date(expense.dueDate) < new Date() && ' ⚠️'}
                      </span>
                    ) : (
                      <span className="text-gray-400">-</span>
                    )}
                  </td>
                  <td className="px-6 py-4">
                    <div className="text-sm font-medium text-gray-900">
                      {expense?.description || 'No description'}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
                      {expense?.category || 'No category'}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-red-600">
                    Rs {(expense?.amount || 0).toLocaleString()}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    {expense.receipt ? (
                      <a
                        href={`http://localhost:5000${expense.receipt}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-blue-600 hover:text-blue-900 inline-flex items-center"
                      >
                        <Receipt className="h-4 w-4 mr-1" />
                        View
                      </a>
                    ) : (
                      <span className="text-gray-400">No receipt</span>
                    )}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    <div className="flex space-x-2">
                      <button
                        onClick={() => handleEdit(expense)}
                        className="text-blue-600 hover:text-blue-900"
                        title="ایڈٹ کریں / Edit"
                      >
                        <Edit className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(expense._id)}
                        className="text-red-600 hover:text-red-900"
                        title="حذف کریں / Delete"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        
        {filteredExpenses.length === 0 && (
          <div className="text-center py-12">
            <Receipt className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">کوئی خرچہ نہیں ملا</h3>
            <p className="text-gray-500">ابھی تک کوئی خرچہ درج نہیں کیا گیا / No expenses recorded yet</p>
          </div>
        )}
      </div>

      {/* Add/Edit Expense Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 overflow-y-auto">
          <div className="flex items-center justify-center min-h-screen px-4 pt-4 pb-20 text-center sm:p-0">
            <div className="fixed inset-0 transition-opacity" onClick={() => setShowModal(false)}>
              <div className="absolute inset-0 bg-gray-500 opacity-75"></div>
            </div>

            <div className="relative inline-block align-bottom bg-white rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-lg sm:w-full">
              <form onSubmit={handleSubmit}>
                <div className="bg-white px-4 pt-5 pb-4 sm:p-6 sm:pb-4">
                  <h3 className="text-lg font-medium text-gray-900 mb-4 urdu-text">
                    {editingExpense ? 'خرچہ اپ ڈیٹ کریں' : 'نیا خرچہ شامل کریں'}
                  </h3>
                  
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        تفصیل / Description
                      </label>
                      <input
                        type="text"
                        required
                        value={formData.description}
                        onChange={(e) => setFormData({...formData, description: e.target.value})}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                        placeholder="خرچے کی تفصیل / Expense description"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        زمرہ / Category
                      </label>
                      <select
                        required
                        value={formData.category}
                        onChange={(e) => handleCategoryChange(e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                      >
                        <option value="">زمرہ سلیکٹ کریں / Select category</option>
                        {categories.map((category) => (
                          <option key={category} value={category}>{category}</option>
                        ))}
                        <option value="دوسرے خرچے / Other Expenses">دوسرے خرچے / Other Expenses</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        رقم (Rs) / Amount
                      </label>
                      <input
                        type="number"
                        step="0.01"
                        required
                        min="0"
                        value={formData.amount}
                        onChange={(e) => setFormData({...formData, amount: e.target.value})}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        تاریخ / Date
                      </label>
                      <input
                        type="date"
                        required
                        value={formData.date}
                        onChange={(e) => setFormData({...formData, date: e.target.value})}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        ادھی تاریخ / Due Date (Optional)
                      </label>
                      <input
                        type="date"
                        value={formData.dueDate}
                        onChange={(e) => setFormData({...formData, dueDate: e.target.value})}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                      />
                      <p className="text-xs text-gray-500 mt-1">
                        ادھی تاریخ کیلیں ادھی تاریخ / Enter due date for payment deadline
                      </p>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        رسید / Receipt (Optional)
                      </label>
                      {editingExpense && editingExpense.receipt && (
                        <div className="mb-3">
                          <p className="text-sm text-gray-600 mb-2">موجودہ رسید / Current Receipt:</p>
                          {editingExpense.receipt.match(/\.(jpg|jpeg|png|gif)$/i) ? (
                            <div className="mb-2">
                              <img
                                src={`http://localhost:5000${editingExpense.receipt}`}
                                alt="Current receipt"
                                className="h-32 w-auto object-cover rounded-lg border border-gray-300"
                              />
                            </div>
                          ) : null}
                          <div className="flex space-x-2">
                            <a
                              href={`http://localhost:5000${editingExpense.receipt}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center px-3 py-2 border border-gray-300 rounded-lg text-sm text-blue-600 hover:text-blue-900 hover:bg-blue-50"
                            >
                              <Receipt className="h-4 w-4 mr-2" />
                              موجودہ رسید دیکھیں / View Current Receipt
                            </a>
                          </div>
                        </div>
                      )}
                      <input
                        type="file"
                        accept="image/*,.pdf"
                        onChange={(e) => setFormData({...formData, receipt: e.target.files[0]})}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                      />
                      <p className="text-xs text-gray-500 mt-1">
                        تصویر یا پیڈیف فائل اپ لوڈ کریں / Upload image or PDF file
                      </p>
                    </div>
                  </div>
                </div>

                <div className="bg-gray-50 px-4 py-3 sm:px-6 sm:flex sm:flex-row-reverse">
                  <button
                    type="submit"
                    className="w-full inline-flex justify-center rounded-lg border border-transparent shadow-sm px-4 py-2 bg-primary-600 text-base font-medium text-white hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 sm:ml-3 sm:w-auto sm:text-sm"
                  >
                    {editingExpense ? 'اپ ڈیٹ کریں / Update' : 'شامل کریں / Add'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowModal(false)}
                    className="mt-3 w-full inline-flex justify-center rounded-lg border border-gray-300 shadow-sm px-4 py-2 bg-white text-base font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 sm:mt-0 sm:ml-3 sm:w-auto sm:text-sm"
                  >
                    کینسل / Cancel
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Expenses;
