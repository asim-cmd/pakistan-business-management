import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import Login from './components/Auth/Login';
import Register from './components/Auth/Register';
import Dashboard from './components/Dashboard/Dashboard';
import Products from './components/Products/Products';
import Sales from './components/Sales/Sales';
import Services from './components/Services/Services';
import Appointments from './components/Appointments/Appointments';
import Expenses from './components/Expenses/Expenses';
import Analytics from './components/Analytics/Analytics';
import Reports from './components/Reports/Reports';
import Settings from './components/Settings/Settings';
import Layout from './components/Layout/Layout';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { LanguageProvider } from './contexts/LanguageContext';

// Protected Route Component for Business Type
const BusinessTypeRoute = ({ children, allowedTypes, fallback = '/dashboard' }) => {
  const { user } = useAuth();
  
  if (!user) return <Navigate to="/login" />;
  
  const userBusinessType = user.businessType;
  const hasAccess = allowedTypes.includes(userBusinessType) || 
                   (userBusinessType === 'both' && allowedTypes.length > 0);
  
  if (!hasAccess) {
    return <Navigate to={fallback} />;
  }
  
  return children;
};

function AppRoutes() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  return (
    <Routes>
      <Route path="/login" element={!user ? <Login /> : <Navigate to="/dashboard" />} />
      <Route path="/register" element={!user ? <Register /> : <Navigate to="/dashboard" />} />
      <Route path="/" element={user ? <Layout /> : <Navigate to="/login" />}>
        <Route index element={<Navigate to="/dashboard" />} />
        <Route path="dashboard" element={<Dashboard />} />
        
        {/* Retail Business Routes */}
        <Route path="products" element={
          <BusinessTypeRoute allowedTypes={['retail', 'both']}>
            <Products />
          </BusinessTypeRoute>
        } />
        <Route path="sales" element={
          <BusinessTypeRoute allowedTypes={['retail', 'both']}>
            <Sales />
          </BusinessTypeRoute>
        } />
        <Route path="expenses" element={
          <BusinessTypeRoute allowedTypes={['retail', 'both']}>
            <Expenses />
          </BusinessTypeRoute>
        } />
        
        {/* Service Business Routes */}
        <Route path="services" element={
          <BusinessTypeRoute allowedTypes={['service', 'both']}>
            <Services />
          </BusinessTypeRoute>
        } />
        <Route path="appointments" element={
          <BusinessTypeRoute allowedTypes={['service', 'both']}>
            <Appointments />
          </BusinessTypeRoute>
        } />
        
        {/* Common Routes */}
        <Route path="reports" element={<Reports />} />
        <Route path="analytics" element={<Analytics />} />
        <Route path="settings" element={<Settings />} />
      </Route>
    </Routes>
  );
}

function App() {
  return (
    <AuthProvider>
      <LanguageProvider>
        <Router>
          <div className="App">
            <AppRoutes />
          </div>
          <Toaster
            position="top-right"
            toastOptions={{
              duration: 4000,
              style: {
                background: '#363636',
                color: '#fff',
              },
              success: {
                duration: 3000,
                iconTheme: {
                  primary: '#10b981',
                  secondary: '#fff',
                },
              },
            }}
          />
        </Router>
      </LanguageProvider>
    </AuthProvider>
  );
}

export default App;
