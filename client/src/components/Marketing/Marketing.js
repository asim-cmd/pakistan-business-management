import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../../contexts/AuthContext';
import { useLanguage } from '../../contexts/LanguageContext';
import {
  Megaphone,
  Users,
  TrendingUp,
  Calendar,
  Target,
  DollarSign,
  Share2,
  Mail,
  MessageSquare,
  Bell,
  Zap,
  Award,
  BarChart3,
  Globe,
  Smartphone,
  Camera,
  FileText,
  Star,
  Heart,
  ShoppingCart,
  Tag,
  Clock,
  CheckCircle
} from 'lucide-react';

const Marketing = () => {
  const { user } = useAuth();
  const { showUrdu } = useLanguage();
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('campaigns');
  const [marketingData, setMarketingData] = useState({
    campaigns: [],
    socialMedia: [],
    promotions: [],
    customerEngagement: {},
    performance: {}
  });

  useEffect(() => {
    fetchMarketingData();
  }, []);

  const fetchMarketingData = async () => {
    try {
      // Simulate fetching marketing data
      const mockData = {
        campaigns: [
          {
            id: 1,
            name: showUrdu ? 'رمضان خصوصی آفر' : 'Ramadan Special Offer',
            type: 'discount',
            status: 'active',
            startDate: '2024-03-10',
            endDate: '2024-04-10',
            budget: 5000,
            spent: 3200,
            reach: 2500,
            engagement: 180,
            conversions: 45,
            roi: '+125%'
          },
          {
            id: 2,
            name: showUrdu ? 'نئی سال آفر' : 'New Year Sale',
            type: 'promotion',
            status: 'scheduled',
            startDate: '2024-12-25',
            endDate: '2025-01-10',
            budget: 8000,
            spent: 0,
            reach: 0,
            engagement: 0,
            conversions: 0,
            roi: '0%'
          }
        ],
        socialMedia: [
          {
            platform: 'Facebook',
            followers: 1250,
            engagement: 85,
            posts: 24,
            reach: 3500,
            growth: '+12%'
          },
          {
            platform: 'Instagram',
            followers: 890,
            engagement: 92,
            posts: 18,
            reach: 2100,
            growth: '+18%'
          },
          {
            platform: 'WhatsApp',
            contacts: 450,
            messages: 156,
            broadcasts: 8,
            reach: 420,
            growth: '+8%'
          }
        ],
        promotions: [
          {
            id: 1,
            title: showUrdu ? 'ہفتہ ڈیل' : 'Weekly Deal',
            description: showUrdu ? 'ہر ہفتہ 20% ڈسکاؤنٹ' : '20% discount every Friday',
            type: 'discount',
            discount: 20,
            validUntil: '2024-12-31',
            usage: 45,
            status: 'active'
          },
          {
            id: 2,
            title: showUrdu ? 'کلائنٹ وفاداری' : 'Loyalty Program',
            description: showUrdu ? '5 خریدوں پر 1 مفت' : 'Buy 5 get 1 free',
            type: 'loyalty',
            discount: 'Free item',
            validUntil: '2025-06-30',
            usage: 23,
            status: 'active'
          }
        ],
        customerEngagement: {
          totalCustomers: 156,
          activeCustomers: 89,
          newCustomers: 12,
          returningCustomers: 67,
          averageRating: 4.6,
          reviews: 45,
          satisfaction: 92
        },
        performance: {
          totalReach: 6020,
          totalEngagement: 177,
          totalConversions: 45,
          totalRevenue: 125000,
          averageROi: '+85%',
          bestChannel: 'Facebook',
          bestCampaign: 'Ramadan Special Offer'
        }
      };
      
      setMarketingData(mockData);
    } catch (error) {
      console.error('Error fetching marketing data:', error);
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

  const getStatusColor = (status) => {
    switch (status) {
      case 'active': return 'bg-green-100 text-green-800';
      case 'scheduled': return 'bg-blue-100 text-blue-800';
      case 'completed': return 'bg-gray-100 text-gray-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getPerformanceColor = (value) => {
    if (value >= 80) return 'text-green-600';
    if (value >= 60) return 'text-yellow-600';
    return 'text-red-600';
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 urdu-text">
            {showUrdu ? 'مارکیٹنگ' : 'Marketing'}
          </h1>
          <p className="text-gray-600">
            {showUrdu ? 'مارکیٹنگ مہمات اور کارکردگی / Marketing campaigns and performance' : 'Marketing campaigns and performance'}
          </p>
        </div>
        <button className="mt-4 sm:mt-0 bg-primary-600 text-white px-4 py-2 rounded-lg hover:bg-primary-700 transition-colors flex items-center">
          <Megaphone className="h-5 w-5 mr-2" />
          {showUrdu ? 'نئی مہم شروع کریں / New Campaign' : 'New Campaign'}
        </button>
      </div>

      {/* Tabs */}
      <div className="border-b border-gray-200">
        <nav className="-mb-px flex space-x-8">
          {['campaigns', 'social', 'promotions', 'analytics'].map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`py-2 px-1 border-b-2 font-medium text-sm ${
                activeTab === tab
                  ? 'border-primary-500 text-primary-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              {tab === 'campaigns' && (showUrdu ? 'مہمات' : 'Campaigns')}
              {tab === 'social' && (showUrdu ? 'سوشل میڈیا' : 'Social Media')}
              {tab === 'promotions' && (showUrdu ? 'پروموشنز' : 'Promotions')}
              {tab === 'analytics' && (showUrdu ? 'تجزیہ' : 'Analytics')}
            </button>
          ))}
        </nav>
      </div>

      {/* Campaigns Tab */}
      {activeTab === 'campaigns' && (
        <div className="space-y-6">
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4 urdu-text">
              {showUrdu ? 'فعال مہمات / Active Campaigns' : 'Active Campaigns'}
            </h2>
            <div className="space-y-4">
              {marketingData.campaigns.map((campaign) => (
                <div key={campaign.id} className="border border-gray-200 rounded-lg p-4">
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <h3 className="font-medium text-gray-900">{campaign.name}</h3>
                      <p className="text-sm text-gray-600">
                        {showUrdu ? 'قسم' : 'Type'}: {campaign.type}
                      </p>
                    </div>
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(campaign.status)}`}>
                      {campaign.status === 'active' && (showUrdu ? 'فعال' : 'Active')}
                      {campaign.status === 'scheduled' && (showUrdu ? 'شیڈولڈ' : 'Scheduled')}
                      {campaign.status === 'completed' && (showUrdu ? 'مکمل' : 'Completed')}
                    </span>
                  </div>
                  
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div>
                      <p className="text-sm text-gray-600">{showUrdu ? 'بجٹ' : 'Budget'}</p>
                      <p className="font-medium">Rs {campaign.budget.toLocaleString()}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">{showUrdu ? 'خرچ' : 'Spent'}</p>
                      <p className="font-medium">Rs {campaign.spent.toLocaleString()}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">{showUrdu ? 'رسائی' : 'Reach'}</p>
                      <p className="font-medium">{campaign.reach.toLocaleString()}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">{showUrdu ? 'ROI' : 'ROI'}</p>
                      <p className="font-medium text-green-600">{campaign.roi}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Social Media Tab */}
      {activeTab === 'social' && (
        <div className="space-y-6">
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4 urdu-text">
              {showUrdu ? 'سوشل میڈیا کارکردگی / Social Media Performance' : 'Social Media Performance'}
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {marketingData.socialMedia.map((social, index) => (
                <div key={index} className="border border-gray-200 rounded-lg p-4">
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="font-medium text-gray-900">{social.platform}</h3>
                    <span className={`text-sm font-medium ${social.growth.startsWith('+') ? 'text-green-600' : 'text-red-600'}`}>
                      {social.growth}
                    </span>
                  </div>
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span className="text-sm text-gray-600">{showUrdu ? 'فالوررز' : 'Followers'}</span>
                      <span className="font-medium">{social.followers.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm text-gray-600">{showUrdu ? 'انگیجمنٹ' : 'Engagement'}</span>
                      <span className="font-medium">{social.engagement}%</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm text-gray-600">{showUrdu ? 'پوسٹس' : 'Posts'}</span>
                      <span className="font-medium">{social.posts}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm text-gray-600">{showUrdu ? 'رسائی' : 'Reach'}</span>
                      <span className="font-medium">{social.reach.toLocaleString()}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Promotions Tab */}
      {activeTab === 'promotions' && (
        <div className="space-y-6">
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4 urdu-text">
              {showUrdu ? 'فعال پروموشنز / Active Promotions' : 'Active Promotions'}
            </h2>
            <div className="space-y-4">
              {marketingData.promotions.map((promo) => (
                <div key={promo.id} className="border border-gray-200 rounded-lg p-4">
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <h3 className="font-medium text-gray-900">{promo.title}</h3>
                      <p className="text-sm text-gray-600">{promo.description}</p>
                    </div>
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(promo.status)}`}>
                      {promo.status === 'active' && (showUrdu ? 'فعال' : 'Active')}
                    </span>
                  </div>
                  
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div>
                      <p className="text-sm text-gray-600">{showUrdu ? 'قسم' : 'Type'}</p>
                      <p className="font-medium">{promo.type}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">{showUrdu ? 'ڈسکاؤنٹ' : 'Discount'}</p>
                      <p className="font-medium">{promo.discount}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">{showUrdu ? 'استعمال' : 'Usage'}</p>
                      <p className="font-medium">{promo.usage} {showUrdu ? 'بار' : 'times'}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">{showUrdu ? 'تک' : 'Valid Until'}</p>
                      <p className="font-medium">{promo.validUntil}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Analytics Tab */}
      {activeTab === 'analytics' && (
        <div className="space-y-6">
          {/* Customer Engagement */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4 urdu-text">
              {showUrdu ? 'کلائنٹ انگیجمنٹ / Customer Engagement' : 'Customer Engagement'}
            </h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="text-center">
                <div className="p-3 bg-blue-50 rounded-lg">
                  <Users className="h-8 w-8 mx-auto mb-2 text-blue-600" />
                  <p className="text-2xl font-bold text-gray-900">
                    {marketingData.customerEngagement.totalCustomers}
                  </p>
                  <p className="text-sm text-gray-600">{showUrdu ? 'کل کلائنٹس' : 'Total Customers'}</p>
                </div>
              </div>
              <div className="text-center">
                <div className="p-3 bg-green-50 rounded-lg">
                  <CheckCircle className="h-8 w-8 mx-auto mb-2 text-green-600" />
                  <p className="text-2xl font-bold text-gray-900">
                    {marketingData.customerEngagement.activeCustomers}
                  </p>
                  <p className="text-sm text-gray-600">{showUrdu ? 'فعال کلائنٹس' : 'Active Customers'}</p>
                </div>
              </div>
              <div className="text-center">
                <div className="p-3 bg-purple-50 rounded-lg">
                  <Star className="h-8 w-8 mx-auto mb-2 text-purple-600" />
                  <p className="text-2xl font-bold text-gray-900">
                    {marketingData.customerEngagement.averageRating}
                  </p>
                  <p className="text-sm text-gray-600">{showUrdu ? 'اوسط ریٹنگ' : 'Average Rating'}</p>
                </div>
              </div>
              <div className="text-center">
                <div className="p-3 bg-orange-50 rounded-lg">
                  <Heart className="h-8 w-8 mx-auto mb-2 text-orange-600" />
                  <p className="text-2xl font-bold text-gray-900">
                    {marketingData.customerEngagement.satisfaction}%
                  </p>
                  <p className="text-sm text-gray-600">{showUrdu ? 'اطمینان' : 'Satisfaction'}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Performance Overview */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4 urdu-text">
              {showUrdu ? 'کارکردگی کا خلاصہ / Performance Overview' : 'Performance Overview'}
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <h3 className="text-sm font-medium text-gray-700 mb-3 urdu-text">
                  {showUrdu ? 'مجموعی کارکردگی / Overall Performance' : 'Overall Performance'}
                </h3>
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-600">{showUrdu ? 'کل رسائی' : 'Total Reach'}</span>
                    <span className="font-medium">{marketingData.performance.totalReach.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-600">{showUrdu ? 'کل انگیجمنٹ' : 'Total Engagement'}</span>
                    <span className="font-medium">{marketingData.performance.totalEngagement}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-600">{showUrdu ? 'تبدیلیاں' : 'Conversions'}</span>
                    <span className="font-medium">{marketingData.performance.totalConversions}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-600">{showUrdu ? 'آمدنی' : 'Revenue'}</span>
                    <span className="font-medium text-green-600">Rs {marketingData.performance.totalRevenue.toLocaleString()}</span>
                  </div>
                </div>
              </div>
              
              <div>
                <h3 className="text-sm font-medium text-gray-700 mb-3 urdu-text">
                  {showUrdu ? 'بہترین کارکردگی / Top Performance' : 'Top Performance'}
                </h3>
                <div className="space-y-3">
                  <div className="p-3 bg-green-50 rounded-lg">
                    <p className="text-sm text-gray-600 mb-1">{showUrdu ? 'بہترین چینل' : 'Best Channel'}</p>
                    <p className="font-medium text-green-800">{marketingData.performance.bestChannel}</p>
                  </div>
                  <div className="p-3 bg-blue-50 rounded-lg">
                    <p className="text-sm text-gray-600 mb-1">{showUrdu ? 'بہترین مہم' : 'Best Campaign'}</p>
                    <p className="font-medium text-blue-800">{marketingData.performance.bestCampaign}</p>
                  </div>
                  <div className="p-3 bg-purple-50 rounded-lg">
                    <p className="text-sm text-gray-600 mb-1">{showUrdu ? 'اوسط ROI' : 'Average ROI'}</p>
                    <p className="font-medium text-purple-800">{marketingData.performance.averageROi}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Marketing;
