// Pakistani phone number validation utility
export const validatePakistaniPhone = (phone) => {
  if (!phone) return { isValid: false, error: 'Phone number is required' };
  
  // Remove all non-digit characters
  const cleanedPhone = phone.replace(/\D/g, '');
  
  // Check if phone is empty after cleaning
  if (cleanedPhone.length === 0) {
    return { isValid: false, error: 'Phone number is required' };
  }
  
  // Pakistani phone number patterns
  const patterns = {
    // Mobile numbers starting with 03, 04, 05, 06 (4 digits)
    mobile: /^0[3-6]\d{8}$/,
    // Landline numbers (7-9 digits, starting with area codes)
    landline: /^0[2-9]\d{7,8}$/,
    // Short codes (3 digits, starting with 1)
    shortCode: /^1\d{2}$/,
    // Emergency services (3 digits)
    emergency: /^1[1-5]\d{2}$/,
    // Service numbers (4 digits, starting with 0800-0899)
    service: /^08\d{2}$/,
    // Toll-free numbers (4 digits, starting with 0800)
    tollFree: /^0800\d{4}$/
  };
  
  // Check against all valid Pakistani patterns
  const isValid = patterns.mobile.test(cleanedPhone) || 
                  patterns.landline.test(cleanedPhone) ||
                  patterns.shortCode.test(cleanedPhone) ||
                  patterns.emergency.test(cleanedPhone) ||
                  patterns.service.test(cleanedPhone) ||
                  patterns.tollFree.test(cleanedPhone);
  
  if (!isValid) {
    return { 
      isValid: false, 
      error: 'Please enter a valid Pakistani phone number (03/04/05/06 + 8 digits, or 0 + 7-9 digits)'
    };
  }
  
  return { isValid: true, formattedPhone: cleanedPhone };
};

// Email validation utility
export const validateEmail = (email) => {
  if (!email) return { isValid: false, error: 'Email is required' };
  
  const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
  
  if (!emailRegex.test(email)) {
    return { 
      isValid: false, 
      error: 'Please enter a valid email address (example@domain.com)'
    };
  }
  
  return { isValid: true, email: email.toLowerCase() };
};

// Pakistani CNIC validation utility
export const validatePakistaniCNIC = (cnic) => {
  if (!cnic) return { isValid: false, error: 'CNIC is required' };
  
  // Remove dashes and spaces
  const cleanedCNIC = cnic.replace(/[-\s]/g, '');
  
  // Pakistani CNIC format: 13 digits total
  if (cleanedCNIC.length !== 13) {
    return { isValid: false, error: 'CNIC must be exactly 13 digits' };
  }
  
  // Check if all digits
  if (!/^\d{13}$/.test(cleanedCNIC)) {
    return { isValid: false, error: 'CNIC must contain only digits' };
  }
  
  // Check CNIC format (first 5 digits for area, next 7 for serial, last digit for check)
  const areaCode = cleanedCNIC.substring(0, 5);
  const serialNumber = cleanedCNIC.substring(5, 12);
  const checkDigit = cleanedCNIC.substring(12, 13);
  
  // Basic validation for government codes (simplified)
  const validAreaCodes = ['1', '2', '3', '4', '5', '6', '7'];
  
  if (!validAreaCodes.includes(areaCode)) {
    return { isValid: false, error: 'Invalid CNIC area code' };
  }
  
  return { 
    isValid: true, 
    formattedCNIC: `${areaCode}-${serialNumber}-${checkDigit}`
  };
};

// Format phone number for display
export const formatPakistaniPhone = (phone) => {
  if (!phone) return '';
  
  const cleanedPhone = phone.replace(/\D/g, '');
  
  if (cleanedPhone.length === 11) {
    // Mobile format: 0300-1234567
    return cleanedPhone.replace(/(\d{4})(\d{7})/, '$1-$2');
  } else if (cleanedPhone.length >= 7) {
    // Landline format: 021-1234567
    return cleanedPhone.replace(/(\d{2,3})(\d{7})/, '$1-$2');
  }
  
  return cleanedPhone;
};

// Generate secure random ID
export const generateSecureId = () => {
  const timestamp = Date.now().toString(36);
  const random = Math.random().toString(36).substring(2, 8);
  return `${timestamp}${random}`.toUpperCase();
};

// Sanitize input to prevent XSS
export const sanitizeInput = (input) => {
  if (typeof input !== 'string') return input;
  
  return input
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
    .trim();
};

// Validate amount (Pakistani Rupees)
export const validateAmount = (amount, min = 0, max = 10000000) => {
  const numAmount = parseFloat(amount);
  
  if (isNaN(numAmount)) {
    return { isValid: false, error: 'Please enter a valid amount' };
  }
  
  if (numAmount < min) {
    return { isValid: false, error: `Amount must be at least Rs ${min.toLocaleString()}` };
  }
  
  if (numAmount > max) {
    return { isValid: false, error: `Amount cannot exceed Rs ${max.toLocaleString()}` };
  }
  
  return { 
    isValid: true, 
    formattedAmount: numAmount.toFixed(2)
  };
};
