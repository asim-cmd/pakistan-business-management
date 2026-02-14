import React, { useState, useEffect } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';
import { useLanguage } from '../../contexts/LanguageContext';
import {
  Plus,
  Search,
  ShoppingCart,
  DollarSign,
  Calendar,
  CreditCard,
  Smartphone,
  Building,
  QrCode,
  Trash2,
  PlusCircle,
  MinusCircle,
  Edit,
  FileText
} from 'lucide-react';

const Sales = () => {
  const { showUrdu } = useLanguage();
  const [sales, setSales] = useState([]);
  const [products, setProducts] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [showQRModal, setShowQRModal] = useState(false);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState('cash');
  const [qrCode, setQrCode] = useState('');
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [isCreditSale, setIsCreditSale] = useState(false);
  const [saleId, setSaleId] = useState(null);
  const [editingSale, setEditingSale] = useState(null);
  const [cart, setCart] = useState([]);

  useEffect(() => {
    fetchSales();
    fetchProducts();
  }, []);

  const fetchSales = async () => {
    try {
      const response = await axios.get('http://localhost:5000/api/sales');
      setSales(response.data);
    } catch (error) {
      toast.error('فروخت کی معلومات لانے میں خرابی / Error fetching sales');
    }
  };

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

  const addToCart = (product) => {
    const existingItem = cart.find(item => item.productId === product._id);
    
    if (existingItem) {
      if (existingItem.quantity < product.stock) {
        setCart(cart.map(item =>
          item.productId === product._id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        ));
      } else {
        toast.error('اسٹاک میں اتنی مقدار نہیں / Insufficient stock');
      }
    } else {
      setCart([...cart, {
        productId: product._id,
        name: product.name,
        price: product.sellingPrice,
        quantity: 1,
        maxStock: product.stock
      }]);
    }
  };

  const updateQuantity = (productId, change) => {
    const item = cart.find(item => item.productId === productId);
    if (!item) return;

    const newQuantity = item.quantity + change;
    
    if (newQuantity <= 0) {
      setCart(cart.filter(item => item.productId !== productId));
    } else if (newQuantity <= item.maxStock) {
      setCart(cart.map(item =>
        item.productId === productId
          ? { ...item, quantity: newQuantity }
          : item
      ));
    } else {
      toast.error('اسٹاک میں اتنی مقدار نہیں / Insufficient stock');
    }
  };

  const removeFromCart = (productId) => {
    setCart(cart.filter(item => item.productId !== productId));
  };

  const calculateTotal = () => {
    return cart.reduce((total, item) => total + (item.price * item.quantity), 0);
  };

  const handleSale = async () => {
    if (cart.length === 0) {
      toast.error('کوئی پروڈکٹ سلیکٹ نہیں گیا / No products selected');
      return;
    }

    try {
      const saleData = {
        items: cart.map(item => ({
          productId: item.productId,
          quantity: item.quantity
        })),
        customerName: customerName || 'Walk-in Customer',
        customerPhone: customerPhone || '',
        paymentMethod: selectedPaymentMethod,
        isCreditSale: isCreditSale,
        totalAmount: calculateTotal()
      };

      const response = await axios.post('http://localhost:5000/api/sales', saleData);
      
      // Reset form
      setCart([]);
      setCustomerName('');
      setCustomerPhone('');
      setSelectedPaymentMethod('cash');
      setIsCreditSale(false);
      setSaleId(null);
      setShowModal(false);
      
      // Refresh data
      fetchSales();
      fetchProducts();
      
      toast.success('فروخت کامیاب! / Sale successful!');
    } catch (error) {
      toast.error(error.response?.data?.message || 'فروخت میں خرابی / Error in sale');
    }
  };

  const generateQRCode = async () => {
    const totalAmount = calculateTotal();
    
    try {
      const response = await axios.post('http://localhost:5000/api/qrcode', {
        type: selectedPaymentMethod,
        number: selectedPaymentMethod === 'jazzcash' ? '03001234567' : '03121234567',
        amount: totalAmount
      });
      
      setQrCode(response.data.qrCode);
      setShowQRModal(true);
    } catch (error) {
      toast.error('QR کوڈ بنانے میں خرابی / Error generating QR code');
    }
  };

  const handleEdit = (sale) => {
    setEditingSale(sale);
    setCustomerName(sale.customerName || '');
    setCustomerPhone(sale.customerPhone || '');
    setSelectedPaymentMethod(sale.paymentMethod);
    setIsCreditSale(sale.isCreditSale);
    setShowModal(true);
  };

  const handleDelete = async (saleId) => {
    if (window.confirm('کیا آپ یقینی طور پر اس فروخت کو حذف کرنا چاہتے ہیں؟ / Are you sure you want to delete this sale?')) {
      try {
        await axios.delete(`http://localhost:5000/api/sales/${saleId}`);
        toast.success('فروخت حذف ہو گیا / Sale deleted');
        fetchSales();
      } catch (error) {
        toast.error('فروخت حذف کرنے میں خرابی / Error deleting sale');
      }
    }
  };

  const filteredSales = sales.filter(sale =>
    sale.customerName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    sale.customerPhone?.includes(searchTerm)
  );

  const paymentIcons = {
    cash: DollarSign,
    jazzcash: Smartphone,
    easypaisa: Smartphone,
    bank: Building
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
            {showUrdu ? 'فروخت' : 'Sales'}
          </h1>
          <p className="text-gray-600">
            {showUrdu ? 'فروخت کا انتظام / Manage sales' : 'Sales Management'}
          </p>
        </div>
        <div className="flex gap-2 mt-4 sm:mt-0">
          <button
            onClick={() => generateQRCode()}
            className="inline-flex items-center px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
          >
            <QrCode className="h-5 w-5 mr-2" />
            QR Payment
          </button>
          <button
            onClick={() => setShowModal(true)}
            className="inline-flex items-center px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700"
          >
            <Plus className="h-5 w-5 mr-2" />
            {showUrdu ? 'نیا فروخت / New Sale' : 'New Sale'}
          </button>
        </div>
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
        <input
          type="text"
          placeholder={showUrdu ? 'تلاش کریں / Search...' : 'Search...'}
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
        />
      </div>

      {/* Sales List */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  {showUrdu ? 'تاریخ / Date' : 'Date'}
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  {showUrdu ? 'گاہندار / Customer' : 'Customer'}
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  {showUrdu ? 'فون نمبر / Phone' : 'Phone'}
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  {showUrdu ? 'ادائیگی / Payment Method' : 'Payment Method'}
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  {showUrdu ? 'کل رقم / Total' : 'Total'}
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  {showUrdu ? 'منافع / Profit' : 'Profit'}
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  {showUrdu ? 'کارروائیاں / Actions' : 'Actions'}
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredSales.map((sale) => (
                <tr key={sale._id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {new Date(sale.date).toLocaleDateString('en-US')}
                  </td>
                  <td className="px-6 py-4">
                    <div>
                      <div className="text-sm font-medium text-gray-900">{sale.customerName}</div>
                      <div className="text-xs text-gray-500">{sale.customerPhone || 'N/A'}</div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {sale.paymentMethod}
                    {sale.isCreditSale ? (
                      <span className="inline-flex items-center px-2 py-1 bg-purple-100 text-purple-800 rounded-full text-xs">
                        {showUrdu ? 'ادھی گاہندار / Credit' : 'Credit'}
                      </span>
                    ) : (
                      <span className="inline-flex items-center px-2 py-1 bg-green-100 text-green-800 rounded-full text-xs">
                        {showUrdu ? 'نقد / Cash' : 'Cash'}
                      </span>
                    )}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                    Rs {sale.totalAmount.toLocaleString()}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-green-600">
                    Rs {sale.profit.toLocaleString()}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    <div className="flex space-x-2">
                      <button
                        onClick={() => handleEdit(sale)}
                        className="text-blue-600 hover:text-blue-900 inline-flex items-center px-3 py-1 rounded hover:bg-blue-50"
                      >
                        <Edit className="h-4 w-4 mr-1" />
                        {showUrdu ? 'ترمیم / Edit' : 'Edit'}
                      </button>
                      <button
                        onClick={() => handleDelete(sale._id)}
                        className="text-red-600 hover:text-red-900 inline-flex items-center px-3 py-1 rounded hover:bg-red-50"
                      >
                        <Trash2 className="h-4 w-4 mr-1" />
                        {showUrdu ? 'حذف کریں / Delete' : 'Delete'}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        
        {filteredSales.length === 0 && (
          <div className="text-center py-12">
            <ShoppingCart className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              {showUrdu ? 'کوئی فروخت نہیں ملی' : 'No sales yet'}
            </h3>
            <p className="text-gray-500">
              {showUrdu ? 'ابھی تک کوئی فروخت نہیں ہوئیں / No sales yet' : 'No sales yet'}
            </p>
          </div>
        )}
      </div>

      {/* New Sale Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 overflow-y-auto">
          <div className="flex items-center justify-center min-h-screen px-4 pt-4 pb-20 text-center sm:p-0">
            <div className="fixed inset-0 transition-opacity" onClick={() => setShowModal(false)}>
              <div className="absolute inset-0 bg-gray-500 opacity-75"></div>
            </div>

            <div className="relative inline-block align-bottom bg-white rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-4xl sm:w-full">
              <div className="bg-white px-4 pt-5 pb-4 sm:p-6">
                <h3 className="text-lg font-medium text-gray-900 mb-4 urdu-text">نیا فروخت / New Sale</h3>
                
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {/* Product Selection */}
                  <div>
                    <h4 className="font-medium text-gray-900 mb-3 urdu-text">پروڈکٹ سلیکٹ کریں / Select Products</h4>
                    <div className="relative mb-4">
                      <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                      <input
                        type="text"
                        placeholder="پروڈکٹ تلاش کریں / Search products..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                      />
                    </div>
                    <div className="space-y-2 max-h-96 overflow-y-auto">
                      {products.filter(product => 
                        product.stock > 0 && 
                        (product.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         product.category?.toLowerCase().includes(searchTerm.toLowerCase()))
                      ).map((product) => (
                        <div key={product._id} className="flex items-center justify-between p-3 border border-gray-200 rounded-lg hover:bg-gray-50">
                          <div className="flex-1">
                            <p className="font-medium text-gray-900">{product.name}</p>
                            <p className="text-sm text-gray-500">Rs {product.sellingPrice} • Stock: {product.stock}</p>
                          </div>
                          <button
                            onClick={() => addToCart(product)}
                            className="inline-flex items-center px-3 py-1 bg-primary-600 text-white text-sm rounded hover:bg-primary-700"
                          >
                            <PlusCircle className="h-4 w-4 mr-1" />
                            Add
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Cart */}
                  <div>
                    <h4 className="font-medium text-gray-900 mb-3 urdu-text">کارٹ / Cart</h4>
                    <div className="bg-gray-50 rounded-lg p-4">
                      {cart.length === 0 ? (
                        <div className="text-center py-8">
                          <ShoppingCart className="h-12 w-12 text-gray-400 mx-auto mb-3" />
                          <p className="text-gray-500">کارٹ خالی ہے / Cart is empty</p>
                        </div>
                      ) : (
                        <div>
                          <div className="space-y-3">
                            {cart.map((item) => (
                              <div key={item.productId} className="flex items-center justify-between p-3 bg-white rounded-lg border border-gray-200">
                                <div className="flex-1">
                                  <p className="font-medium text-gray-900">{item.name}</p>
                                  <p className="text-sm text-gray-500">Rs {item.price} × {item.quantity} = Rs {item.price * item.quantity}</p>
                                </div>
                                <div className="flex items-center space-x-2">
                                  <button
                                    onClick={() => updateQuantity(item.productId, -1)}
                                    className="p-1 text-gray-400 hover:text-gray-600"
                                  >
                                    <MinusCircle className="h-4 w-4" />
                                  </button>
                                  <span className="font-medium w-8 text-center">{item.quantity}</span>
                                  <button
                                    onClick={() => updateQuantity(item.productId, 1)}
                                    className="p-1 text-gray-400 hover:text-gray-600"
                                  >
                                    <PlusCircle className="h-4 w-4" />
                                  </button>
                                  <button
                                    onClick={() => removeFromCart(item.productId)}
                                    className="p-1 text-red-400 hover:text-red-600"
                                  >
                                    <Trash2 className="h-4 w-4" />
                                  </button>
                                </div>
                              </div>
                            ))}
                          </div>
                          
                          <div className="border-t pt-4 mt-4">
                            <div className="flex justify-between text-sm">
                              <span>سب ٹوٹل / Subtotal:</span>
                              <span>Rs {calculateTotal().toLocaleString()}</span>
                            </div>
                            <div className="flex justify-between text-sm">
                              <span>ٹیکس / Tax (0%):</span>
                              <span>Rs 0</span>
                            </div>
                            <div className="flex justify-between font-bold text-lg border-t pt-2">
                              <span>کل رقم / Total:</span>
                              <span className="text-green-600">Rs {calculateTotal().toLocaleString()}</span>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* Customer Information */}
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      {isCreditSale ? 'ادھی گاہندار / Credit Details' : 'گاہندار کی تفصیلات / Customer Details'}
                    </label>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          گاہندار کا نام / Customer Name
                        </label>
                        <input
                          type="text"
                          value={customerName}
                          onChange={(e) => setCustomerName(e.target.value)}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                          placeholder="محمد علی"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          فون نمبر / Phone Number
                        </label>
                        <input
                          type="text"
                          value={customerPhone}
                          onChange={(e) => setCustomerPhone(e.target.value)}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                          placeholder="03001234567"
                        />
                      </div>
                    </div>
                  </div>
                  
                  {/* Credit Sale Toggle */}
                  <div className="flex items-center">
                    <input
                      type="checkbox"
                      id="creditSale"
                      checked={isCreditSale}
                      onChange={(e) => setIsCreditSale(e.target.checked)}
                      className="mr-2"
                    />
                    <label htmlFor="creditSale" className="text-sm text-gray-700">
                      ادھی گاہندار / Credit Sale (Udhaar)
                    </label>
                  </div>
                </div>

                {/* Payment Method */}
                <div className="mt-6">
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    ادائیگی کا طریقہ / Payment Method
                  </label>
                  <select
                    value={selectedPaymentMethod}
                    onChange={(e) => setSelectedPaymentMethod(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                  >
                    <option value="cash">نقد / Cash</option>
                    <option value="jazzcash">جاز کیش / JazzCash</option>
                    <option value="easypaisa">ایزی پیسا / EasyPaisa</option>
                    <option value="bank">بینک ٹرانسفر / Bank Transfer</option>
                  </select>
                </div>
              </div>

              <div className="bg-gray-50 px-4 py-3 sm:px-6 sm:flex sm:flex-row-reverse">
                <button
                  onClick={handleSale}
                  disabled={cart.length === 0}
                  className="w-full inline-flex justify-center rounded-lg border border-transparent shadow-sm px-4 py-2 bg-primary-600 text-base font-medium text-white hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 sm:ml-3 sm:w-auto sm:text-sm disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  فروخت مکمل کریں / Complete Sale
                </button>
                <button
                  onClick={() => setShowModal(false)}
                  className="mt-3 w-full inline-flex justify-center rounded-lg border border-gray-300 shadow-sm px-4 py-2 bg-white text-base font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 sm:mt-0 sm:ml-3 sm:w-auto sm:text-sm"
                >
                  کینسل / Cancel
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* QR Code Modal */}
      {showQRModal && (
        <div className="fixed inset-0 z-50 overflow-y-auto">
          <div className="flex items-center justify-center min-h-screen px-4 pt-4 pb-20 text-center sm:p-0">
            <div className="fixed inset-0 transition-opacity" onClick={() => setShowQRModal(false)}>
              <div className="absolute inset-0 bg-gray-500 opacity-75"></div>
            </div>

            <div className="relative inline-block align-bottom bg-white rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-md sm:w-full">
              <div className="bg-white px-4 pt-5 pb-4 sm:p-6">
                <h3 className="text-lg font-medium text-gray-900 mb-4 urdu-text">پیمنٹ QR کوڈ / Payment QR Code</h3>
                
                <div className="text-center">
                  {qrCode && (
                    <img src={qrCode} alt="Payment QR Code" className="mx-auto mb-4" />
                  )}
                  <p className="text-sm text-gray-600 mb-4">
                    اس QR کوڈ کو اسکین کر کے ادائیگی کریں / Scan this QR code to make payment
                  </p>
                  <div className="text-sm text-gray-500">
                    <p>کل رقم / Total Amount: Rs {calculateTotal().toLocaleString()}</p>
                    <p>ادائیگی کا طریقہ / Payment Method: {selectedPaymentMethod}</p>
                  </div>
                </div>
              </div>

              <div className="bg-gray-50 px-4 py-3 sm:px-6 sm:flex sm:flex-row-reverse">
                <button
                  onClick={() => setShowQRModal(false)}
                  className="w-full inline-flex justify-center rounded-lg border border-transparent shadow-sm px-4 py-2 bg-primary-600 text-base font-medium text-white hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 sm:w-auto sm:text-sm"
                >
                  ٹھیک ہے / Done
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Sales;
