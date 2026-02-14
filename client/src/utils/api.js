// API Configuration for Pakistan Business Management System
const API_BASE_URL = process.env.NODE_ENV === 'production' 
  ? 'https://pakistan-business-management.netlify.app/.netlify/functions/api'
  : 'http://localhost:5000/api';

export const API_URL = API_BASE_URL;

// For demo purposes, use mock data when deployed
export const USE_MOCK_DATA = process.env.NODE_ENV === 'production';

// Mock data for demo
export const mockLogin = async (email, password) => {
  // Simulate API delay
  await new Promise(resolve => setTimeout(resolve, 1000));
  
  if (email === 'demo@pbms.com' && password === 'demo123') {
    return {
      success: true,
      data: {
        user: {
          id: 1,
          name: 'Demo User',
          email: 'demo@pbms.com',
          businessType: 'retail'
        },
        token: 'demo-token-12345'
      }
    };
  }
  
  return {
    success: false,
    message: 'Invalid email or password'
  };
};

export const mockDashboardData = {
  stats: {
    totalSales: 125000,
    totalAppointments: 45,
    totalProducts: 234,
    totalRevenue: 345000,
    growthRate: 15.5
  },
  recentActivity: [
    { id: 1, type: 'sale', description: 'Sold 5 items', amount: 2500, time: '2 hours ago' },
    { id: 2, type: 'appointment', description: 'Customer meeting', time: '3 hours ago' },
    { id: 3, type: 'sale', description: 'Sold 3 items', amount: 1800, time: '5 hours ago' }
  ]
};

export const mockSalesData = [
  { id: 1, customer: 'Ahmed Khan', items: 'Product A, Product B', amount: 2500, date: '2024-01-15', paymentMethod: 'cash' },
  { id: 2, customer: 'Fatima Ali', items: 'Product C', amount: 1800, date: '2024-01-14', paymentMethod: 'card' },
  { id: 3, customer: 'Muhammad Raza', items: 'Product D, Product E', amount: 3200, date: '2024-01-13', paymentMethod: 'cash' }
];

export const mockProductsData = [
  { id: 1, name: 'Product A', category: 'Electronics', price: 500, stock: 25, sku: 'PRD001' },
  { id: 2, name: 'Product B', category: 'Clothing', price: 300, stock: 50, sku: 'PRD002' },
  { id: 3, name: 'Product C', category: 'Food', price: 200, stock: 100, sku: 'PRD003' }
];

export const mockAppointmentsData = [
  { id: 1, customer: 'Ahmed Khan', service: 'Consultation', date: '2024-01-16', time: '10:00 AM', status: 'confirmed' },
  { id: 2, customer: 'Fatima Ali', service: 'Repair', date: '2024-01-16', time: '2:00 PM', status: 'pending' },
  { id: 3, customer: 'Muhammad Raza', service: 'Installation', date: '2024-01-17', time: '11:00 AM', status: 'confirmed' }
];
