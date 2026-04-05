import React, { useEffect, useState } from "react";
import { useNavigate, Link } from "react-router-dom";

const BookingHistory = () => {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const userData = JSON.parse(localStorage.getItem("user"));
    if (!userData) {
      navigate("/login");
      return;
    }
    fetchHistory(userData.id);
  }, [navigate]);

  const fetchHistory = async (userId) => {
    try {
      const res = await fetch(`http://localhost:8080/api/user/booking/history/${userId}`);
      const data = await res.json();
      setBookings(data.sort((a, b) => b.id - a.id));
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = async (id) => {
    if (!window.confirm("Bạn có chắc chắn muốn hủy yêu cầu đặt tour này?")) return;
    try {
      const res = await fetch(`http://localhost:8080/api/user/booking/cancel/${id}`, { method: "DELETE" });
      if (res.ok) {
        setBookings(prev => prev.map(b => b.id === id ? { ...b, status: "Canceled" } : b));
      }
    } catch (err) {
      alert("Lỗi kết nối!");
    }
  };

  const renderStatus = (status) => {
    const statusMap = {
      Pending: { color: "warning", icon: "bi-clock-history", text: "Chờ duyệt" },
      Confirmed: { color: "success", icon: "bi-check2-circle", text: "Đã duyệt" },
      Rejected: { color: "danger", icon: "bi-x-octagon", text: "Bị từ chối" },
      Canceled: { color: "secondary", icon: "bi-slash-circle", text: "Đã hủy" }
    };
    const config = statusMap[status] || { color: "dark", icon: "bi-info-circle", text: status };
    
    return (
      <div className={`badge rounded-pill bg-${config.color} bg-opacity-10 text-${config.color} px-3 py-2 border border-${config.color} border-opacity-25`}>
        <i className={`bi ${config.icon} me-1`}></i> {config.text}
      </div>
    );
  };

  return (
    <div className="min-vh-100 bg-light py-5" style={{ background: "linear-gradient(135deg, #f8f9fa 0%, #e9ecef 100%)" }}>
      <div className="container">
        {/* Header Section */}
        <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-end mb-4 gap-3">
          <div>
            <nav aria-label="breadcrumb">
              <ol className="breadcrumb mb-2">
                <li className="breadcrumb-item"><Link to="/" className="text-decoration-none">Trang chủ</Link></li>
                <li className="breadcrumb-item active">Lịch sử</li>
              </ol>
            </nav>
            <h2 className="fw-black text-dark mb-0 display-6">Lịch sử chuyến đi</h2>
            <p className="text-muted mb-0">Bạn có <span className="text-success fw-bold">{bookings.length}</span> hành trình trong danh sách</p>
          </div>
          <Link to="/" className="btn btn-dark rounded-pill px-4 shadow-sm hover-up">
            <i className="bi bi-plus-lg me-2"></i>Khám phá Tour mới
          </Link>
        </div>

        {loading ? (
          <div className="d-flex justify-content-center py-5">
            <div className="spinner-grow text-success" role="status"></div>
          </div>
        ) : bookings.length === 0 ? (
          <div className="card border-0 shadow-sm rounded-5 p-5 text-center bg-white">
            <img src="https://cdn-icons-png.flaticon.com/512/4076/4076432.png" alt="empty" style={{ width: "120px" }} className="mb-4 mx-auto opacity-50" />
            <h4 className="fw-bold">Chưa có chuyến đi nào</h4>
            <p className="text-muted">Bắt đầu hành trình đầu tiên của bạn cùng chúng tôi ngay hôm nay!</p>
            <Link to="/" className="btn btn-success btn-lg rounded-pill px-5 mt-2">Đặt Tour Ngay</Link>
          </div>
        ) : (
          <div className="row g-4">
            {bookings.map((b) => {
              const isConfirmed = b.status === "Confirmed";
              const isPending = b.status === "Pending";
              
              return (
                <div key={b.id} className="col-12">
                  <div className={`card border-0 shadow-sm rounded-4 overflow-hidden position-relative tour-card ${b.status === 'Canceled' ? 'opacity-75' : ''}`}>
                    {/* Thanh màu bên trái dựa trên trạng thái */}
                    <div className={`position-absolute h-100 bg-${isConfirmed ? 'success' : isPending ? 'warning' : 'secondary'}`} style={{ width: '6px', left: 0, top: 0 }}></div>
                    
                    <div className="card-body p-4">
                      <div className="row align-items-center g-3">
                        {/* Cột 1: Mã và Hình ảnh (Nếu có) */}
                        

                        {/* Cột 2: Thông tin chính */}
                        <div className="col-md-5">
                          <h5 className={`fw-bold mb-1 ${b.status === 'Canceled' ? 'text-decoration-line-through text-muted' : ''}`}>
                            {b.tour?.title}
                          </h5>
                          <div className="d-flex gap-3 text-muted small">
                            <span><i className="bi bi-people me-1"></i> {b.seat} người</span>
                            <span><i className="bi bi-calendar3 me-1"></i> {new Date().toLocaleDateString('vi-VN')}</span>
                          </div>
                        </div>

                        {/* Cột 3: Giá tiền */}
                        <div className="col-md-2 text-md-center">
                          <small className="text-muted d-block d-md-none">Tổng tiền:</small>
                          <span className="fs-5 fw-bold text-danger">
                            {new Intl.NumberFormat("vi-VN").format(b.totalPrice)}đ
                          </span>
                        </div>

                        {/* Cột 4: Trạng thái */}
                        <div className="col-md-2 text-md-center">
                          {renderStatus(b.status)}
                        </div>

                        {/* Cột 5: Hành động */}
                        <div className="col-md-2 text-md-end">
                          {isPending ? (
                            <button 
                              onClick={() => handleCancel(b.id)} 
                              className="btn btn-outline-danger btn-sm rounded-pill w-100 hover-danger"
                            >
                              Hủy tour
                            </button>
                          ) : isConfirmed ? (
                            <button 
                              onClick={() => navigate(`/booking-detail/${b.id}`)}
                              className="btn btn-success btn-sm rounded-pill w-100 shadow-sm fw-bold"
                            >
                              <i className="bi bi-ticket-perforated me-1"></i> Chi tiết vé
                            </button>
                          ) : (
                            <button 
                               className="btn btn-light btn-sm rounded-pill w-100 border"
                               onClick={() => navigate(`/tour/${b.tour?.id}`)}
                            >
                              Xem lại Tour
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <style>{`
        .fw-black { font-weight: 900; }
        .tour-card { transition: all 0.3s ease; }
        .tour-card:hover { transform: translateX(5px); shadow: 0 10px 20px rgba(0,0,0,0.1) !important; }
        .hover-up { transition: transform 0.2s; }
        .hover-up:hover { transform: translateY(-2px); }
        .hover-danger:hover { background-color: #dc3545; color: white; }
        .bg-light { background-color: #f8f9fa !important; }
      `}</style>
    </div>
  );
};

export default BookingHistory;