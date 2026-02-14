import React, { useState, useEffect } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';
import { useLanguage } from '../../contexts/LanguageContext';
import {
  Plus,
  Search,
  Clock,
  Edit,
  Trash2,
  Calendar,
  Filter,
  Scissors,
  Hammer,
  Car,
  Home,
  Phone,
  MapPin,
  Star,
  CheckCircle,
  XCircle
} from 'lucide-react';

const Services = () => {
  const { showUrdu } = useLanguage();
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editingService, setEditingService] = useState(null);
  const [selectedCategory, setSelectedCategory] = useState('all');
  
  // Pakistani service categories
  const serviceCategories = [
    { id: 'tailoring', name: 'تعلیم / Tailoring', icon: Scissors, color: 'blue' },
    { id: 'haircut', name: 'حجامت / Haircut', icon: Scissors, color: 'purple' },
    { id: 'butcher', name: 'قصائی / Butcher', icon: Car, color: 'red' },
    { id: 'plumbing', name: 'پلمبنگ / Plumbing', icon: Hammer, color: 'gray' },
    { id: 'electrician', name: 'الیکٹرشن / Electrician', icon: Hammer, color: 'yellow' },
    { id: 'carpenter', name: 'کارپینٹر / Carpenter', icon: Hammer, color: 'brown' },
    { id: 'mechanic', name: 'میکانک / Mechanic', icon: Car, color: 'green' },
    { id: 'cleaning', name: 'صفائی / Cleaning', icon: Home, color: 'cyan' },
    { id: 'cooking', name: 'کھانا پکانا / Cooking', icon: Home, color: 'orange' },
    { id: 'tutoring', name: 'ٹیوٹرنگ / Tutoring', icon: Star, color: 'indigo' },
    { id: 'other', name: 'دیگر / Other', icon: Plus, color: 'gray' }
  ];

  const [formData, setFormData] = useState({
    name: '',
    description: '',
    duration: '',
    price: '',
    category: 'tailoring',
    location: '',
    contact: '',
    materials: '',
    availability: 'available'
  });

  useEffect(() => {
    fetchServices();
  }, []);

  const fetchServices = async () => {
    try {
      const response = await axios.get('/api/services');
      setServices(response.data);
    } catch (error) {
      toast.error('سروسز لانے میں خرابی / Error fetching services');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      // Validate duration is a positive number
      const duration = parseInt(formData.duration);
      const price = parseFloat(formData.price);
      
      if (isNaN(duration) || duration <= 0) {
        toast.error('وقت درست درج کریں (منٹ میں) / Please enter valid duration in minutes');
        return;
      }
      
      if (isNaN(price) || price < 0) {
        toast.error('قیمت درج کریں / Please enter valid price');
        return;
      }
      
      const data = {
        ...formData,
        duration: duration,
        price: price
      };
      
      if (editingService) {
        await axios.put(`/api/services/${editingService._id}`, data);
        toast.success('سروس اپ ڈیٹ ہو گئی / Service updated successfully');
      } else {
        await axios.post('/api/services', data);
        toast.success('سروس شامل ہو گئی / Service added successfully');
      }
      
      setShowModal(false);
      setEditingService(null);
      resetForm();
      fetchServices();
    } catch (error) {
      console.error('Service submission error:', error);
      const errorMessage = error.response?.data?.message || error.message || 'Unknown error';
      toast.error('خرابی / Error: ' + errorMessage);
    }
  };

  const resetForm = () => {
    setFormData({
      name: '',
      description: '',
      duration: '',
      price: '',
      category: 'tailoring',
      location: '',
      contact: '',
      materials: '',
      availability: 'available'
    });
  };

  const handleEdit = (service) => {
    setEditingService(service);
    setFormData({
      name: service.name || '',
      description: service.description || '',
      duration: service.duration || '',
      price: service.price || '',
      category: service.category || 'tailoring',
      location: service.location || '',
      contact: service.contact || '',
      materials: service.materials || '',
      availability: service.availability || 'available'
    });
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm('کیا آپ یقینی طور پر اس سروس کو حذف کرنا چاہتے ہیں؟ / Are you sure you want to delete this service?')) {
      try {
        await axios.delete(`/api/services/${id}`);
        toast.success('سروس حذف ہو گئی / Service deleted successfully');
        fetchServices();
      } catch (error) {
        toast.error('خرابی / Error: ' + (error.response?.data?.message || 'Unknown error'));
      }
    }
  };

  const filteredServices = services.filter(service => {
    const matchesSearch = service.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         service.description?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === 'all' || service.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const getCategoryIcon = (categoryId) => {
    const category = serviceCategories.find(cat => cat.id === categoryId);
    return category ? category.icon : Plus;
  };

  const getCategoryColor = (categoryId) => {
    const category = serviceCategories.find(cat => cat.id === categoryId);
    return category ? category.color : 'gray';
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
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 urdu-text">
            {showUrdu ? 'سروسز' : 'Services'}
          </h1>
          <p className="text-gray-600">
            {showUrdu ? 'اپنی سروسز کا انتظام کریں / Manage your services' : 'Manage your services'}
          </p>
        </div>
        <button
          onClick={() => setShowModal(true)}
          className="mt-4 sm:mt-0 bg-primary-600 text-white px-4 py-2 rounded-lg hover:bg-primary-700 transition-colors flex items-center"
        >
          <Plus className="h-5 w-5 mr-2" />
          {showUrdu ? 'نئی سروس / New Service' : 'New Service'}
        </button>
      </div>

      {/* Category Filter */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setSelectedCategory('all')}
            className={`px-3 py-1 rounded-full text-sm font-medium transition-colors ${
              selectedCategory === 'all' 
                ? 'bg-primary-600 text-white' 
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            تمام / All
          </button>
          {serviceCategories.map(category => (
            <button
              key={category.id}
              onClick={() => setSelectedCategory(category.id)}
              className={`px-3 py-1 rounded-full text-sm font-medium transition-colors flex items-center ${
                selectedCategory === category.id 
                  ? 'bg-primary-600 text-white' 
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              <category.icon className="h-3 w-3 mr-1" />
              {category.name}
            </button>
          ))}
        </div>
      </div>

      {/* Search */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
          <input
            type="text"
            placeholder={showUrdu ? 'سروس تلاش کریں / Search services...' : 'Search services...'}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
          />
        </div>
      </div>

      {/* Services List */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredServices.map((service) => {
          const Icon = getCategoryIcon(service.category);
          const color = getCategoryColor(service.category);
          
          return (
            <div key={service._id} className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow">
              <div className="flex items-start justify-between mb-4">
                <div className={`p-2 bg-${color}-100 rounded-lg`}>
                  <Icon className={`h-6 w-6 text-${color}-600`} />
                </div>
                <div className="flex items-center space-x-2">
                  {service.availability === 'available' ? (
                    <CheckCircle className="h-5 w-5 text-green-500" />
                  ) : (
                    <XCircle className="h-5 w-5 text-red-500" />
                  )}
                  <button
                    onClick={() => handleEdit(service)}
                    className="text-gray-400 hover:text-gray-600"
                  >
                    <Edit className="h-4 w-4" />
                  </button>
                  <button
                    onClick={() => handleDelete(service._id)}
                    className="text-gray-400 hover:text-red-600"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
              
              <h3 className="text-lg font-semibold text-gray-900 urdu-text mb-2">{service.name}</h3>
              <p className="text-gray-600 text-sm mb-4 urdu-text">{service.description}</p>
              
              <div className="space-y-2 text-sm">
                <div className="flex items-center text-gray-500">
                  <Clock className="h-4 w-4 mr-2" />
                  {service.duration} منٹ / minutes
                </div>
                <div className="flex items-center text-gray-500">
                  <span className="font-semibold text-primary-600">Rs {service.price}</span>
                </div>
                {service.location && (
                  <div className="flex items-center text-gray-500">
                    <MapPin className="h-4 w-4 mr-2" />
                    {service.location}
                  </div>
                )}
                {service.contact && (
                  <div className="flex items-center text-gray-500">
                    <Phone className="h-4 w-4 mr-2" />
                    {service.contact}
                  </div>
                )}
                {service.materials && (
                  <div className="text-gray-500">
                    <span className="font-medium">مواد / Materials:</span> {service.materials}
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Empty State */}
      {filteredServices.length === 0 && (
        <div className="text-center py-12">
          <div className="text-gray-400 mb-4">
            <Calendar className="h-12 w-12 mx-auto" />
          </div>
          <h3 className="text-lg font-medium text-gray-900 mb-2 urdu-text">
            کوئی سروس نہیں ملی / No services found
          </h3>
          <p className="text-gray-500 urdu-text">
            اپنی پہلی سروس شامل کریں / Add your first service
          </p>
        </div>
      )}

      {/* Add/Edit Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md max-h-[90vh] overflow-y-auto">
            <h2 className="text-xl font-bold text-gray-900 mb-4 urdu-text">
              {editingService ? 'سروس اپ ڈیٹ کریں / Update Service' : 'نئی سروس شامل کریں / Add New Service'}
            </h2>
            
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1 urdu-text">
                  سروس کا نام / Service Name
                </label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({...formData, name: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                  placeholder="جیسے: شرٹ سلائی، ہیر کٹ، گوشت کٹائی"
                />
                <p className="text-xs text-gray-500 mt-1 urdu-text">
                  مثالیں: شرٹ سلائی، پتلون سلائی، ہیر کٹ، ڈارٹ کٹ، گوشت کٹائی، نل پلمبنگ
                </p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1 urdu-text">
                  قسم / Category
                </label>
                <select
                  value={formData.category}
                  onChange={(e) => setFormData({...formData, category: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                >
                  {serviceCategories.map(category => (
                    <option key={category.id} value={category.id}>
                      {category.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1 urdu-text">
                  تفصیل / Description
                </label>
                <textarea
                  required
                  value={formData.description}
                  onChange={(e) => setFormData({...formData, description: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                  rows="3"
                  placeholder="سروس کی تفصیل یہاں لکھیں"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1 urdu-text">
                    مدت / Duration (منٹ)
                  </label>
                  <input
                    type="number"
                    required
                    min="1"
                    max="480"
                    value={formData.duration}
                    onChange={(e) => setFormData({...formData, duration: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                    placeholder="30"
                  />
                  <p className="text-xs text-gray-500 mt-1 urdu-text">
                    مثال: 15 (ہیر کٹ), 60 (شرٹ سلائی), 120 (گھر کی صفائی)
                  </p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1 urdu-text">
                    قیمت / Price (Rs)
                  </label>
                  <input
                    type="number"
                    required
                    min="0"
                    step="0.01"
                    value={formData.price}
                    onChange={(e) => setFormData({...formData, price: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                    placeholder="500"
                  />
                  <p className="text-xs text-gray-500 mt-1 urdu-text">
                    سروس کی قیمت / Service price
                  </p>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1 urdu-text">
                  مقام / Location
                </label>
                <input
                  type="text"
                  value={formData.location}
                  onChange={(e) => setFormData({...formData, location: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                  placeholder="جیسے: نزدک مارکیٹ، دکان نمبر"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1 urdu-text">
                  رابطہ / Contact
                </label>
                <input
                  type="text"
                  value={formData.contact}
                  onChange={(e) => setFormData({...formData, contact: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                  placeholder="فون نمبر"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1 urdu-text">
                  ضروری مواد / Required Materials
                </label>
                <input
                  type="text"
                  value={formData.materials}
                  onChange={(e) => setFormData({...formData, materials: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                  placeholder="جیسے: کپڑا، دھاگا، آلات"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1 urdu-text">
                  دستیابی / Availability
                </label>
                <select
                  value={formData.availability}
                  onChange={(e) => setFormData({...formData, availability: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                >
                  <option value="available">دستیاب / Available</option>
                  <option value="busy">مصروف / Busy</option>
                  <option value="unavailable">غیر دستیاب / Unavailable</option>
                </select>
              </div>

              <div className="flex justify-end space-x-3 pt-4">
                <button
                  type="button"
                  onClick={() => {
                    setShowModal(false);
                    setEditingService(null);
                    resetForm();
                  }}
                  className="px-4 py-2 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
                >
                  منسوخ / Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors"
                >
                  {editingService ? 'اپ ڈیٹ کریں / Update' : 'شامل کریں / Add'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Services;
