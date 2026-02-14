import React, { useState, useEffect } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';
import {
  Package,
  AlertTriangle,
  TrendingUp,
  TrendingDown,
  Search,
  Filter,
  Edit,
  Trash2,
  Plus,
  BarChart3
} from 'lucide-react';

const InventoryManagement = () => {
  const [products, setProducts] = useState([]);
  const [lowStockProducts, setLowStockProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [stockFilter, setStockFilter] = useState('all');
  const [showAlerts, setShowAlerts] = useState(true);

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    try {
      const response = await axios.get('http://localhost:5001/api/products');
      const productsData = response.data;
      setProducts(productsData);
      
      // Calculate low stock items
      const lowStock = productsData.filter(product => 
        product.stock <= product.minStock
      );
      setLowStockProducts(lowStock);
    } catch (error) {
      toast.error('پروڈکٹس لانے میں خرابی / Error fetching products');
    } finally {
      setLoading(false);
    }
  };

  const filteredProducts = products.filter(product => {
    const matchesSearch = product.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         product.category?.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStock = stockFilter === 'all' ||
                         (stockFilter === 'low' && product.stock <= product.minStock) ||
                         (stockFilter === 'normal' && product.stock > product.minStock) ||
                         (stockFilter === 'out' && product.stock === 0);
    
    return matchesSearch && matchesStock;
  });

  const getStockStatus = (product) => {
    if (product.stock === 0) {
      return { status: 'Out of Stock', color: 'bg-red-100 text-red-800', icon: AlertTriangle };
    } else if (product.stock <= product.minStock) {
      return { status: 'Low Stock', color: 'bg-yellow-100 text-yellow-800', icon: AlertTriangle };
    } else {
      return { status: 'In Stock', color: 'bg-green-100 text-green-800', icon: Package };
    }
  };

  const getStockPercentage = (product) => {
    return Math.round((product.stock / (product.minStock * 2)) * 100);
  };

  const handleStockUpdate = async (productId, newStock) => {
    try {
      await axios.put(`http://localhost:5001/api/products/${productId}`, {
        stock: parseInt(newStock)
      });
      toast.success('اسٹاک اپ ڈیٹ ہو گیا / Stock updated');
      fetchProducts();
    } catch (error) {
      toast.error('اسٹاک اپ ڈیٹ کرنے میں خرابی / Error updating stock');
    }
  };

  const calculateInventoryValue = () => {
    return products.reduce((total, product) => 
      total + (product.stock * product.sellingPrice), 0
    );
  };

  const calculatePotentialRevenue = () => {
    return products.reduce((total, product) => 
      total + (product.stock * product.sellingPrice), 0
    );
  };

  const calculateCostValue = () => {
    return products.reduce((total, product) => 
      total + (product.stock * product.buyingPrice), 0
    );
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
          <h1 className="text-2xl font-bold text-gray-900 urdu-text">انوینٹری مینجمنٹ</h1>
          <p className="text-gray-600">اسٹاک کا انتظام اور الرٹس / Inventory management and alerts</p>
        </div>
        <div className="flex gap-2 mt-4 sm:mt-0">
          <button
            onClick={() => setShowAlerts(!showAlerts)}
            className={`inline-flex items-center px-4 py-2 rounded-lg transition-colors ${
              showAlerts 
                ? 'bg-red-600 text-white hover:bg-red-700' 
                : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
            }`}
          >
            <AlertTriangle className="h-5 w-5 mr-2" />
            {showAlerts ? 'الرٹس چھائیں' : 'الرٹس پھلائیں'}
          </button>
        </div>
      </div>

      {/* Low Stock Alerts */}
      {showAlerts && lowStockProducts.length > 0 && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <div className="flex items-center">
            <AlertTriangle className="h-6 w-6 text-red-600 mr-3" />
            <div>
              <h3 className="text-lg font-semibold text-red-800 urdu-text">
                کم اسٹاک الرٹ / Low Stock Alerts
              </h3>
              <p className="text-red-600">
                {lowStockProducts.length} پروڈکٹس کم اسٹاک پر ہیں۔ فوری طور پر آرڈر دیں!
                {lowStockProducts.length} products are running low on stock. Order immediately!
              </p>
              <div className="mt-2 space-y-1">
                {lowStockProducts.slice(0, 3).map(product => (
                  <div key={product._id} className="text-sm text-red-700">
                    • {product.name} (صرف {product.stock} {product.unit} بچے ہیں / Only {product.stock} {product.unit} left)
                  </div>
                ))}
                {lowStockProducts.length > 3 && (
                  <div className="text-sm text-red-600">
                    • اور {lowStockProducts.length - 3} مزید پروڈکٹس...
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Inventory Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center">
            <div className="p-3 bg-blue-100 rounded-full">
              <Package className="h-6 w-6 text-blue-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">کل پروڈکٹس</p>
              <p className="text-2xl font-bold text-gray-900">{products.length}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center">
            <div className="p-3 bg-green-100 rounded-full">
              <TrendingUp className="h-6 w-6 text-green-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">انوینٹری ویلیو</p>
              <p className="text-2xl font-bold text-gray-900">
                Rs {calculateInventoryValue().toLocaleString()}
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center">
            <div className="p-3 bg-purple-100 rounded-full">
              <BarChart3 className="h-6 w-6 text-purple-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">ممکنہ منافع</p>
              <p className="text-2xl font-bold text-gray-900">
                Rs {(calculateInventoryValue() - calculateCostValue()).toLocaleString()}
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center">
            <div className="p-3 bg-red-100 rounded-full">
              <AlertTriangle className="h-6 w-6 text-red-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">کم اسٹاک</p>
              <p className="text-2xl font-bold text-red-600">{lowStockProducts.length}</p>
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
            placeholder="پروڈکٹ تلاش کریں / Search products..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
          />
        </div>
        <select
          value={stockFilter}
          onChange={(e) => setStockFilter(e.target.value)}
          className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
        >
          <option value="all">تمام پروڈکٹس / All Products</option>
          <option value="low">کم اسٹاک / Low Stock</option>
          <option value="normal">نارمل اسٹاک / Normal Stock</option>
          <option value="out">ختم اسٹاک / Out of Stock</option>
        </select>
        <button className="inline-flex items-center px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50">
          <Filter className="h-5 w-5 mr-2" />
           فلٹر / Filter
        </button>
      </div>

      {/* Products Table */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  پروڈکٹ / Product
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  زمرہ / Category
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  اسٹاک / Stock
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  قیمت / Price
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  ویلیو / Value
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  اسٹیٹس / Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  کارروائیاں / Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredProducts.map((product) => {
                const stockStatus = getStockStatus(product);
                const stockPercentage = getStockPercentage(product);
                
                return (
                  <tr key={product._id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        {product.image && (
                          <img 
                            src={`http://localhost:5001/uploads/${product.image}`} 
                            alt={product.name}
                            className="h-10 w-10 rounded-lg mr-3 object-cover"
                          />
                        )}
                        <div>
                          <div className="text-sm font-medium text-gray-900">{product.name}</div>
                          <div className="text-xs text-gray-500">{product.unit}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {product.category}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center space-x-2">
                        <input
                          type="number"
                          value={product.stock}
                          onChange={(e) => handleStockUpdate(product._id, e.target.value)}
                          className="w-16 px-2 py-1 text-sm border border-gray-300 rounded focus:ring-1 focus:ring-primary-500"
                          min="0"
                        />
                        <div className="flex items-center">
                          <div className="w-16 bg-gray-200 rounded-full h-2">
                            <div 
                              className={`h-2 rounded-full ${
                                stockPercentage > 50 ? 'bg-green-500' :
                                stockPercentage > 25 ? 'bg-yellow-500' : 'bg-red-500'
                              }`}
                              style={{ width: `${Math.min(stockPercentage, 100)}%` }}
                            ></div>
                          </div>
                          <span className="ml-2 text-xs text-gray-600">{stockPercentage}%</span>
                        </div>
                      </div>
                      <div className="text-xs text-gray-500">
                        مینیمم: {product.minStock} {product.unit}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      <div>
                        <div>Rs {product.sellingPrice.toLocaleString()}</div>
                        <div className="text-xs text-gray-500">خرچ: Rs {product.buyingPrice.toLocaleString()}</div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                      Rs {(product.stock * product.sellingPrice).toLocaleString()}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${stockStatus.color}`}>
                        <stockStatus.icon className="h-3 w-3 mr-1" />
                        {stockStatus.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <div className="flex space-x-2">
                        <button
                          onClick={() => {/* Navigate to product edit */}}
                          className="text-blue-600 hover:text-blue-900"
                          title="ایڈیٹ کریں / Edit"
                        >
                          <Edit className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => {/* Quick order */}}
                          className="text-green-600 hover:text-green-900"
                          title="تیازی آرڈر کریں / Quick Order"
                        >
                          <Plus className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        
        {filteredProducts.length === 0 && (
          <div className="text-center py-12">
            <Package className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">کوئی پروڈکٹ نہیں ملے</h3>
            <p className="text-gray-500">ابھی تک کوئی پروڈکٹ نہیں ہیں / No products found</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default InventoryManagement;
