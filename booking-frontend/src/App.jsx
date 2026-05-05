import React from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AuthProvider, AuthContext } from './context/AuthContext';
import Layout from './components/Layout';
import Home from './pages/Home';
import Houses from './pages/Houses';
import HouseDetail from './pages/HouseDetail';
import Login from './pages/Login';
import AdminLayout from './layouts/AdminLayout';
import Dashboard from './pages/admin/Dashboard';
import AdminHouses from './pages/admin/AdminHouses';
import AdminHouseForm from './pages/admin/AdminHouseForm';
import AdminUsers from './pages/admin/AdminUsers';
import AdminReviews from './pages/admin/AdminReviews';
import AdminBookings from './pages/admin/AdminBookings';
import UserBookings from './pages/user/UserBookings';
import Register from './pages/Register';
import './App.css';

const PrivateRoute = ({ children }) => {
  const { token, loading, user } = React.useContext(AuthContext);
  const location = useLocation();
  
  if (loading) return <div>Đang tải...</div>;
  if (!token) return <Navigate to="/login" replace />;
  
  if (location.pathname.startsWith('/admin') && user && user.role !== 'admin') {
    return <div style={{padding: '50px', textAlign: 'center', color: 'red'}}>Bạn không có quyền truy cập trang quản trị này.</div>;
  }
  return children;
};

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Admin Routes */}
          <Route path="/admin" element={<PrivateRoute><AdminLayout><Dashboard /></AdminLayout></PrivateRoute>} />
          <Route path="/admin/houses" element={<PrivateRoute><AdminLayout><AdminHouses /></AdminLayout></PrivateRoute>} />
          <Route path="/admin/houses/new" element={<PrivateRoute><AdminLayout><AdminHouseForm /></AdminLayout></PrivateRoute>} />
          <Route path="/admin/houses/edit/:id" element={<PrivateRoute><AdminLayout><AdminHouseForm /></AdminLayout></PrivateRoute>} />
          <Route path="/admin/users" element={<PrivateRoute><AdminLayout><AdminUsers /></AdminLayout></PrivateRoute>} />
          <Route path="/admin/reviews" element={<PrivateRoute><AdminLayout><AdminReviews /></AdminLayout></PrivateRoute>} />
          <Route path="/admin/bookings" element={<PrivateRoute><AdminLayout><AdminBookings /></AdminLayout></PrivateRoute>} />
          
          {/* Public User Routes */}
          <Route path="/" element={<Layout><Home /></Layout>} />
          <Route path="/houses" element={<Layout><Houses /></Layout>} />
          <Route path="/houses/:id" element={<Layout><HouseDetail /></Layout>} />
          <Route path="/my-bookings" element={<PrivateRoute><Layout><UserBookings /></Layout></PrivateRoute>} />
          <Route path="/login" element={<Layout><Login /></Layout>} />
          <Route path="/register" element={<Layout><Register /></Layout>} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
