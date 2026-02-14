import React, { useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { useLanguage } from '../../contexts/LanguageContext';
import toast from 'react-hot-toast';
import {
  User,
  Building,
  Phone,
  MapPin,
  CreditCard,
  Smartphone,
  QrCode,
  Save,
  Download,
  Upload,
  Shield,
  Bell,
  Globe,
  Database
} from 'lucide-react';

const Settings = () => {
  const { user, updateUser } = useAuth();
  const { showUrdu, toggleLanguage } = useLanguage();
  const [activeTab, setActiveTab] = useState('profile');
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: user?.name || '',
    email: user?.email || '',
    businessName: user?.businessName || '',
    businessType: user?.businessType || 'retail',
    phone: user?.phone || '',
    address: user?.address || '',
    jazzCashNumber: user?.jazzCashNumber || '',
    easyPaisaNumber: user?.easyPaisaNumber || '',
    bankAccount: user?.bankAccount || ''
  });

  const tabs = [
    { id: 'profile', label: 'پروفائل', labelEn: 'Profile', icon: User },
    { id: 'business', label: 'کاروبار', labelEn: 'Business', icon: Building },
    { id: 'payment', label: 'ادائیگی', labelEn: 'Payment', icon: CreditCard },
    { id: 'backup', label: 'بیک اپ', labelEn: 'Backup', icon: Database },
  ];

  const handleInputChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    
    try {
      await updateUser(formData);
      toast.success('سیٹنگز محفوظ ہو گئیں / Settings saved');
    } catch (error) {
      toast.error('سیٹنگز محفوظ کرنے میں خرابی / Error saving settings');
    } finally {
      setLoading(false);
    }
  };

  const generateQRCode = async (type) => {
    try {
      const response = await fetch('/api/qrcode', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({
          type,
          number: type === 'jazzcash' ? formData.jazzCashNumber : 
                  type === 'easypaisa' ? formData.easyPaisaNumber : 
                  formData.bankAccount
        })
      });
      
      const data = await response.json();
      
      if (data.qrCode) {
        const link = document.createElement('a');
        link.download = `${type}-qr-code.png`;
        link.href = data.qrCode;
        link.click();
        toast.success('QR کوڈ ڈاؤن لوڈ ہو گیا / QR code downloaded');
      }
    } catch (error) {
      toast.error('QR کوڈ بنانے میں خرابی / Error generating QR code');
    }
  };

  const exportData = async () => {
    try {
      const response = await fetch('/api/export/data', {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });
      
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `business-data-${new Date().toISOString().split('T')[0]}.json`;
      link.click();
      window.URL.revokeObjectURL(url);
      
      toast.success('ڈیٹا ایکسپورٹ ہو گیا / Data exported');
    } catch (error) {
      toast.error('ڈیٹا ایکسپورٹ کرنے میں خرابی / Error exporting data');
    }
  };

  const renderProfileTab = () => (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-medium text-gray-900 mb-4 urdu-text">ذاتی معلومات</h3>
        <p className="text-sm text-gray-600 mb-6">Personal Information</p>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              نام / Name
            </label>
            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleInputChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              ای میل / Email
            </label>
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleInputChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              فون نمبر / Phone Number
            </label>
            <input
              type="tel"
              name="phone"
              value={formData.phone}
              onChange={handleInputChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              پتہ / Address
            </label>
            <textarea
              name="address"
              rows="3"
              value={formData.address}
              onChange={handleInputChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
            />
          </div>
        </div>
      </div>
    </div>
  );

  const renderBusinessTab = () => (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-medium text-gray-900 mb-4 urdu-text">کاروباری معلومات</h3>
        <p className="text-sm text-gray-600 mb-6">Business Information</p>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              کاروبار کا نام / Business Name
            </label>
            <input
              type="text"
              name="businessName"
              value={formData.businessName}
              onChange={handleInputChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              کاروبار کی قسم / Business Type
            </label>
            <select
              name="businessType"
              value={formData.businessType}
              onChange={handleInputChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
            >
              <option value="retail">ریٹیل / Retail</option>
              <option value="service">سروس / Service</option>
              <option value="both">دونوں / Both</option>
            </select>
          </div>
        </div>
      </div>
    </div>
  );

  const renderPaymentTab = () => (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-medium text-gray-900 mb-4 urdu-text">ادائیگی کے طریقے</h3>
        <p className="text-sm text-gray-600 mb-6">Payment Methods</p>
        
        <div className="space-y-6">
          <div className="bg-green-50 rounded-lg p-6 border border-green-200">
            <div className="flex items-center mb-4">
              <Smartphone className="h-6 w-6 text-green-600 mr-3" />
              <h4 className="font-medium text-gray-900">جاز کیش / JazzCash</h4>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  جاز کیش نمبر / JazzCash Number
                </label>
                <input
                  type="tel"
                  name="jazzCashNumber"
                  value={formData.jazzCashNumber}
                  onChange={handleInputChange}
                  placeholder="0300-1234567"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                />
              </div>
              <div className="flex items-end">
                <button
                  onClick={() => generateQRCode('jazzcash')}
                  disabled={!formData.jazzCashNumber}
                  className="inline-flex items-center px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <QrCode className="h-4 w-4 mr-2" />
                  QR کوڈ بنائیں
                </button>
              </div>
            </div>
          </div>

          <div className="bg-blue-50 rounded-lg p-6 border border-blue-200">
            <div className="flex items-center mb-4">
              <Smartphone className="h-6 w-6 text-blue-600 mr-3" />
              <h4 className="font-medium text-gray-900">ایزی پیسا / EasyPaisa</h4>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  ایزی پیسا نمبر / EasyPaisa Number
                </label>
                <input
                  type="tel"
                  name="easyPaisaNumber"
                  value={formData.easyPaisaNumber}
                  onChange={handleInputChange}
                  placeholder="0345-1234567"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                />
              </div>
              <div className="flex items-end">
                <button
                  onClick={() => generateQRCode('easypaisa')}
                  disabled={!formData.easyPaisaNumber}
                  className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <QrCode className="h-4 w-4 mr-2" />
                  QR کوڈ بنائیں
                </button>
              </div>
            </div>
          </div>

          <div className="bg-purple-50 rounded-lg p-6 border border-purple-200">
            <div className="flex items-center mb-4">
              <Building className="h-6 w-6 text-purple-600 mr-3" />
              <h4 className="font-medium text-gray-900">بینک اکاؤنٹ / Bank Account</h4>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  بینک اکاؤنٹ نمبر / Bank Account Number
                </label>
                <input
                  type="text"
                  name="bankAccount"
                  value={formData.bankAccount}
                  onChange={handleInputChange}
                  placeholder="1234-5678-9012-3456"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                />
              </div>
              <div className="flex items-end">
                <button
                  onClick={() => generateQRCode('bank')}
                  disabled={!formData.bankAccount}
                  className="inline-flex items-center px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <QrCode className="h-4 w-4 mr-2" />
                  QR کوڈ بنائیں
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  const renderBackupTab = () => (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-medium text-gray-900 mb-4 urdu-text">ڈیٹا بیک اپ اور ریسیورری</h3>
        <p className="text-sm text-gray-600 mb-6">Data Backup & Recovery</p>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <div className="flex items-center mb-4">
              <Download className="h-6 w-6 text-blue-600 mr-3" />
              <h4 className="font-medium text-gray-900">ڈیٹا ایکسپورٹ کریں</h4>
            </div>
            <p className="text-sm text-gray-600 mb-4">
              اپنے تمام کاروباری ڈیٹا کو ایکسپورٹ کریں
            </p>
            <button
              onClick={exportData}
              className="w-full inline-flex items-center justify-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
            >
              <Download className="h-4 w-4 mr-2" />
              ڈیٹا ڈاؤن لوڈ کریں
            </button>
          </div>

          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <div className="flex items-center mb-4">
              <Upload className="h-6 w-6 text-green-600 mr-3" />
              <h4 className="font-medium text-gray-900">ڈیٹا درآمد کریں</h4>
            </div>
            <p className="text-sm text-gray-600 mb-4">
              پہلے سے محفوظ کردہ ڈیٹا کو بحالب کریں
            </p>
            <button
              className="w-full inline-flex items-center justify-center px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
            >
              <Upload className="h-4 w-4 mr-2" />
              ڈیٹا اپ لوڈ کریں
            </button>
          </div>
        </div>

        <div className="mt-6 bg-yellow-50 rounded-lg border border-yellow-200 p-6">
          <div className="flex items-center mb-4">
            <Shield className="h-6 w-6 text-yellow-600 mr-3" />
            <h4 className="font-medium text-gray-900">آٹومیٹک بیک اپ</h4>
          </div>
          <p className="text-sm text-gray-600 mb-4">
            ہفتہ وار آٹومیٹک بیک اپ فعال کریں تاکہ آپ کا ڈیٹا ہمیشہ محفوظ رہے
          </p>
          <div className="flex items-center">
            <input
              type="checkbox"
              id="autoBackup"
              className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
            />
            <label htmlFor="autoBackup" className="ml-2 text-sm text-gray-700">
              ہفتہ وار آٹومیٹک بیک اپ فعال کریں
            </label>
          </div>
        </div>
      </div>
    </div>
  );

  const renderTabContent = () => {
    switch (activeTab) {
      case 'profile':
        return renderProfileTab();
      case 'business':
        return renderBusinessTab();
      case 'payment':
        return renderPaymentTab();
      case 'backup':
        return renderBackupTab();
      default:
        return renderProfileTab();
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900 urdu-text">
          {showUrdu ? 'سیٹنگس' : 'Settings'}
        </h1>
        <p className="text-gray-600">
          {showUrdu ? 'آپ کی سیٹنگس اور ترجیحات / Your settings and preferences' : 'Your settings and preferences'}
        </p>
      </div>

      <div className="flex flex-col lg:flex-row gap-6">
        {/* Sidebar */}
        <div className="lg:w-64">
          <nav className="space-y-1">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`w-full flex items-center px-4 py-3 text-sm font-medium rounded-lg transition-colors ${
                    activeTab === tab.id
                      ? 'bg-primary-50 text-primary-700 border-r-2 border-primary-600'
                      : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                  }`}
                >
                  <Icon className="h-5 w-5 mr-3" />
                  <div className="text-left">
                    <div className="font-medium">{tab.label}</div>
                    <div className="text-xs text-gray-500">{tab.labelEn}</div>
                  </div>
                </button>
              );
            })}
          </nav>
        </div>

        {/* Main Content */}
        <div className="flex-1">
          <div className="bg-white rounded-lg shadow-sm border border-gray-200">
            <div className="p-6">
              {renderTabContent()}
              
              {activeTab !== 'backup' && (
                <div className="mt-8 pt-6 border-t border-gray-200">
                  <button
                    onClick={handleSubmit}
                    disabled={loading}
                    className="inline-flex items-center px-6 py-3 bg-primary-600 text-white rounded-lg hover:bg-primary-700 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <Save className="h-4 w-4 mr-2" />
                    {loading ? 'محفوظ ہو رہا ہے...' : 'محفوظ کریں / Save'}
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Settings;
