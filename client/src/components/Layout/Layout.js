import React, { useState } from 'react';
import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { useLanguage } from '../../contexts/LanguageContext';
import {
  Menu,
  X,
  Home,
  Package,
  ShoppingCart,
  Calendar,
  DollarSign,
  TrendingUp,
  Settings,
  LogOut,
  Store,
  ChevronDown,
  User,
  BarChart3,
  Building,
  FileText
} from 'lucide-react';

const Layout = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);
  const { user, logout } = useAuth();
  const { showUrdu, toggleLanguage } = useLanguage();
  const navigate = useNavigate();
  const location = useLocation();

  // Base menu items for all business types
  const baseMenuItems = [
    { path: '/dashboard', icon: Home, label: showUrdu ? 'ڈیش بورڈ' : 'Dashboard', labelEn: showUrdu ? 'ڈیش بورڈ' : 'Dashboard' },
    { path: '/reports', icon: FileText, label: showUrdu ? 'رپورٹس' : 'Reports', labelEn: showUrdu ? 'رپورٹس' : 'Reports' },
    { path: '/analytics', icon: TrendingUp, label: showUrdu ? 'تجزیہ' : 'Analytics', labelEn: showUrdu ? 'تجزیہ' : 'Analytics' },
    { path: '/settings', icon: Settings, label: showUrdu ? 'سیٹنگس' : 'Settings', labelEn: showUrdu ? 'سیٹنگس' : 'Settings' },
  ];

  // Service business specific items
  const serviceMenuItems = [
    { path: '/services', icon: Calendar, label: showUrdu ? 'سروسز' : 'Services', labelEn: showUrdu ? 'سروسز' : 'Services' },
    { path: '/appointments', icon: Calendar, label: showUrdu ? 'اپائنٹمنٹس' : 'Appointments', labelEn: showUrdu ? 'اپائنٹمنٹس' : 'Appointments' }
  ];

  // Retail business specific items
  const retailMenuItems = [
    { path: '/products', icon: Package, label: showUrdu ? 'پروڈکٹس' : 'Products', labelEn: showUrdu ? 'پروڈکٹس' : 'Products' },
    { path: '/sales', icon: ShoppingCart, label: showUrdu ? 'فروخت' : 'Sales', labelEn: showUrdu ? 'فروخت' : 'Sales' },
    { path: '/expenses', icon: DollarSign, label: showUrdu ? 'خرچے' : 'Expenses', labelEn: showUrdu ? 'خرچے' : 'Expenses' }
  ];

  // Build menu based on business type
  let menuItems = [...baseMenuItems];
  
  if (user?.businessType === 'service') {
    // Service business only - add ONLY service items
    menuItems.splice(1, 0, ...serviceMenuItems);
  } else if (user?.businessType === 'retail') {
    // Retail business only - add ONLY retail items
    menuItems.splice(1, 0, ...retailMenuItems);
  } else if (user?.businessType === 'both') {
    // Both business types - add ALL items
    menuItems.splice(1, 0, ...retailMenuItems, ...serviceMenuItems);
  } else {
    // Default to retail if no business type specified
    menuItems.splice(1, 0, ...retailMenuItems);
  }

  // Ensure menuItems is always a flat array and filter out any invalid items
  const flatMenuItems = Array.isArray(menuItems) ? menuItems.flat().filter(item => 
    item && typeof item === 'object' && item.path && item.label
  ) : [];

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const isActive = (path) => location.pathname === path;

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* Sidebar */}
      <div className={`fixed inset-y-0 left-0 z-50 w-64 bg-white shadow-lg transform transition-transform duration-300 ease-in-out lg:translate-x-0 lg:static lg:inset-0 ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="flex items-center justify-between h-16 px-4 border-b border-gray-200">
          <div className="flex items-center">
            <Store className="h-8 w-8 text-primary-600" />
            <div className="ml-3">
              <h1 className="text-lg font-bold text-gray-900 urdu-text">بزنس مینجمنٹ</h1>
              <p className="text-xs text-gray-500">Business Management</p>
            </div>
          </div>
          <button
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden p-1 rounded-md text-gray-400 hover:text-gray-600"
          >
            <X className="h-6 w-6" />
          </button>
        </div>

        <nav className="mt-8 px-4">
          <div className="space-y-2">
            {flatMenuItems.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.path}
                  onClick={() => {
                    navigate(item.path);
                    setSidebarOpen(false);
                  }}
                  className={`w-full flex items-center px-4 py-3 text-sm font-medium rounded-lg transition-colors duration-150 ${
                    isActive(item.path)
                      ? 'bg-primary-50 text-primary-700 border-r-2 border-primary-600'
                      : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                  }`}
                >
                  {Icon && <Icon className="h-5 w-5 mr-3" />}
                  <div className="text-left">
                    <div className="font-medium">{item.label}</div>
                    <div className="text-xs text-gray-500">{item.labelEn}</div>
                  </div>
                </button>
              );
            })}
          </div>
        </nav>

        <div className="absolute bottom-0 left-0 right-0 p-4 border-t border-gray-200">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <div className="h-8 w-8 bg-primary-600 rounded-full flex items-center justify-center">
                <User className="h-4 w-4 text-white" />
              </div>
            </div>
            <div className="ml-3 flex-1">
              <p className="text-sm font-medium text-gray-900">{user?.name}</p>
              <p className="text-xs text-gray-500">{user?.businessName}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col lg:ml-0">
        {/* Top Header */}
        <header className="bg-white shadow-sm border-b border-gray-200">
          <div className="px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between h-16">
              <div className="flex items-center">
                <button
                  onClick={() => setSidebarOpen(true)}
                  className="lg:hidden p-1 rounded-md text-gray-400 hover:text-gray-600"
                >
                  <Menu className="h-6 w-6" />
                </button>
                <h2 className="ml-4 text-xl font-semibold text-gray-900">
                  {menuItems.find(item => isActive(item.path))?.label || 'ڈیش بورڈ'}
                </h2>
              </div>

              <div className="flex items-center space-x-4">
                {/* Language Toggle */}
                <button
                  onClick={toggleLanguage}
                  className="inline-flex items-center px-3 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors"
                  title="Toggle Language / زبان تبدیل کریں"
                >
                  <span className="text-sm font-medium">
                    {showUrdu ? 'EN' : 'اردو'}
                  </span>
                </button>
                <div className="relative">
                  <button
                    onClick={() => setProfileDropdownOpen(!profileDropdownOpen)}
                    className="flex items-center space-x-3 p-2 rounded-lg hover:bg-gray-50 transition-colors"
                  >
                    <div className="h-8 w-8 bg-primary-600 rounded-full flex items-center justify-center">
                      <User className="h-4 w-4 text-white" />
                    </div>
                    <ChevronDown className="h-4 w-4 text-gray-400" />
                  </button>

                  {profileDropdownOpen && (
                    <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg border border-gray-200 py-1 z-50">
                      <div className="px-4 py-2 border-b border-gray-200">
                        <p className="text-sm font-medium text-gray-900">{user?.name}</p>
                        <p className="text-xs text-gray-500">{user?.email}</p>
                      </div>
                      <button
                        onClick={() => {
                          navigate('/settings');
                          setProfileDropdownOpen(false);
                        }}
                        className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 flex items-center"
                      >
                        <Settings className="h-4 w-4 mr-2" />
                        سیٹنگس / Settings
                      </button>
                      <button
                        onClick={handleLogout}
                        className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50 flex items-center"
                      >
                        <LogOut className="h-4 w-4 mr-2" />
                        لاگ آؤٹ / Logout
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </header>

        {/* Main Content Area */}
        <main className="flex-1 overflow-auto">
          <div className="px-4 sm:px-6 lg:px-8 py-8">
            <Outlet />
          </div>
        </main>
      </div>

      {/* Mobile sidebar overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-gray-600 bg-opacity-75 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}
    </div>
  );
};

export default Layout;
