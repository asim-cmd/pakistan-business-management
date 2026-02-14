import React, { useState, useEffect } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';
import {
  Plus,
  Search,
  Building,
  Phone,
  Mail,
  MapPin,
  Edit,
  Trash2,
  Package,
  Calendar,
  DollarSign,
  Filter
} from 'lucide-react';

const Suppliers = () => {
  const [suppliers, setSuppliers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editingSupplier, setEditingSupplier] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    contactPerson: '',
    phone: '',
    email: '',
    address: '',
    businessType: '',
    paymentTerms: '',
    notes: '',
    productsSupplied: []
  });

  useEffect(() => {
    fetchSuppliers();
  }, []);

  const fetchSuppliers = async () => {
    try {
      // For demo purposes, create sample suppliers
      const sampleSuppliers = [
        {
          _id: 'sup1',
          name: 'علیف فوڈز سپلائرز / Ali Foods Suppliers',
          contactPerson: 'محمد علی',
          phone: '0300-1234567',
          email: 'ali@foods.com',
          address: 'لاہور، پاکستان / Lahore, Pakistan',
          businessType: 'Food Items / خوراک',
          paymentTerms: '30 Days',
          notes: 'سب سے بہترین قیمت پر مال فراہم کرتے ہیں',
          productsSupplied: ['چاول / Rice', 'دال / Lentils', 'چینی / Sugar'],
          totalOrders: 45,
          lastOrder: '2024-01-15',
          totalPurchased: 250000,
          rating: 5,
          createdAt: new Date('2023-01-01')
        },
        {
          _id: 'sup2',
          name: 'پاکستان ٹیکسٹائل / Pakistan Textiles',
          contactPerson: 'احمد رضا',
          phone: '0321-9876543',
          email: 'info@textiles.com',
          address: 'کراچی، پاکستان / Karachi, Pakistan',
          businessType: 'Textiles / کپڑے',
          paymentTerms: '15 Days',
          notes: 'ہر وقت ٹائم پر ڈیلیوری',
          productsSupplied: 'کپڑے / Cotton',
          totalOrders: 28,
          lastOrder: '2024-01-10',
          totalPurchased: 180000,
          rating: 4,
          createdAt: new Date('2023-03-15')
        },
        {
          _id: 'sup3',
          name: 'جمشید جنرل اسٹور / Jamshed General Store',
          contactPerson: 'جمشید احمد',
          phone: '0333-4567890',
          email: 'jamshed@store.com',
          address: 'اسلام آباد، پاکستان / Islamabad, Pakistan',
          businessType: 'General / جنرل',
          paymentTerms: 'Cash on Delivery',
          notes: 'چھوٹ مال دستیاب',
          productsSupplied: ['صابون / Soap', 'تیل / Oil', 'مصنوعات / Cosmetics'],
          totalOrders: 67,
          lastOrder: '2024-01-20',
          totalPurchased: 120000,
          rating: 4,
          createdAt: new Date('2023-06-01')
        }
      ];
      
      setSuppliers(sampleSuppliers);
    } catch (error) {
      toast.error('سپلائرز لانے میں خرابی / Error fetching suppliers');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const supplierData = {
        ...formData,
        totalOrders: 0,
        lastOrder: null,
        totalPurchased: 0,
        rating: 0,
        createdAt: new Date()
      };

      if (editingSupplier) {
        const updatedSuppliers = suppliers.map(s => 
          s._id === editingSupplier._id ? { ...supplierData, _id: editingSupplier._id } : s
        );
        setSuppliers(updatedSuppliers);
        toast.success('سپلائر اپ ڈیٹ ہو گیا / Supplier updated');
      } else {
        const newSupplier = {
          ...supplierData,
          _id: Date.now().toString()
        };
        setSuppliers([...suppliers, newSupplier]);
        toast.success('نیا سپلائر شامل ہو گیا / New supplier added');
      }

      setShowModal(false);
      setEditingSupplier(null);
      resetForm();
    } catch (error) {
      toast.error(error.response?.data?.message || 'خرابی / Error');
    }
  };

  const handleEdit = (supplier) => {
    setEditingSupplier(supplier);
    setFormData({
      name: supplier.name,
      contactPerson: supplier.contactPerson,
      phone: supplier.phone,
      email: supplier.email,
      address: supplier.address,
      businessType: supplier.businessType,
      paymentTerms: supplier.paymentTerms,
      notes: supplier.notes,
      productsSupplied: supplier.productsSupplied
    });
    setShowModal(true);
  };

  const handleDelete = async (supplierId) => {
    const isConfirmed = window.confirm('کیا آپ یقینی طور پر اس سپلائر کو حذف کرنا چاہتے ہیں؟ / Are you sure you want to delete this supplier?');
    if (isConfirmed) {
      try {
        setSuppliers(suppliers.filter(s => s._id !== supplierId));
        toast.success('سپلائر حذف ہو گیا / Supplier deleted');
      } catch (error) {
        toast.error('سپلائر حذف کرنے میں خرابی / Error deleting supplier');
      }
    }
  };

  const resetForm = () => {
    setFormData({
      name: '',
      contactPerson: '',
      phone: '',
      email: '',
      address: '',
      businessType: '',
      paymentTerms: '',
      notes: '',
      productsSupplied: []
    });
  };

  const filteredSuppliers = suppliers.filter(supplier =>
    supplier.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    supplier.contactPerson?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    supplier.phone?.includes(searchTerm) ||
    supplier.email?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getRatingStars = (rating) => {
    return Array.from({ length: 5 }, (_, i) => (
      <span key={i} className={`text-lg ${i < rating ? 'text-yellow-400' : 'text-gray-300'}`}>
        ★
      </span>
    ));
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
          <h1 className="text-2xl font-bold text-gray-900 urdu-text">سپلائرز</h1>
          <p className="text-gray-600">سپلائرز کا انتظام / Manage suppliers</p>
        </div>
        <button
          onClick={() => {
            resetForm();
            setEditingSupplier(null);
            setShowModal(true);
          }}
          className="mt-4 sm:mt-0 inline-flex items-center px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors"
        >
          <Plus className="h-5 w-5 mr-2" />
          نیا سپلائر / Add Supplier
        </button>
      </div>

      {/* Search and Filter */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
          <input
            type="text"
            placeholder="سپلائر تلاش کریں / Search suppliers..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
          />
        </div>
        <button className="inline-flex items-center px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50">
          <Filter className="h-5 w-5 mr-2" />
          فلٹر / Filter
        </button>
      </div>

      {/* Supplier Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center">
            <div className="p-3 bg-blue-100 rounded-full">
              <Building className="h-6 w-6 text-blue-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">کل سپلائرز</p>
              <p className="text-2xl font-bold text-gray-900">{suppliers.length}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center">
            <div className="p-3 bg-green-100 rounded-full">
              <Package className="h-6 w-6 text-green-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">کل خریداری</p>
              <p className="text-2xl font-bold text-gray-900">
                {suppliers.reduce((sum, s) => sum + s.totalOrders, 0)}
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center">
            <div className="p-3 bg-purple-100 rounded-full">
              <DollarSign className="h-6 w-6 text-purple-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">کل خرید</p>
              <p className="text-2xl font-bold text-gray-900">
                Rs {suppliers.reduce((sum, s) => sum + s.totalPurchased, 0).toLocaleString()}
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center">
            <div className="p-3 bg-orange-100 rounded-full">
              <Calendar className="h-6 w-6 text-orange-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">اوسط درجہ بندی</p>
              <p className="text-2xl font-bold text-gray-900">
                {suppliers.length > 0 ? 
                  Math.round(suppliers.reduce((sum, s) => sum + s.rating, 0) / suppliers.length * 10) / 10 : 0
                } ★
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Suppliers List */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  سپلائر / Supplier
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  رابطہ / Contact
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  کاروبار / Business
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  آرڈر / Orders
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  خرید / Purchased
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  درجہ بندی / Rating
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  کارروائیاں / Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredSuppliers.map((supplier) => (
                <tr key={supplier._id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <div className="h-10 w-10 bg-primary-100 rounded-full flex items-center justify-center mr-3">
                        <Building className="h-5 w-5 text-primary-600" />
                      </div>
                      <div>
                        <div className="text-sm font-medium text-gray-900">{supplier.name}</div>
                        <div className="text-xs text-gray-500">{supplier.contactPerson}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-900">
                      {supplier.phone && (
                        <div className="flex items-center">
                          <Phone className="h-4 w-4 text-gray-400 mr-1" />
                          {supplier.phone}
                        </div>
                      )}
                      {supplier.email && (
                        <div className="flex items-center">
                          <Mail className="h-4 w-4 text-gray-400 mr-1" />
                          <span className="text-xs">{supplier.email}</span>
                        </div>
                      )}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    <div>{supplier.businessType}</div>
                    <div className="text-xs text-gray-500">{supplier.paymentTerms}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    <div>{supplier.totalOrders} آرڈر</div>
                    <div className="text-xs text-gray-500">
                      {supplier.lastOrder ? new Date(supplier.lastOrder).toLocaleDateString('ur-PK') : 'کوئی آرڈر نہیں'}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-green-600">
                    Rs {supplier.totalPurchased.toLocaleString()}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      {getRatingStars(supplier.rating)}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    <div className="flex space-x-2">
                      <button
                        onClick={() => handleEdit(supplier)}
                        className="text-blue-600 hover:text-blue-900"
                        title="ایڈیٹ کریں / Edit"
                      >
                        <Edit className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(supplier._id)}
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
        
        {filteredSuppliers.length === 0 && (
          <div className="text-center py-12">
            <Building className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">کوئی سپلائر نہیں ملے</h3>
            <p className="text-gray-500">ابھی تک کوئی سپلائر نہیں ہیں / No suppliers found</p>
          </div>
        )}
      </div>

      {/* Add/Edit Supplier Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 overflow-y-auto">
          <div className="flex items-center justify-center min-h-screen px-4 pt-4 pb-20 text-center sm:p-0">
            <div className="fixed inset-0 transition-opacity" onClick={() => setShowModal(false)}>
              <div className="absolute inset-0 bg-gray-500 opacity-75"></div>
            </div>

            <div className="relative inline-block align-bottom bg-white rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-2xl sm:w-full">
              <form onSubmit={handleSubmit}>
                <div className="bg-white px-4 pt-5 pb-4 sm:p-6 sm:pb-4">
                  <h3 className="text-lg font-medium text-gray-900 mb-4 urdu-text">
                    {editingSupplier ? 'سپلائر اپ ڈیٹ کریں' : 'نیا سپلائر شامل کریں'}
                  </h3>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        سپلائر کا نام / Supplier Name
                      </label>
                      <input
                        type="text"
                        required
                        value={formData.name}
                        onChange={(e) => setFormData({...formData, name: e.target.value})}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                        placeholder="سپلائر کا نام"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        رابطہ شخص / Contact Person
                      </label>
                      <input
                        type="text"
                        value={formData.contactPerson}
                        onChange={(e) => setFormData({...formData, contactPerson: e.target.value})}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                        placeholder="رابطہ شخص کا نام"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        فون نمبر / Phone Number
                      </label>
                      <input
                        type="tel"
                        value={formData.phone}
                        onChange={(e) => setFormData({...formData, phone: e.target.value})}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                        placeholder="0300-1234567"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        ای میل / Email
                      </label>
                      <input
                        type="email"
                        value={formData.email}
                        onChange={(e) => setFormData({...formData, email: e.target.value})}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                        placeholder="supplier@email.com"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        پتہ / Address
                      </label>
                      <textarea
                        rows="2"
                        value={formData.address}
                        onChange={(e) => setFormData({...formData, address: e.target.value})}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                        placeholder="سپلائر کا پتہ"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        کاروبار کی قسم / Business Type
                      </label>
                      <input
                        type="text"
                        value={formData.businessType}
                        onChange={(e) => setFormData({...formData, businessType: e.target.value})}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                        placeholder="مثال: خوراک، کپڑے، الیکٹرونکس"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        ادائیگی کی شرائطں / Payment Terms
                      </label>
                      <select
                        value={formData.paymentTerms}
                        onChange={(e) => setFormData({...formData, paymentTerms: e.target.value})}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                      >
                        <option value="">انتخاب کریں / Select</option>
                        <option value="Cash on Delivery">ڈیلیوری پر نقد / Cash on Delivery</option>
                        <option value="15 Days">15 دن / 15 Days</option>
                        <option value="30 Days">30 دن / 30 Days</option>
                        <option value="60 Days">60 دن / 60 Days</option>
                      </select>
                    </div>
                  </div>

                  <div className="mt-4">
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                        نوٹس / Notes
                    </label>
                    <textarea
                      rows="3"
                      value={formData.notes}
                      onChange={(e) => setFormData({...formData, notes: e.target.value})}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                      placeholder="اضافی معلومات / Additional information"
                    />
                  </div>
                </div>

                <div className="bg-gray-50 px-4 py-3 sm:px-6 sm:flex sm:flex-row-reverse">
                  <button
                    type="submit"
                    className="w-full inline-flex justify-center rounded-lg border border-transparent shadow-sm px-4 py-2 bg-primary-600 text-base font-medium text-white hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 sm:ml-3 sm:w-auto sm:text-sm"
                  >
                    {editingSupplier ? 'اپ ڈیٹ کریں / Update' : 'شامل کریں / Add'}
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

export default Suppliers;
