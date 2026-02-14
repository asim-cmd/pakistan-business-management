import React, { useState, useEffect } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';
import { useLanguage } from '../../contexts/LanguageContext';
import {
  Plus,
  Search,
  Edit,
  Trash2,
  Package,
  AlertTriangle,
  Image,
  Filter,
  Download,
  Upload,
  TrendingUp,
  TrendingDown,
  DollarSign,
  BarChart3
} from 'lucide-react';

const Products = () => {
  const { showUrdu } = useLanguage();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    category: '',
    description: '',
    buyingPrice: '',
    sellingPrice: '',
    stock: '',
    minStock: '5',
    unit: 'pcs',
    boxSize: '', // For box/packet items
    piecesPerBox: 1, // Default pieces per box
    weightPerPiece: '', // For weighted items
    customPrice: '', // For custom pricing like "Rs 200 worth"
    isCustomPrice: false // Toggle for custom pricing mode
  });

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    try {
      const response = await axios.get('http://localhost:5000/api/products');
      setProducts(response.data);
    } catch (error) {
      toast.error('پروڈکٹس لانے میں خرابی / Error fetching products');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const data = {
        ...formData,
        buyingPrice: parseFloat(formData.buyingPrice),
        sellingPrice: parseFloat(formData.sellingPrice),
        stock: parseInt(formData.stock),
        minStock: parseInt(formData.minStock)
      };

      if (editingProduct) {
        await axios.put(`/api/products/${editingProduct._id}`, data);
        toast.success('پروڈکٹ اپ ڈیٹ ہو گیا / Product updated');
      } else {
        await axios.post('/api/products', data);
        toast.success('پروڈکٹ شامل ہو گیا / Product added');
      }

      fetchProducts();
      setShowModal(false);
      setEditingProduct(null);
      resetForm();
    } catch (error) {
      toast.error(error.response?.data?.message || 'خرابی / Error');
    }
  };

  const handleEdit = (product) => {
    setEditingProduct(product);
    setFormData({
      name: product.name,
      category: product.category || '',
      description: product.description || '',
      buyingPrice: product.buyingPrice.toString(),
      sellingPrice: product.sellingPrice.toString(),
      stock: product.stock.toString(),
      minStock: product.minStock.toString(),
      unit: product.unit || 'pcs'
    });
    setShowModal(true);
  };

  const handleDelete = async (productId) => {
    if (window.confirm('کیا آپ یقینی طور پر اس پروڈکٹ کو حذف کرنا چاہتے ہیں؟ / Are you sure you want to delete this product?')) {
      try {
        await axios.delete(`/api/products/${productId}`);
        toast.success('پروڈکٹ حذف ہو گیا / Product deleted');
        fetchProducts();
      } catch (error) {
        toast.error('پروڈکٹ حذف کرنے میں خرابی / Error deleting product');
      }
    }
  };

  const resetForm = () => {
    setFormData({
      name: '',
      category: '',
      description: '',
      buyingPrice: '',
      sellingPrice: '',
      stock: '',
      minStock: '5',
      unit: 'pcs'
    });
  };

  const filteredProducts = products.filter(product =>
    product.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    product.category?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const calculateInventoryStats = () => {
    const totalProducts = products.length;
    const outOfStock = products.filter(p => p.stock === 0).length;
    const lowStock = products.filter(p => p.stock > 0 && p.stock <= p.minStock).length;
    const totalValue = products.reduce((sum, p) => sum + (p.stock * p.sellingPrice), 0);
    const totalCost = products.reduce((sum, p) => sum + (p.stock * p.buyingPrice), 0);
    const totalProfit = totalValue - totalCost;

    return {
      totalProducts,
      outOfStock,
      lowStock,
      totalValue,
      totalCost,
      totalProfit,
      healthyStock: totalProducts - outOfStock - lowStock
    };
  };

  const stats = calculateInventoryStats();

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
            {showUrdu ? 'پروڈکٹس' : 'Products'}
          </h1>
          <p className="text-gray-600">
            {showUrdu ? 'پروڈکٹس اور انوینٹری کا انتظام / Manage Products & Inventory' : 'Manage Products & Inventory'}
          </p>
        </div>
        <button
          onClick={() => {
            resetForm();
            setEditingProduct(null);
            setShowModal(true);
          }}
          className="mt-4 sm:mt-0 inline-flex items-center px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700"
        >
          <Plus className="h-5 w-5 mr-2" />
          {showUrdu ? 'نیا پروڈکٹ / Add Product' : 'Add Product'}
        </button>
      </div>

      {/* Inventory Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">کل پروڈکٹس / Total Products</p>
              <p className="text-2xl font-bold text-gray-900">{stats.totalProducts}</p>
              <p className="text-sm text-gray-500">انوینٹری میں / In Inventory</p>
            </div>
            <div className="p-3 bg-blue-50 rounded-full">
              <Package className="h-6 w-6 text-blue-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">اسٹاک ویلیو / Stock Value</p>
              <p className="text-2xl font-bold text-gray-900">Rs {stats.totalValue.toLocaleString()}</p>
              <p className="text-sm text-gray-500">کل مالیت / Total Value</p>
            </div>
            <div className="p-3 bg-green-50 rounded-full">
              <DollarSign className="h-6 w-6 text-green-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">پوٹینشل منافع / Potential Profit</p>
              <p className="text-2xl font-bold text-gray-900">Rs {stats.totalProfit.toLocaleString()}</p>
              <p className="text-sm text-gray-500">فروخت پر منافع / Profit on Sales</p>
            </div>
            <div className="p-3 bg-purple-50 rounded-full">
              <TrendingUp className="h-6 w-6 text-purple-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">اسٹاک الرٹس / Stock Alerts</p>
              <p className="text-2xl font-bold text-red-600">{stats.outOfStock + stats.lowStock}</p>
              <p className="text-sm text-gray-500">
                {stats.outOfStock} آؤٹ آف اسٹاک, {stats.lowStock} لو اسٹاک
              </p>
            </div>
            <div className="p-3 bg-red-50 rounded-full">
              <AlertTriangle className="h-6 w-6 text-red-600" />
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
            placeholder={showUrdu ? 'پروڈکٹ تلاش کریں / Search products...' : 'Search products...'}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
          />
        </div>
        <button className="inline-flex items-center px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50">
          <Filter className="h-5 w-5 mr-2" />
          {showUrdu ? 'فلٹر / Filter' : 'Filter'}
        </button>
      </div>

      {/* Products Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {filteredProducts.map((product) => (
          <div key={product._id} className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden hover:shadow-md transition-shadow">
            {product.image ? (
              <img
                src={`/uploads/${product.image}`}
                alt={product.name}
                className="w-full h-48 object-cover"
              />
            ) : (
              <div className="w-full h-48 bg-gray-100 flex items-center justify-center">
                <Package className="h-12 w-12 text-gray-400" />
              </div>
            )}
            
            <div className="p-4">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <h3 className="font-semibold text-gray-900">{product.name}</h3>
                  {product.category && (
                    <p className="text-sm text-gray-500">{product.category}</p>
                  )}
                </div>
                {product.stock <= product.minStock && (
                  <AlertTriangle className="h-5 w-5 text-red-500 flex-shrink-0 ml-2" />
                )}
              </div>

              <div className="mt-3 space-y-1">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">خریداری قیمت:</span>
                  <span className="font-medium">Rs {product.buyingPrice}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">فروخت قیمت:</span>
                  <span className="font-medium text-green-600">
                    {product.isCustomPrice ? product.customPrice : `Rs ${product.sellingPrice}/${product.unit}`}
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">اسٹاک:</span>
                  <span className="font-medium text-green-600">
                    {product.isCustomPrice ? product.customPrice : product.stock}
                    {product.unit === 'box' && ` (${product.piecesPerBox} per box)`}
                    {product.unit === 'packet' && ` (${product.piecesPerBox} per packet)`}
                    {product.unit === 'kg' && `${product.stock} kg`}
                    {product.unit === 'kg' && product.weightPerPiece && `(${product.weightPerPiece}g per piece)`}
                    {product.unit === 'pcs' && product.stock}
                  </span>
                </div>
              </div>

              <div className="mt-4 flex gap-2">
                <button
                  onClick={() => handleEdit(product)}
                  className="flex-1 inline-flex items-center justify-center px-3 py-2 text-sm bg-blue-50 text-blue-600 rounded hover:bg-blue-100"
                >
                  <Edit className="h-4 w-4 mr-1" />
                  Edit
                </button>
                <button
                  onClick={() => handleDelete(product._id)}
                  className="flex-1 inline-flex items-center justify-center px-3 py-2 text-sm bg-red-50 text-red-600 rounded hover:bg-red-100"
                >
                  <Trash2 className="h-4 w-4 mr-1" />
                  Delete
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {filteredProducts.length === 0 && (
        <div className="text-center py-12">
          <Package className="h-12 w-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">کوئی پروڈکٹ نہیں ملا</h3>
          <p className="text-gray-500">آپ کے پاس کوئی پروڈکٹ نہیں ہے / No products found</p>
        </div>
      )}

      {/* Add/Edit Product Modal */}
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
                    {editingProduct ? 'پروڈکٹ اپ ڈیٹ کریں' : 'نیا پروڈکٹ شامل کریں'}
                  </h3>
                  
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        پروڈکٹ کا نام / Product Name
                      </label>
                      <input
                        type="text"
                        required
                        value={formData.name}
                        onChange={(e) => setFormData({...formData, name: e.target.value})}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        زمرہ / Category
                      </label>
                      <input
                        type="text"
                        value={formData.category}
                        onChange={(e) => setFormData({...formData, category: e.target.value})}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          خریداری قیمت / Buying Price
                        </label>
                        <input
                          type="number"
                          step="0.01"
                          required
                          value={formData.buyingPrice}
                          onChange={(e) => setFormData({...formData, buyingPrice: e.target.value})}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          قیمت کا طریقہ / Pricing Method
                        </label>
                        <div className="flex space-x-4">
                          <label className="flex items-center">
                            <input
                              type="radio"
                              name="pricingMethod"
                              value="perUnit"
                              checked={!formData.isCustomPrice}
                              onChange={() => setFormData({...formData, isCustomPrice: false})}
                              className="mr-2"
                            />
                            <span className="text-sm text-gray-700">فی یونٹ کے / Per Unit</span>
                          </label>
                          <label className="flex items-center">
                            <input
                              type="radio"
                              name="pricingMethod"
                              value="custom"
                              checked={formData.isCustomPrice}
                              onChange={() => setFormData({...formData, isCustomPrice: true})}
                              className="mr-2"
                            />
                            <span className="text-sm text-gray-700">مخصول قیمت / Custom Price</span>
                          </label>
                        </div>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          فروخت قیمت / Selling Price
                        </label>
                        <input
                          type="number"
                          step="0.01"
                          required
                          value={formData.sellingPrice}
                          onChange={(e) => setFormData({...formData, sellingPrice: e.target.value})}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          اسٹاک / Stock
                        </label>
                        <input
                          type="number"
                          required
                          value={formData.stock}
                          onChange={(e) => setFormData({...formData, stock: e.target.value})}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          کم از کم اسٹاک / Min Stock
                        </label>
                        <input
                          type="number"
                          value={formData.minStock}
                          onChange={(e) => setFormData({...formData, minStock: e.target.value})}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        اکائی / Unit
                      </label>
                      <select
                        value={formData.unit}
                        onChange={(e) => setFormData({...formData, unit: e.target.value})}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                      >
                        <option value="pcs">پیس / Pieces</option>
                        <option value="kg">کلوگرام / Kg</option>
                        <option value="ltr">لیٹر / Liter</option>
                        <option value="box">باکس / Box</option>
                        <option value="packet">پیکٹ / Packet</option>
                        <option value="dozen">درجن / Dozen</option>
                      </select>
                    </div>

                    {(formData.unit === 'box' || formData.unit === 'packet') && (
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          {formData.unit === 'box' ? 'ٹکام کی سائز / Box Size' : 'پیکٹ کی سائز / Packet Size'}
                        </label>
                        <input
                          type="text"
                          value={formData.boxSize}
                          onChange={(e) => setFormData({...formData, boxSize: e.target.value})}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                          placeholder={formData.unit === 'box' ? 'مثال 6x6, 12x12' : 'مثال 24x1'}
                        />
                      </div>
                    )}

                    {(formData.unit === 'box' || formData.unit === 'packet') && (
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">
                            {formData.unit === 'box' ? 'ٹکام میں ٹکڑ / Pieces per Box' : 'پیکٹ میں ٹکڑ / Pieces per Packet'}
                          </label>
                          <input
                            type="number"
                            value={formData.piecesPerBox}
                            onChange={(e) => setFormData({...formData, piecesPerBox: e.target.value})}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                            min="1"
                          />
                        </div>

                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">
                            وزن فی ٹکڑ / Weight per Piece (g)
                          </label>
                          <input
                            type="number"
                            step="0.001"
                            value={formData.weightPerPiece}
                            onChange={(e) => setFormData({...formData, weightPerPiece: e.target.value})}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                            placeholder="0.500"
                          />
                        </div>
                      </div>
                    )}

                    {formData.unit === 'kg' && (
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          خریداری قیمت / Buying Price (per kg)
                        </label>
                        <input
                          type="number"
                          step="0.01"
                          value={formData.buyingPrice}
                          onChange={(e) => setFormData({...formData, buyingPrice: e.target.value})}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                        />
                      </div>
                    )}

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        تفصیل / Description
                      </label>
                      <textarea
                        rows="3"
                        value={formData.description}
                        onChange={(e) => setFormData({...formData, description: e.target.value})}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                      />
                    </div>
                  </div>
                </div>

                <div className="bg-gray-50 px-4 py-3 sm:px-6 sm:flex sm:flex-row-reverse">
                  <button
                    type="submit"
                    className="w-full inline-flex justify-center rounded-lg border border-transparent shadow-sm px-4 py-2 bg-primary-600 text-base font-medium text-white hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 sm:ml-3 sm:w-auto sm:text-sm"
                  >
                    {editingProduct ? 'اپ ڈیٹ کریں / Update' : 'شامل کریں / Add'}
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

export default Products;
