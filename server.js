const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Data storage files
const DATA_DIR = path.join(__dirname, 'data');
const USERS_FILE = path.join(DATA_DIR, 'users.json');
const SALES_FILE = path.join(DATA_DIR, 'sales.json');
const PRODUCTS_FILE = path.join(DATA_DIR, 'products.json');
const APPOINTMENTS_FILE = path.join(DATA_DIR, 'appointments.json');

// Create data directory and files if they don't exist
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR);
}

// Initialize data files with default data
const initializeFile = (filePath, defaultData) => {
  if (!fs.existsSync(filePath)) {
    fs.writeFileSync(filePath, JSON.stringify(defaultData, null, 2));
  }
};

initializeFile(USERS_FILE, [
  {
    id: 1,
    name: 'Demo User',
    email: 'demo@pbms.com',
    password: 'demo123',
    businessType: 'retail',
    createdAt: new Date().toISOString()
  }
]);

initializeFile(SALES_FILE, [
  {
    id: 1,
    customer: 'Ahmed Khan',
    items: 'Product A, Product B',
    amount: 2500,
    date: '2024-01-15',
    paymentMethod: 'cash',
    createdAt: new Date().toISOString()
  },
  {
    id: 2,
    customer: 'Fatima Ali',
    items: 'Product C',
    amount: 1800,
    date: '2024-01-14',
    paymentMethod: 'card',
    createdAt: new Date().toISOString()
  }
]);

initializeFile(PRODUCTS_FILE, [
  {
    id: 1,
    name: 'Product A',
    category: 'Electronics',
    price: 500,
    stock: 25,
    sku: 'PRD001',
    createdAt: new Date().toISOString()
  },
  {
    id: 2,
    name: 'Product B',
    category: 'Clothing',
    price: 300,
    stock: 50,
    sku: 'PRD002',
    createdAt: new Date().toISOString()
  },
  {
    id: 3,
    name: 'Product C',
    category: 'Food',
    price: 200,
    stock: 100,
    sku: 'PRD003',
    createdAt: new Date().toISOString()
  }
]);

initializeFile(APPOINTMENTS_FILE, [
  {
    id: 1,
    customer: 'Ahmed Khan',
    service: 'Consultation',
    date: '2024-01-16',
    time: '10:00 AM',
    status: 'confirmed',
    createdAt: new Date().toISOString()
  },
  {
    id: 2,
    customer: 'Fatima Ali',
    service: 'Repair',
    date: '2024-01-16',
    time: '2:00 PM',
    status: 'pending',
    createdAt: new Date().toISOString()
  }
]);

// Helper functions
const readData = (filePath) => {
  try {
    return JSON.parse(fs.readFileSync(filePath, 'utf8'));
  } catch (error) {
    return [];
  }
};

const writeData = (filePath, data) => {
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2));
};

// Routes
app.post('/api/auth/login', (req, res) => {
  const { email, password } = req.body;
  const users = readData(USERS_FILE);
  
  const user = users.find(u => u.email === email && u.password === password);
  
  if (user) {
    res.json({
      success: true,
      data: {
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          businessType: user.businessType
        },
        token: 'simple-token-' + user.id
      }
    });
  } else {
    res.json({
      success: false,
      message: 'Invalid email or password'
    });
  }
});

app.get('/api/analytics/daily', (req, res) => {
  const sales = readData(SALES_FILE);
  const products = readData(PRODUCTS_FILE);
  const appointments = readData(APPOINTMENTS_FILE);
  
  const totalSales = sales.reduce((sum, sale) => sum + sale.amount, 0);
  const totalRevenue = totalSales;
  
  res.json({
    stats: {
      totalSales,
      totalAppointments: appointments.length,
      totalProducts: products.length,
      totalRevenue,
      growthRate: 15.5
    },
    recentActivity: [
      ...sales.slice(-3).reverse().map(s => ({ ...s, type: 'sale' })),
      ...appointments.slice(-3).reverse().map(a => ({ ...a, type: 'appointment' }))
    ].slice(0, 5)
  });
});

app.get('/api/sales', (req, res) => {
  const sales = readData(SALES_FILE);
  res.json(sales);
});

app.post('/api/sales', (req, res) => {
  const sales = readData(SALES_FILE);
  const newSale = {
    id: sales.length + 1,
    ...req.body,
    createdAt: new Date().toISOString()
  };
  sales.push(newSale);
  writeData(SALES_FILE, sales);
  res.json({ success: true, data: newSale });
});

app.get('/api/products', (req, res) => {
  const products = readData(PRODUCTS_FILE);
  res.json(products);
});

app.post('/api/products', (req, res) => {
  const products = readData(PRODUCTS_FILE);
  const newProduct = {
    id: products.length + 1,
    ...req.body,
    createdAt: new Date().toISOString()
  };
  products.push(newProduct);
  writeData(PRODUCTS_FILE, products);
  res.json({ success: true, data: newProduct });
});

app.get('/api/appointments', (req, res) => {
  const appointments = readData(APPOINTMENTS_FILE);
  res.json(appointments);
});

app.post('/api/appointments', (req, res) => {
  const appointments = readData(APPOINTMENTS_FILE);
  const newAppointment = {
    id: appointments.length + 1,
    ...req.body,
    createdAt: new Date().toISOString()
  };
  appointments.push(newAppointment);
  writeData(APPOINTMENTS_FILE, appointments);
  res.json({ success: true, data: newAppointment });
});

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'Server is running', timestamp: new Date().toISOString() });
});

// Serve static files (for production)
app.use(express.static(path.join(__dirname, 'client/build')));

app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'client/build', 'index.html'));
});

app.listen(PORT, () => {
  console.log(`🚀 Pakistan Business Management Server running on port ${PORT}`);
  console.log(`📊 Dashboard: http://localhost:${PORT}`);
  console.log(`🔗 API: http://localhost:${PORT}/api`);
  console.log(`📱 Mobile Ready: Works on all devices`);
});

module.exports = app;
