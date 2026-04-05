import React from "react";
import { useNavigate, Outlet, useLocation } from "react-router-dom";
import "bootstrap/dist/css/bootstrap.min.css";

function AdminDashboard() {
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    localStorage.removeItem("user");
    navigate("/login");
  };

  // Hàm để kiểm tra xem menu nào đang active để đổi màu nút
  const getNavClass = (path) => {
    return location.pathname === path 
      ? "nav-link active bg-primary text-white mb-2" 
      : "nav-link text-white mb-2 btn-outline-secondary";
  };

  return (
    <div className="container-fluid p-0">
      <div className="row g-0">
        {/* --- SIDEBAR BÊN TRÁI (Cố định) --- */}
        <nav className="col-md-3 col-lg-2 bg-dark vh-100 shadow sticky-top d-flex flex-column p-3">
          <h4 className="text-white text-center py-3 border-bottom">Admin Panel</h4>
          
          <ul className="nav nav-pills flex-column mt-4">
            <li className="nav-item">
              <button className={`w-100 text-start border-0 ${getNavClass("/admin")}`} 
                onClick={() => navigate("/admin")}>
                <i className="bi bi-speedometer2 me-2"></i> Tổng quan
              </button>
            </li>
            <li className="nav-item">
              <button className={`w-100 text-start border-0 ${getNavClass("/admin/categorys")}`} 
                onClick={() => navigate("/admin/categorys")}>
                <i className="bi bi-map me-2"></i> Thêm Danh Mục Tour
                  </button>
            </li>
            <li className="nav-item">
              <button className={`w-100 text-start border-0 ${getNavClass("/admin/tours")}`} 
                onClick={() => navigate("/admin/tours")}>
                <i className="bi bi-map me-2"></i> Quản lý Tour
              </button>
            </li>
            <li className="nav-item">
              <button className={`w-100 text-start border-0 ${getNavClass("/admin/bookings")}`} 
                onClick={() => navigate("/admin/bookings")}>
                <i className="bi bi-calendar-check me-2"></i> Danh sách Booking
              </button>
            </li>
           <li className="nav-item">
            <button 
              className={`w-100 text-start border-0 ${getNavClass("/admin/itineraries")}`} 
              onClick={() => navigate("/admin/itineraries")}
            >
              <i className="bi bi-calendar3 me-2"></i> Quản lý Lịch trình
            </button>
          </li>

          <li className="nav-item">
            <button 
              className={`w-100 text-start border-0 ${getNavClass("/admin/register-staff")}`} 
              onClick={() => navigate("/admin/register-staff")}
            >
              <i className="bi bi-person-plus-fill me-2"></i> Đăng ký nhân viên
            </button>
          </li>

         <li className="nav-item">
          <button 
            className={`w-100 text-start border-0 ${getNavClass("/admin/users")}`} 
            onClick={() => navigate("/admin/users")}
          >
            <i className="bi bi-people-fill me-2"></i> Quản lý tài khoản
          </button>
        </li>
          </ul>

          <div className="mt-auto border-top pt-3">
            <button className="btn btn-danger w-100" onClick={handleLogout}>
              <i className="bi bi-box-arrow-right me-2"></i> Đăng xuất
            </button>
          </div>
        </nav>

        {/* --- NỘI DUNG CHÍNH BÊN PHẢI --- */}
        <main className="col-md-9 ms-sm-auto col-lg-10 bg-light min-vh-100">
          {/* Top Header */}
          <div className="navbar navbar-expand navbar-white bg-white shadow-sm px-4 py-3 sticky-top mb-4">
            <span className="navbar-brand mb-0 h1 text-dark">Hệ thống Quản lý Tour</span>
            <div className="ms-auto">
              <span className="badge bg-info text-dark">Xin chào, Admin Hoàng</span>
            </div>
          </div>

          {/* VÙNG HIỂN THỊ CÁC COMPONENT CON (AdminTours, AdminBookings...) */}
          <div className="container-fluid px-4 pb-5">
            <div className="p-4 bg-white rounded shadow-sm">
               {/* ĐÂY LÀ CHỖ QUAN TRỌNG NHẤT */}
               <Outlet /> 
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}

export default AdminDashboard;