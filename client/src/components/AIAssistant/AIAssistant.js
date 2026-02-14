import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../../contexts/AuthContext';
import { useLanguage } from '../../contexts/LanguageContext';
import {
  Brain,
  MessageSquare,
  Send,
  TrendingUp,
  Lightbulb,
  Target,
  DollarSign,
  Users,
  Calendar,
  Package,
  BarChart3,
  Zap,
  AlertTriangle,
  CheckCircle,
  Clock,
  Star,
  Award,
  FileText,
  Settings,
  HelpCircle
} from 'lucide-react';

const AIAssistant = () => {
  const { user } = useAuth();
  const { showUrdu } = useLanguage();
  const [loading, setLoading] = useState(true);
  const [messages, setMessages] = useState([]);
  const [inputMessage, setInputMessage] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [suggestions, setSuggestions] = useState([]);
  const [businessInsights, setBusinessInsights] = useState({});

  useEffect(() => {
    initializeAIAssistant();
  }, []);

  const initializeAIAssistant = async () => {
    try {
      // Simulate AI initialization
      const initialInsights = {
        performanceAnalysis: {
          trend: 'increasing',
          growthRate: '+15%',
          bestSellingCategory: 'Electronics',
          peakHours: '2 PM - 6 PM',
          recommendations: ['Increase stock during peak hours', 'Focus on high-margin products']
        },
        customerBehavior: {
          averageVisitDuration: '25 minutes',
          mostPopularProducts: ['Smartphones', 'Laptops', 'Accessories'],
          returningCustomerRate: '68%',
          preferredPaymentMethod: 'Cash',
          insights: ['Customers prefer afternoon visits', 'High loyalty among regular customers']
        },
        inventoryOptimization: {
          lowStockItems: 5,
          overstockItems: 3,
          suggestedReorderLevels: {
            'Smartphones': 50,
            'Laptops': 30,
            'Accessories': 100
          },
          potentialSavings: 'Rs 25,000/month'
        },
        marketTrends: {
          growingCategories: ['Electronics', 'Accessories'],
          decliningCategories: ['Basic Phones'],
          seasonalTrends: ['High demand during Ramadan', 'Gift items in Eid season'],
          opportunities: ['Smart home devices', 'Wireless accessories']
        }
      };

      const initialSuggestions = [
        {
          type: 'optimization',
          title: showUrdu ? 'اسٹاک بہتر بنائیں' : 'Optimize Inventory',
          description: showUrdu ? '5 پروڈکٹس کم اسٹاک پر ہیں۔ فوری آرڈر دیں۔' : '5 products are low on stock. Order immediately.',
          priority: 'high',
          potentialSaving: 'Rs 15,000'
        },
        {
          type: 'marketing',
          title: showUrdu ? 'مارکیٹنگ مواقع' : 'Marketing Opportunity',
          description: showUrdu ? 'مقامی علاقے میں الیکٹرانکس کی طلب بڑھ رہی ہے۔' : 'High demand for electronics in your area.',
          priority: 'medium',
          potentialRevenue: 'Rs 50,000'
        },
        {
          type: 'pricing',
          title: showUrdu ? 'قیمتوں کا جائزہ' : 'Price Review',
          description: showUrdu ? 'مقابلہ دکانوں سے 15% کم قیمتیں۔ بڑھائیں۔' : 'Your prices are 15% lower than competitors. Consider increasing.',
          priority: 'medium',
          potentialRevenue: 'Rs 30,000'
        }
      ];

      setBusinessInsights(initialInsights);
      setSuggestions(initialSuggestions);
      setLoading(false);
    } catch (error) {
      console.error('Error initializing AI assistant:', error);
      setLoading(false);
    }
  };

  const handleSendMessage = async () => {
    if (!inputMessage.trim()) return;

    const userMessage = {
      id: Date.now(),
      type: 'user',
      content: inputMessage,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setInputMessage('');
    setIsTyping(true);

    // Simulate AI response
    setTimeout(() => {
      const aiResponse = generateAIResponse(inputMessage);
      setMessages(prev => [...prev, aiResponse]);
      setIsTyping(false);
    }, 1500);
  };

  const generateAIResponse = (userInput) => {
    const responses = {
      'sales': {
        content: showUrdu 
          ? 'آج کی فروخت Rs 12,500 ہے، جو دیروز سے 25% زیادہ ہے۔ بہترین فروخت والا پروڈکٹ سمارٹ فون X15 ہے۔'
          : 'Today\'s sales are Rs 12,500, which is 25% higher than yesterday. The best-selling product is Samsung Phone X15.',
        insights: ['Focus on Samsung phones', 'Stock up on accessories'],
        actionItems: ['Order more Samsung phones', 'Create bundle deals']
      },
      'inventory': {
        content: showUrdu 
          ? 'اسٹاک کا تجزیہ کرنے پر، 3 پروڈکٹس زائد ہیں اور 5 کم اسٹاک پر ہیں۔ سمارٹ فونز کے لیے فوری آرڈر دیں۔'
          : 'After analyzing your inventory, 3 products are overstocked and 5 are understocked. Order Samsung phones immediately.',
        insights: ['Overstocked items tying up capital', 'Risk of losing sales on low stock items'],
        actionItems: ['Run clearance sale on overstocked items', 'Emergency order for Samsung phones']
      },
      'customers': {
        content: showUrdu 
          ? 'آپ کے 68% کلائنٹس واپس آ رہے ہیں، جو بہت اچھا ہے۔ وفادار کلائنٹس کے لیے خصوصی ڈسکاؤنٹس پیش کریں۔'
          : '68% of your customers are returning, which is excellent. Offer special discounts to loyal customers.',
        insights: ['High customer loyalty', 'Opportunity for loyalty program'],
        actionItems: ['Create loyalty cards', 'Send special offers to regular customers']
      },
      'marketing': {
        content: showUrdu 
          ? 'مقامی بازار کا تجزیہ کرنے پر، الیکٹرانکس اور لپ ٹاپس پر توجہ دیں۔ رمضان کے لیے خصوصی مہمت تیار کریں۔'
          : 'Based on local market analysis, focus on electronics and laptops. Prepare special campaigns for Ramadan.',
        insights: ['High demand in electronics', 'Seasonal opportunities approaching'],
        actionItems: ['Design Ramadan campaign', 'Increase electronics stock']
      },
      'default': {
        content: showUrdu 
          ? 'میں آپ کی کاروباری کارکردگی کا تجزیہ کر سکتا ہوں۔ مخصوص سوال پوچھیں جیسے فروخت، اسٹاک، یا مارکیٹنگ۔'
          : 'I can analyze your business performance. Ask specific questions about sales, inventory, or marketing.',
        insights: ['General business analysis available', 'Ready for specific queries'],
        actionItems: ['Ask about specific areas', 'Review recommendations']
      }
    };

    // Simple keyword matching
    let response = responses.default;
    if (userInput.toLowerCase().includes('sale') || userInput.toLowerCase().includes('فروخت')) {
      response = responses.sales;
    } else if (userInput.toLowerCase().includes('stock') || userInput.toLowerCase().includes('اسٹاک')) {
      response = responses.inventory;
    } else if (userInput.toLowerCase().includes('customer') || userInput.toLowerCase().includes('کلائنٹ')) {
      response = responses.customers;
    } else if (userInput.toLowerCase().includes('market') || userInput.toLowerCase().includes('مارکیٹ')) {
      response = responses.marketing;
    }

    return {
      id: Date.now() + 1,
      type: 'ai',
      content: response.content,
      insights: response.insights,
      actionItems: response.actionItems,
      timestamp: new Date()
    };
  };

  const handleSuggestionClick = (suggestion) => {
    const message = showUrdu 
      ? `${suggestion.title} کے بارے مزید تفصیلات دیں۔`
      : `Tell me more about ${suggestion.title}.`;
    
    setInputMessage(message);
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'high': return 'bg-red-100 border-red-200 text-red-800';
      case 'medium': return 'bg-yellow-100 border-yellow-200 text-yellow-800';
      case 'low': return 'bg-green-100 border-green-200 text-green-800';
      default: return 'bg-gray-100 border-gray-200 text-gray-800';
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
    <div className="h-full flex flex-col">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 p-4">
        <div className="flex items-center">
          <Brain className="h-6 w-6 mr-3 text-primary-600" />
          <div>
            <h1 className="text-lg font-semibold text-gray-900 urdu-text">
              {showUrdu ? 'AI کاروباری مددگار' : 'AI Business Assistant'}
            </h1>
            <p className="text-sm text-gray-600">
              {showUrdu ? 'ہوشمندانہ کاروباری مشاورہ / Intelligent business advisor' : 'Intelligent business advisor'}
            </p>
          </div>
        </div>
      </div>

      <div className="flex-1 flex">
        {/* Sidebar */}
        <div className="w-80 bg-gray-50 border-r border-gray-200 p-4 overflow-y-auto">
          {/* Business Insights */}
          <div className="mb-6">
            <h2 className="text-sm font-semibold text-gray-900 mb-3 urdu-text">
              {showUrdu ? 'کاروباری بصیرتیں / Business Insights' : 'Business Insights'}
            </h2>
            <div className="space-y-3">
              <div className="p-3 bg-blue-50 rounded-lg">
                <div className="flex items-center mb-2">
                  <TrendingUp className="h-4 w-4 mr-2 text-blue-600" />
                  <span className="text-sm font-medium text-blue-900">
                    {showUrdu ? 'کارکردگی کا رجحان' : 'Performance Trend'}
                  </span>
                </div>
                <p className="text-sm text-blue-700">
                  {businessInsights.performanceAnalysis?.trend === 'increasing' 
                    ? (showUrdu ? 'بڑھتی ہوئی' : 'Increasing')
                    : (showUrdu ? 'گر ہوئی' : 'Decreasing')
                  } ({businessInsights.performanceAnalysis?.growthRate})
                </p>
              </div>
              
              <div className="p-3 bg-green-50 rounded-lg">
                <div className="flex items-center mb-2">
                  <Users className="h-4 w-4 mr-2 text-green-600" />
                  <span className="text-sm font-medium text-green-900">
                    {showUrdu ? 'کلائنٹ رویے' : 'Customer Behavior'}
                  </span>
                </div>
                <p className="text-sm text-green-700">
                  {showUrdu ? `${businessInsights.customerBehavior?.returningCustomerRate} واپس آ رہے ہیں` : `${businessInsights.customerBehavior?.returningCustomerRate} returning customers`}
                </p>
              </div>
              
              <div className="p-3 bg-orange-50 rounded-lg">
                <div className="flex items-center mb-2">
                  <Package className="h-4 w-4 mr-2 text-orange-600" />
                  <span className="text-sm font-medium text-orange-900">
                    {showUrdu ? 'اسٹاک مواقع' : 'Inventory Opportunities' : ''}
                  </span>
                </div>
                <p className="text-sm text-orange-700">
                  {businessInsights.inventoryOptimization?.lowStockItems} {showUrdu ? 'کم اسٹاک' : 'low stock items'}
                </p>
              </div>
            </div>
          </div>

          {/* AI Suggestions */}
          <div>
            <h2 className="text-sm font-semibold text-gray-900 mb-3 urdu-text">
              {showUrdu ? 'AI سفارشات / AI Recommendations' : 'AI Recommendations'}
            </h2>
            <div className="space-y-2">
              {suggestions.map((suggestion, index) => (
                <div 
                  key={index}
                  className={`p-3 rounded-lg border cursor-pointer hover:shadow-md transition-shadow ${getPriorityColor(suggestion.priority)}`}
                  onClick={() => handleSuggestionClick(suggestion)}
                >
                  <div className="flex items-start">
                    <Lightbulb className="h-4 w-4 mr-2 mt-1 flex-shrink-0" />
                    <div className="flex-1">
                      <h3 className="text-sm font-medium mb-1">{suggestion.title}</h3>
                      <p className="text-xs text-gray-700">{suggestion.description}</p>
                      {suggestion.potentialSaving && (
                        <p className="text-xs font-medium text-green-600 mt-1">
                          {showUrdu ? 'بچت' : 'Potential saving'}: {suggestion.potentialSaving}
                        </p>
                      )}
                      {suggestion.potentialRevenue && (
                        <p className="text-xs font-medium text-blue-600 mt-1">
                          {showUrdu ? 'ممکنہ آمدنی' : 'Potential revenue'}: {suggestion.potentialRevenue}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Chat Area */}
        <div className="flex-1 flex flex-col">
          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {messages.map((message) => (
              <div
                key={message.id}
                className={`flex ${message.type === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-xs lg:max-w-md px-4 py-2 rounded-lg ${
                    message.type === 'user'
                      ? 'bg-primary-600 text-white'
                      : 'bg-gray-100 text-gray-900'
                  }`}
                >
                  <p className="text-sm">{message.content}</p>
                  
                  {message.type === 'ai' && (
                    <div className="mt-3 pt-3 border-t border-gray-200">
                      {message.insights && (
                        <div className="mb-2">
                          <p className="text-xs font-medium text-gray-700 mb-1">
                            {showUrdu ? 'بصیرتیں' : 'Insights'}:
                          </p>
                          <ul className="space-y-1">
                            {message.insights.map((insight, i) => (
                              <li key={i} className="text-xs text-gray-600 flex items-center">
                                <CheckCircle className="h-3 w-3 mr-1 text-green-500" />
                                {insight}
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                      
                      {message.actionItems && (
                        <div>
                          <p className="text-xs font-medium text-gray-700 mb-1">
                            {showUrdu ? 'اقدامات' : 'Action Items'}:
                          </p>
                          <ul className="space-y-1">
                            {message.actionItems.map((action, i) => (
                              <li key={i} className="text-xs text-gray-600 flex items-center">
                                <Target className="h-3 w-3 mr-1 text-blue-500" />
                                {action}
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>
                  )}
                  
                  <p className="text-xs text-gray-500 mt-1">
                    {message.timestamp.toLocaleTimeString()}
                  </p>
                </div>
              </div>
            ))}
            
            {isTyping && (
              <div className="flex justify-start">
                <div className="bg-gray-100 text-gray-900 px-4 py-2 rounded-lg">
                  <div className="flex items-center">
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-gray-600 mr-2"></div>
                    <p className="text-sm">{showUrdu ? 'سوچ رہا ہے...' : 'Thinking...'}</p>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Input Area */}
          <div className="border-t border-gray-200 p-4">
            <div className="flex items-center space-x-2">
              <input
                type="text"
                value={inputMessage}
                onChange={(e) => setInputMessage(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
                placeholder={showUrdu ? 'AI سے پوچھیں...' : 'Ask AI anything...'}
                className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
              />
              <button
                onClick={handleSendMessage}
                disabled={!inputMessage.trim() || isTyping}
                className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center"
              >
                <Send className="h-4 w-4" />
              </button>
            </div>
            
            {/* Quick Actions */}
            <div className="flex flex-wrap gap-2 mt-3">
              {[
                { text: showUrdu ? 'آج کی کارکردگی' : 'Today\'s performance', icon: BarChart3 },
                { text: showUrdu ? 'اسٹاک تجزیہ' : 'Inventory analysis', icon: Package },
                { text: showUrdu ? 'فروخت کی پیشن گوئی' : 'Sales forecast', icon: TrendingUp },
                { text: showUrdu ? 'مارکیٹنگ مشورے' : 'Marketing tips', icon: Lightbulb }
              ].map((action, index) => (
                <button
                  key={index}
                  onClick={() => setInputMessage(action.text)}
                  className="px-3 py-1 bg-gray-100 text-gray-700 rounded-full text-sm hover:bg-gray-200 transition-colors flex items-center"
                >
                  <action.icon className="h-3 w-3 mr-1" />
                  {action.text}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AIAssistant;
