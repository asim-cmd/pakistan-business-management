import React, { useState, useEffect } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';
import {
  Plus,
  Search,
  ShoppingCart,
  DollarSign,
  Calendar,
  User,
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
import ProductSelector from '../ProductSelector/ProductSelector';

const Sales = () => {
  const [sales, setSales] = useState([]);
  const [products, setProducts] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [showQRModal, setShowQRModal] = useState(false);
  const [showInvoiceModal, setShowInvoiceModal] = useState(false);
  const [currentInvoice, setCurrentInvoice] = useState(null);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState('cash');
  const [qrCode, setQrCode] = useState('');
  const [customerInfo, setCustomerInfo] = useState({
    name: '',
    phone: ''
  });
  const [customerSuggestions, setCustomerSuggestions] = useState([]);
  const [showCustomerSuggestions, setShowCustomerSuggestions] = useState(false);

  const [cart, setCart] = useState([]);

  useEffect(() => {
    fetchSales();
    fetchProducts();
  }, []);

  const fetchSales = async () => {
    try {
      const response = await axios.get('http://localhost:5001/api/sales');
      setSales(response.data);
      
      // Extract unique customers for suggestions
      const uniqueCustomers = [...new Set(response.data.map(sale => sale.customerName).filter(Boolean))];
      setCustomerSuggestions(uniqueCustomers);
    } catch (error) {
      toast.error('فروخت کی معلومات لانے میں خرابی / Error fetching sales');
    }
  };

  const fetchProducts = async () => {
    try {
      const response = await axios.get('http://localhost:5001/api/products');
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

  const handleCustomerNameChange = (e) => {
    const name = e.target.value;
    setCustomerInfo({...customerInfo, name});
    
    // Show suggestions if there's input
    if (name.length > 0) {
      setShowCustomerSuggestions(true);
    } else {
      setShowCustomerSuggestions(false);
    }
  };

  const selectCustomer = (customerName) => {
    // Find customer's previous purchases
    const customerSales = sales.filter(sale => sale.customerName === customerName);
    const customerPhone = customerSales.length > 0 ? customerSales[0].customerPhone : '';
    
    setCustomerInfo({
      name: customerName,
      phone: customerPhone || ''
    });
    setShowCustomerSuggestions(false);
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
        customerName: customerInfo.name,
        customerPhone: customerInfo.phone,
        paymentMethod: selectedPaymentMethod
      };

      const response = await axios.post('http://localhost:5001/api/sales', saleData);
      
      // Generate invoice data
      const invoiceData = {
        ...response.data,
        items: cart.map(item => ({
          ...item,
          product: products.find(p => p._id === item.productId)
        })),
        customerInfo,
        paymentMethod: selectedPaymentMethod,
        date: new Date().toISOString()
      };
      
      setCurrentInvoice(invoiceData);
      setShowInvoiceModal(true);
      
      // Reset form
      setCart([]);
      setCustomerInfo({ name: '', phone: '' });
      setSelectedPaymentMethod('cash');
      setShowModal(false);
      
      // Refresh data
      fetchSales();
      fetchProducts();
      
      toast.success('فروخت کامیاب! انوائس بن گیا / Sale successful! Invoice generated');
    } catch (error) {
      toast.error(error.response?.data?.message || 'فروخت میں خرابی / Error in sale');
    }
  };

  const generateQRCode = async () => {
    if (!customerInfo.name) {
      toast.error('پہلے کسٹمر کا نام درج کریں / Please enter customer name first');
      return;
    }

    const totalAmount = calculateTotal();
    
    try {
      const response = await axios.post('http://localhost:5001/api/qrcode', {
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

  const downloadInvoice = () => {
    if (!currentInvoice) return;

    const invoiceContent = `
INVOICE - پاکستان بزنس مینجمنٹ
==========================================

Bill To: ${currentInvoice.customerInfo?.name || 'Walk-in Customer'}
${currentInvoice.customerInfo?.phone ? `Phone: ${currentInvoice.customerInfo.phone}` : ''}

Date: ${new Date().toLocaleDateString('ur-PK')}
Invoice #: INV-${Date.now().toString().slice(-6)}

==========================================
ITEMS DESCRIPTION:
${currentInvoice.items?.map(item => 
  `${item.name} - Rs ${item.price} × ${item.quantity} = Rs ${item.price * item.quantity}`
).join('\n')}

==========================================
SUBTOTAL: Rs ${calculateTotal().toLocaleString()}
TAX (0%): Rs 0
TOTAL: Rs ${calculateTotal().toLocaleString()}

Payment Method: ${currentInvoice.paymentMethod}

==========================================
Thank you for your business!
شکریہ ہے! / Thank you!
    `;

    const blob = new Blob([invoiceContent], { type: 'text/plain;charset=utf-8' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `invoice-${Date.now()}.txt`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    toast.success('انوائس ڈاؤن لوڈ ہو گیا / Invoice downloaded');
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
          <h1 className="text-2xl font-bold text-gray-900 urdu-text">فروخت</h1>
          <p className="text-gray-600">فروخت کا انتظام / Manage sales</p>
        </div>
        <div className="flex gap-2 mt-4 sm:mt-0">
          <button
            onClick={() => generateQRCode('jazzcash')}
            className="inline-flex items-center px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
          >
            <QrCode className="h-5 w-5 mr-2" />
            JazzCash QR
          </button>
          <button
            onClick={() => setShowModal(true)}
            className="inline-flex items-center px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700"
          >
            <Plus className="h-5 w-5 mr-2" />
            نیا فروخت / New Sale
          </button>
        </div>
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
        <input
          type="text"
          placeholder="گاہک تلاش کریں / Search customer..."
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
                  تاریخ / Date
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  گاہک / Customer
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  پروڈکٹس / Products
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  ادائیگی / Payment
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  کل رقم / Total
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  منافع / Profit
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  کارروائیاں / Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredSales.map((sale) => {
                const PaymentIcon = paymentIcons[sale.paymentMethod] || DollarSign;
                return (
                  <tr key={sale._id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {new Date(sale.date).toLocaleDateString('ur-PK')}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div>
                        <div className="text-sm font-medium text-gray-900">
                          {sale.customerName || 'واک ان گاہک / Walk-in Customer'}
                        </div>
                        {sale.customerPhone && (
                          <div className="text-sm text-gray-500">{sale.customerPhone}</div>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-sm text-gray-900">
                        {sale.items.length} پروڈکٹس / {sale.items.length} items
                      </div>
                      <div className="text-xs text-gray-500">
                        {sale.items.slice(0, 2).map((item, index) => {
                          const product = products.find(p => p._id === item.productId);
                          return product ? `${product.name} (${item.quantity})` : item.productId;
                        }).join(', ')}
                        {sale.items.length > 2 && '...'}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <PaymentIcon className="h-4 w-4 text-gray-400 mr-2" />
                        <span className="text-sm text-gray-900 capitalize">
                          {sale.paymentMethod}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                      Rs {sale.totalAmount.toLocaleString()}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-green-600 font-medium">
                      Rs {sale.profit.toLocaleString()}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <div className="flex space-x-2">
                        <button
                          onClick={() => downloadInvoice()}
                          className="text-green-600 hover:text-green-900"
                          title="انوائس ڈاؤن لوڈ کریں / Download Invoice"
                        >
                          <FileText className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        
        {filteredSales.length === 0 && (
          <div className="text-center py-12">
            <ShoppingCart className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">کوئی فروخت نہیں ملی</h3>
            <p className="text-gray-500">ابھی تک کوئی فروخت نہیں ہوئیں / No sales yet</p>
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

            <div className="relative inline-block align-bottom bg-white rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-6xl sm:w-full">
              <div className="bg-white px-4 pt-5 pb-4 sm:p-6">
                <h3 className="text-lg font-medium text-gray-900 mb-4 urdu-text">نیا فروخت / New Sale</h3>
                
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {/* Product Selector */}
                  <div>
                    <h4 className="font-medium text-gray-900 mb-3 urdu-text">پروڈکٹ سلیکٹر / Product Selector</h4>
                    <ProductSelector
                      products={products.filter(product => product.stock > 0)}
                      onProductSelect={addToCart}
                      searchTerm={searchTerm}
                      onSearchChange={setSearchTerm}
                    />
                  </div>

                  {/* Cart / Invoice */}
                  <div>
                    <h4 className="font-medium text-gray-900 mb-3 urdu-text">انوائس / Invoice</h4>
                    <div className="bg-gray-50 rounded-lg p-4 mb-4">
                      {cart.length === 0 ? (
                        <div className="text-center py-8">
                          <ShoppingCart className="h-12 w-12 text-gray-400 mx-auto mb-3" />
                          <p className="text-gray-500">کارٹ خالی ہے / Cart is empty</p>
                          <p className="text-sm text-gray-400">پروڈکٹس شامل کریں / Add products</p>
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

                {/* Customer Info & Payment */}
                <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      گاہک کا نام / Customer Name
                    </label>
                    <div className="relative">
                      <input
                        type="text"
                        value={customerInfo.name}
                        onChange={handleCustomerNameChange}
                        onFocus={() => setShowCustomerSuggestions(true)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                        placeholder="Type customer name..."
                      />
                      {showCustomerSuggestions && customerSuggestions.length > 0 && (
                        <div className="absolute z-10 w-full mt-1 bg-white border border-gray-300 rounded-lg shadow-lg max-h-40 overflow-y-auto">
                          {customerSuggestions
                            .filter(name => name.toLowerCase().includes(name.toLowerCase()))
                            .map((name, index) => (
                              <button
                                key={index}
                                type="button"
                                onClick={() => selectCustomer(name)}
                                className="w-full text-left px-3 py-2 hover:bg-gray-100 border-b border-gray-100 last:border-b-0"
                              >
                                <div className="font-medium">{name}</div>
                                <div className="text-xs text-gray-500">
                                  Previous purchases: {sales.filter(s => s.customerName === name).length}
                                </div>
                              </button>
                            ))}
                        </div>
                      )}
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      فون نمبر / Phone Number
                    </label>
                    <input
                      type="tel"
                      value={customerInfo.phone}
                      onChange={(e) => setCustomerInfo({...customerInfo, phone: e.target.value})}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                      placeholder="0300-1234567"
                    />
                  </div>

                  <div>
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

      {/* Invoice Modal */}
      {showInvoiceModal && currentInvoice && (
        <div className="fixed inset-0 z-50 overflow-y-auto">
          <div className="flex items-center justify-center min-h-screen px-4 pt-4 pb-20 text-center sm:p-0">
            <div className="fixed inset-0 transition-opacity" onClick={() => setShowInvoiceModal(false)}>
              <div className="absolute inset-0 bg-gray-500 opacity-75"></div>
            </div>

            <div className="relative inline-block align-bottom bg-white rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-2xl sm:w-full">
              <div className="bg-white px-4 pt-5 pb-4 sm:p-6">
                <div className="flex justify-between items-center mb-4">
                  <h3 className="text-lg font-medium text-gray-900 urdu-text">انوائس / Invoice</h3>
                  <div className="flex space-x-2">
                    <button
                      onClick={downloadInvoice}
                      className="inline-flex items-center px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
                    >
                      <FileText className="h-4 w-4 mr-2" />
                      ڈاؤن لوڈ کریں / Download
                    </button>
                    <button
                      onClick={() => setShowInvoiceModal(false)}
                      className="inline-flex items-center px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700"
                    >
                      ×
                    </button>
                  </div>
                </div>
                
                <div className="bg-gray-50 rounded-lg p-6">
                  <div className="space-y-4">
                    <div className="flex justify-between">
                      <span className="font-medium">انوائس نمبر / Invoice #:</span>
                      <span>INV-{Date.now().toString().slice(-6)}</span>
                    </div>
                    
                    <div className="flex justify-between">
                      <span className="font-medium">تاریخ / Date:</span>
                      <span>{new Date().toLocaleDateString('ur-PK')}</span>
                    </div>
                    
                    <div className="flex justify-between">
                      <span className="font-medium">گاہک / Customer:</span>
                      <span>{currentInvoice.customerInfo?.name || 'Walk-in Customer'}</span>
                    </div>
                    
                    <div className="border-t pt-4">
                      <h4 className="font-medium mb-3">آئٹمز / Items:</h4>
                      <div className="space-y-2">
                        {currentInvoice.items?.map((item, index) => (
                          <div key={index} className="flex justify-between">
                            <div>
                              <div className="font-medium">{item.name}</div>
                              <div className="text-sm text-gray-500">Rs {item.price} × {item.quantity}</div>
                            </div>
                            <div className="text-right">
                              <div className="font-medium">Rs {item.price * item.quantity}</div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                    
                    <div className="border-t pt-4">
                      <div className="flex justify-between">
                        <span className="font-medium">سب ٹوٹل / Subtotal:</span>
                        <span>Rs {calculateTotal().toLocaleString()}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="font-medium">ٹیکس / Tax:</span>
                        <span>Rs 0</span>
                      </div>
                      <div className="flex justify-between font-bold text-lg">
                        <span>کل رقم / Total:</span>
                        <span className="text-green-600">Rs {calculateTotal().toLocaleString()}</span>
                      </div>
                    </div>
                    
                    <div className="border-t pt-4">
                      <div className="flex justify-between">
                        <span className="font-medium">ادائیگی کا طریقہ / Payment Method:</span>
                        <span className="capitalize">{currentInvoice.paymentMethod}</span>
                      </div>
                    </div>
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

export default Sales;
