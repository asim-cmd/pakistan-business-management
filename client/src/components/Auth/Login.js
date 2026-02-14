import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { useLanguage } from '../../contexts/LanguageContext';
import { Eye, EyeOff, Store, Mail, Lock, User, Phone } from 'lucide-react';
import { validatePakistaniPhone, validateEmail, sanitizeInput } from '../../utils/validation';
import { USE_MOCK_DATA, mockLogin } from '../../utils/api';

const Login = () => {
  const { showUrdu } = useLanguage();
  const [formData, setFormData] = useState({
    email: '',
    phone: '',
    password: ''
  });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});
  
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => {
    const { name, value } = e.target;
    
    // Sanitize input to prevent XSS
    const sanitizedValue = sanitizeInput(value);
    
    // Clear previous errors when user starts typing
    setErrors(prev => ({ ...prev, [name]: '' }));
    
    setFormData(prev => ({
      ...prev,
      [name]: sanitizedValue
    }));
  };

  const validateForm = () => {
    const newErrors = {};
    
    // Validate email
    const emailValidation = validateEmail(formData.email);
    if (!emailValidation.isValid) {
      newErrors.email = emailValidation.error;
    }
    
    // Validate phone (optional but if provided, must be valid)
    if (formData.phone) {
      const phoneValidation = validatePakistaniPhone(formData.phone);
      if (!phoneValidation.isValid) {
        newErrors.phone = phoneValidation.error;
      }
    }
    
    // Validate password
    if (!formData.password || formData.password.length < 6) {
      newErrors.password = showUrdu ? 'پاس ورڈ کم از 6 حروف ہونا چاہیے' : 'Password must be at least 6 characters';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }
    
    setLoading(true);

    try {
      let result;
      
      if (USE_MOCK_DATA) {
        // Use mock data for deployed version
        result = await mockLogin(formData.email, formData.password);
      } else {
        // Use real API for local development
        result = await login(formData.email, formData.password);
      }
      
      if (result.success) {
        navigate('/dashboard');
      } else {
        setErrors({ general: result.message || (showUrdu ? 'لاگ ان ہو گئی' : 'Login failed') });
      }
    } catch (error) {
      setErrors({ general: showUrdu ? 'سرورر کا مسئلہ ہے' : 'Server error' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 to-secondary-50 flex items-center justify-center px-4">
      <div className="max-w-md w-full space-y-8">
        <div className="text-center">
          <div className="mx-auto h-16 w-16 bg-primary-600 rounded-full flex items-center justify-center">
            <Store className="h-8 w-8 text-white" />
          </div>
          <h2 className="mt-6 text-3 font-bold text-gray-900 urdu-text">
            پاکستان بزنس مینجمنٹ
          </h2>
          <p className="mt-2 text-sm text-gray-600">
            Pakistan Business Management System
          </p>
          <h3 className="mt-4 text-xl font-semibold text-gray-800">
            {showUrdu ? 'اپنے اکاؤنٹ میں لاگ ان کریں' : 'Sign in to your account'}
          </h3>
          <p className="text-sm text-gray-600">
            Sign in to your account
          </p>
        </div>
        
        <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
          {/* General Error Display */}
          {errors.general && (
            <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg">
              <p className="text-sm text-red-800">{errors.general}</p>
            </div>
          )}
          
          <div className="space-y-4">
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">
                {showUrdu ? 'ای میل' : 'Email'}
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Mail className="h-5 w-5 text-gray-400" />
                </div>
                <input
                  id="email"
                  name="email"
                  type="email"
                  required
                  value={formData.email}
                  onChange={handleChange}
                  className={`appearance-none relative block w-full pl-10 pr-3 py-3 border rounded-lg focus:outline-none focus:ring-primary-500 focus:border-primary-500 focus:z-10 sm:text-sm ${
                    errors.email ? 'border-red-300 focus:ring-red-500' : 'border-gray-300'
                  }`}
                  placeholder={showUrdu ? 'آپ کا ای میل' : 'your@email.com'}
                />
                {errors.email && (
                  <p className="text-xs text-red-600 mt-1">{errors.email}</p>
                )}
              </div>
            </div>
            
            <div>
              <label htmlFor="phone" className="block text-sm font-medium text-gray-700 mb-1">
                {showUrdu ? 'فون نمبر' : 'Phone Number'} ({showUrdu ? 'اختیاری' : 'Optional'})
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Phone className="h-5 w-5 text-gray-400" />
                </div>
                <input
                  id="phone"
                  name="phone"
                  type="tel"
                  value={formData.phone}
                  onChange={handleChange}
                  className={`appearance-none relative block w-full pl-10 pr-3 py-3 border rounded-lg focus:outline-none focus:ring-primary-500 focus:border-primary-500 focus:z-10 sm:text-sm ${
                    errors.phone ? 'border-red-300 focus:ring-red-500' : 'border-gray-300'
                  }`}
                  placeholder={showUrdu ? '0300-1234567' : '0300-1234567'}
                  maxLength={11}
                />
                {errors.phone && (
                  <p className="text-xs text-red-600 mt-1">{errors.phone}</p>
                )}
              </div>
            </div>
            
            <div>
              <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-1">
                {showUrdu ? 'پاس ورڈ' : 'Password'}
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Lock className="h-5 w-5 text-gray-400" />
                </div>
                <input
                  id="password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={formData.password}
                  onChange={handleChange}
                  className={`appearance-none relative block w-full pl-10 pr-10 py-3 border rounded-lg focus:outline-none focus:ring-primary-500 focus:border-primary-500 focus:z-10 sm:text-sm ${
                    errors.password ? 'border-red-300 focus:ring-red-500' : 'border-gray-300'
                  }`}
                  placeholder={showUrdu ? 'پاس ورڈ درج کریں' : 'Enter your password'}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-3 flex items-center"
                >
                  {showPassword ? (
                    <EyeOff className="h-5 w-5 text-gray-400" />
                  ) : (
                    <Eye className="h-5 w-5 text-gray-400" />
                  )}
                </button>
                {errors.password && (
                  <p className="text-xs text-red-600 mt-1">{errors.password}</p>
                )}
              </div>
            </div>
          </div>

          <div>
            <button
              type="submit"
              disabled={loading}
              className="group relative w-full flex justify-center py-3 px-4 border border-transparent text-sm font-medium rounded-lg text-white bg-primary-600 hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 disabled:opacity-50 disabled:cursor-not-allowed transition duration-150 ease-in-out"
            >
              {loading ? (
                <>
                  <svg className="animate-spin h-5 w-5 mr-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v2M12 12.01l2.348 2.348a1 1 0 001.414 0l1.414-1.414A1 1 0 001.414 0L4 12.01V4a1 1 0 001.414 0l-1.414 1.414A1 1 0 001.414 0z" />
                  </svg>
                  <span className="text-white">{showUrdu ? 'لاگ ان ہو رہا ہے...' : 'Signing in...'}</span>
                </>
              ) : (
                <span className="text-white">{showUrdu ? 'لاگ ان کریں' : 'Sign In'}</span>
              )}
            </button>
          </div>

          <div className="text-center">
            <p className="text-sm text-gray-600">
              {showUrdu ? 'نئے ہیں؟' : 'New here?'}{' '}
              <Link to="/register" className="font-medium text-primary-600 hover:text-primary-500">
                {showUrdu ? 'رجسٹر کریں' : 'Register'}
              </Link>
            </p>
            <p className="text-xs text-gray-500 mt-1">
              New here? <Link to="/register" className="font-medium text-primary-600 hover:text-primary-500">Register</Link>
            </p>
          </div>
        </form>
      </div>
    </div>
  );
};

export default Login;
