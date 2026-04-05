import React, { useState, useEffect } from "react";

function AdminSummary() {
  const [stats, setStats] = useState({
    totalRevenue: 0,
    totalBookings: 0,
    totalTours: 0
  });

  useEffect(() => {
    // Giả lập lấy dữ liệu từ API
    // Trong thực tế, bạn sẽ fetch từ: http://localhost:8080/api/admin/stats
    const fetchStats = async () => {
  try {
    const response = await fetch("http://localhost:8080/api/admin/stats/sumary");
    const data = await response.json();
    setStats({
      totalRevenue: data.totalRevenue,
      totalBookings: data.totalBooking||0,
      totalTours: data.totalTour||0
    });
  } catch (error) {
    console.error("Lỗi tải thống kê:", error);
  }
};

    fetchStats();
    
    // Thiết lập interval để cập nhật số người online mỗi 30s (nếu có API thật)
    const interval = setInterval(fetchStats, 30000);
    return () => clearInterval(interval);
  }, []);

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(amount);
  };

  return (
    <div className="container-fluid animate__animated animate__fadeIn">
      <h2 className="fw-bold text-dark mb-4">Bảng điều khiển hệ thống</h2>

      <div className="row g-4">
        {/* Card: Tổng doanh thu */}
        <div className="col-md-6 col-lg-3">
          <div className="card border-0 shadow-sm h-100" style={{ borderLeft: "5px solid #28a745" }}>
            <div className="card-body">
              <div className="d-flex justify-content-between align-items-center">
                <div>
                  <h6 className="text-muted fw-normal mb-1">Tổng doanh thu</h6>
                  <h4 className="mb-0 fw-bold text-success">{formatCurrency(stats.totalRevenue)}</h4>
                </div>
                <div className="bg-success bg-opacity-10 p-3 rounded">
                  <i className="bi bi-cash-stack text-success fs-3"></i>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Card: Số lượt đăng ký */}
        <div className="col-md-6 col-lg-3">
          <div className="card border-0 shadow-sm h-100" style={{ borderLeft: "5px solid #007bff" }}>
            <div className="card-body">
              <div className="d-flex justify-content-between align-items-center">
                <div>
                  <h6 className="text-muted fw-normal mb-1">Lượt đăng ký Tour</h6>
                  <h4 className="mb-0 fw-bold text-primary">{stats.totalBookings} đơn</h4>
                </div>
                <div className="bg-primary bg-opacity-10 p-3 rounded">
                  <i className="bi bi-journal-check text-primary fs-3"></i>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Card: Tổng số Tour */}
        <div className="col-md-6 col-lg-3">
          <div className="card border-0 shadow-sm h-100" style={{ borderLeft: "5px solid #6c757d" }}>
            <div className="card-body">
              <div className="d-flex justify-content-between align-items-center">
                <div>
                  <h6 className="text-muted fw-normal mb-1">Tour đang chạy</h6>
                  <h4 className="mb-0 fw-bold text-secondary">{stats.totalTours} chương trình</h4>
                </div>
                <div className="bg-secondary bg-opacity-10 p-3 rounded">
                  <i className="bi bi-geo-alt text-secondary fs-3"></i>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Phần biểu đồ hoặc bảng phụ phía dưới (Tùy chọn) */}
      <div className="row mt-5">
        <div className="col-12">
          <div className="card border-0 shadow-sm p-4">
            <h5>Chào mừng Hoàng quay trở lại!</h5>
            <p className="text-muted">Hệ thống ghi nhận hoạt động ổn định. </p>
            <button className="btn btn-outline-primary btn-sm w-25" onClick={() => window.location.href='/admin/bookings'}>
              Xem danh sách đặt tour ngay
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default AdminSummary;