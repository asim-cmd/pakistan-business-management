import React, { useState, useRef } from 'react';
import { Search, Package, Plus, X, ShoppingCart } from 'lucide-react';

const ProductSelector = ({ products, onProductSelect, searchTerm, onSearchChange }) => {
  const [draggedProduct, setDraggedProduct] = useState(null);
  const [isDraggingOver, setIsDraggingOver] = useState(false);
  const dragCounter = useRef(0);

  const handleDragStart = (e, product) => {
    setDraggedProduct(product);
    e.dataTransfer.effectAllowed = 'copy';
    e.dataTransfer.setData('text/plain', JSON.stringify(product));
  };

  const handleDragEnd = () => {
    setDraggedProduct(null);
    dragCounter.current = 0;
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'copy';
    dragCounter.current++;
    setIsDraggingOver(true);
  };

  const handleDragLeave = (e) => {
    dragCounter.current--;
    if (dragCounter.current === 0) {
      setIsDraggingOver(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDraggingOver(false);
    dragCounter.current = 0;
    
    try {
      const productData = JSON.parse(e.dataTransfer.getData('text/plain'));
      if (productData && onProductSelect) {
        onProductSelect(productData);
      }
    } catch (error) {
      console.error('Error parsing dropped product:', error);
    }
  };

  const filteredProducts = products.filter(product =>
    product.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    product.category?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    product.barcode?.includes(searchTerm)
  );

  const getStockStatus = (product) => {
    if (product.stock === 0) {
      return { color: 'bg-red-100 text-red-800', text: 'Out of Stock' };
    } else if (product.stock <= product.minStock) {
      return { color: 'bg-yellow-100 text-yellow-800', text: 'Low Stock' };
    } else {
      return { color: 'bg-green-100 text-green-800', text: 'In Stock' };
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
      <div className="mb-4">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
          <input
            type="text"
            placeholder="پروڈکٹ تلاش کریں یا ڈریگ کریں / Search or drag products here..."
            value={searchTerm}
            onChange={(e) => onSearchChange(e.target.value)}
            className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
          />
        </div>
      </div>

      {/* Drop Zone */}
      <div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={`mb-6 p-8 border-2 border-dashed rounded-lg transition-all duration-200 ${
          isDraggingOver 
            ? 'border-primary-500 bg-primary-50 scale-105' 
            : 'border-gray-300 bg-gray-50 hover:border-gray-400'
        }`}
      >
        <div className="text-center">
          <ShoppingCart className="h-12 w-12 text-gray-400 mx-auto mb-3" />
          <h3 className="text-lg font-semibold text-gray-700 mb-2">
            {isDraggingOver ? 'چھوریں چھوریں / Release to Add' : 'پروڈکٹ یہاں ڈریگ کریں / Drag Products Here'}
          </h3>
          <p className="text-sm text-gray-500">
            {isDraggingOver 
              ? 'پروڈکٹ شامل ہو جائے گا / Product will be added'
              : 'پروڈکٹس کو کارٹ میں ڈریگ کریں اور یہاں چھوریں / Drag products from cart and drop here'
            }
          </p>
        </div>
      </div>

      {/* Quick Add Products */}
      <div className="mb-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-3">تیازی شامل کریں / Quick Add</h3>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
          {filteredProducts.slice(0, 8).map((product) => {
            const stockStatus = getStockStatus(product);
            
            return (
              <div
                key={product._id}
                draggable
                onDragStart={(e) => handleDragStart(e, product)}
                onDragEnd={handleDragEnd}
                className="bg-white border border-gray-200 rounded-lg p-3 cursor-move hover:shadow-md transition-all duration-200 hover:scale-105"
              >
                <div className="flex items-start justify-between mb-2">
                  <h4 className="text-sm font-medium text-gray-900 flex-1">{product.name}</h4>
                  <button
                    onClick={() => onProductSelect(product)}
                    className="p-1 text-primary-600 hover:text-primary-800 hover:bg-primary-50 rounded"
                    title="کارٹ میں شامل کریں / Add to cart"
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                </div>
                
                <div className="space-y-1">
                  <div className="flex justify-between items-center">
                    <span className="text-xs text-gray-500">قیمت:</span>
                    <span className="text-sm font-bold text-green-600">Rs {product.sellingPrice.toLocaleString()}</span>
                  </div>
                  
                  <div className="flex justify-between items-center">
                    <span className="text-xs text-gray-500">اسٹاک:</span>
                    <span className="text-sm font-medium">{product.stock} {product.unit}</span>
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${stockStatus.color}`}>
                      {stockStatus.text}
                    </span>
                    {product.image && (
                      <img 
                        src={`http://localhost:5001/uploads/${product.image}`}
                        alt={product.name}
                        className="h-8 w-8 rounded object-cover"
                      />
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Categories */}
      <div>
        <h3 className="text-lg font-semibold text-gray-900 mb-3">زمرہ بذریعہ / Categories</h3>
        <div className="flex flex-wrap gap-2">
          {['All', 'Food', 'Beverages', 'Electronics', 'Clothing', 'Other'].map((category) => (
            <button
              key={category}
              onClick={() => onSearchChange(category)}
              className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
                searchTerm.toLowerCase() === category.toLowerCase()
                  ? 'bg-primary-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              {category === 'All' ? 'تمام' : category}
            </button>
          ))}
        </div>
      </div>

      {/* Popular Products */}
      <div className="mt-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-3">مشہور پروڈکٹس / Popular Products</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {filteredProducts
            .filter(p => p.stock > 0)
            .sort((a, b) => b.stock - a.stock)
            .slice(0, 6)
            .map((product) => (
              <div
                key={product._id}
                draggable
                onDragStart={(e) => handleDragStart(e, product)}
                onDragEnd={handleDragEnd}
                onClick={() => onProductSelect(product)}
                className="bg-gradient-to-r from-primary-50 to-secondary-50 border border-primary-200 rounded-lg p-4 cursor-pointer hover:shadow-lg transition-all duration-200 hover:scale-105"
              >
                <div className="flex items-center space-x-3">
                  {product.image && (
                    <img 
                      src={`http://localhost:5001/uploads/${product.image}`}
                      alt={product.name}
                      className="h-12 w-12 rounded-lg object-cover"
                    />
                  )}
                  <div className="flex-1">
                    <h4 className="text-sm font-bold text-gray-900">{product.name}</h4>
                    <p className="text-xs text-gray-600">{product.category}</p>
                    <div className="flex justify-between items-center mt-1">
                      <span className="text-lg font-bold text-primary-600">Rs {product.sellingPrice.toLocaleString()}</span>
                      <span className="text-xs bg-green-100 text-green-800 px-2 py-1 rounded-full">
                        {product.stock} {product.unit}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            ))}
        </div>
      </div>
    </div>
  );
};

export default ProductSelector;
