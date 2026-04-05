import React from "react";
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Home from './pages/HomePage';
import Login from "./pages/Login";
import Register from "./pages/Register";
import ProtectedAdminRoute from './components/ProtectedAdminRoute';
import AdminDashboard from './pages/admin/AdminDashboard';
import AdminTours from "./pages/admin/AdminTours";
import AdminBookings from "./pages/admin/AdminBookings"; // Giả sử bạn có file này cho trang tổng quan
import AdminCategories from "./pages/admin/AdminCategories";
import AdminSummary from "./pages/admin/AdminSummary";
import Tours from "./pages/user/Tours";
import BookingTour from "./pages/user/UserBooking";
import TourDetail from "./pages/user/TourDetail";
import BookingHistory from "./pages/user/BookingHistory";
import BookingDetail from "./pages/user/BookingDetailTicket";
import RegisterStaff  from "./pages/admin/RegisterStaff";
import UserManagement from "./pages/admin/UserManagement";
import AdminItinerary from "./pages/admin/AdminItinerary"
function App() {
  return (
    <Router>
      <Routes>
        {/* Public Routes */}
        <Route path='/' element={<Home />} />
        <Route path='/login' element={<Login />} />
        <Route path='/register' element={<Register />} />
        <Route path="/tours" element={<Tours />} />
        <Route path="/booking/:tourId" element={<BookingTour />} />
        <Route path="/tour/:id" element={<TourDetail />} />
        <Route path="/my-bookings" element={<BookingHistory />} />
        <Route path="/booking-detail/:id" element={<BookingDetail />} />
        {/* --- ROUTE ADMIN LỒNG NHAU --- */}
        <Route 
          path="/admin" 
          element={
            <ProtectedAdminRoute>
              <AdminDashboard />
            </ProtectedAdminRoute>
          }
        >
          {/* Trang mặc định khi vào /admin (Ví dụ: các thẻ thống kê) */}
          
          {/* Các trang chức năng sẽ hiển thị tại vị trí <Outlet /> trong AdminDashboard */}
          <Route index element={<AdminSummary />} />
          <Route path="tours" element={<AdminTours />} />
          <Route path="bookings" element={<AdminBookings />} />
          <Route path="categorys" element={<AdminCategories />} />
          <Route path="register-staff" element={<RegisterStaff />} />
          <Route path="users" element={<UserManagement />} />
          <Route path="itineraries" element={<AdminItinerary />} />
        </Route>

        {/* Chuyển hướng nếu vào nhầm đường dẫn cũ */}
        <Route path="/admin/AdminDashboard" element={<Navigate to="/admin" />} />
      </Routes>
    </Router>
  );
}

export default App;