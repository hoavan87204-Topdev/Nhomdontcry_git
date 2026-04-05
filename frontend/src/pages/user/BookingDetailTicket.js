import React, { useEffect, useState } from "react";
import { useNavigate, useParams, Link } from "react-router-dom";

const ShowDetailTicket = () => {
  const { id } = useParams();
  const [booking, setBooking] = useState(null);
  const [loading, setLoading] = useState(true);
  const [itineraries, setItineraries] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const userData = JSON.parse(localStorage.getItem("user"));
    if (!userData) {
      navigate("/login");
      return;
    }
    fetchTicketDetail();
  }, [id]);

  const fetchTicketDetail = async () => {
    try {
      setLoading(true);
      const res = await fetch(`http://localhost:8080/api/user/booking/ticket/${id}`);
      if (!res.ok) throw new Error("Không tìm thấy vé");
      const data = await res.json();
      setBooking(data);
    } catch (err) {
      console.error("Lỗi:", err.message);
    } finally {
      setLoading(false);
    }
  };

  const fetchItinerary = async () => {
    if (!booking?.tour?.id) return;
    try {
      const res = await fetch(`http://localhost:8080/api/admin/staff/tours/${booking.tour.id}/itineraries`);
      const data = await res.json();
      setItineraries(data.sort((a, b) => a.dayNumber - b.dayNumber));
      setShowModal(true);
    } catch (err) {
      console.error("Không thể tải lịch trình", err);
    }
  };

  const getStatusConfig = (status) => {
    const configs = {
      Pending: { color: "#f39c12", icon: "bi-hourglass-split", text: "Chờ xác nhận", bg: "rgba(243, 156, 18, 0.1)" },
      Confirmed: { color: "#27ae60", icon: "bi-patch-check-fill", text: "Thành công", bg: "rgba(39, 174, 96, 0.1)" },
      Rejected: { color: "#e74c3c", icon: "bi-x-diamond-fill", text: "Đã từ chối", bg: "rgba(231, 76, 60, 0.1)" },
      Canceled: { color: "#7f8c8d", icon: "bi-slash-circle", text: "Đã hủy", bg: "rgba(127, 140, 141, 0.1)" }
    };
    return configs[status] || { color: "#2c3e50", icon: "bi-info-circle", text: status, bg: "rgba(44, 62, 80, 0.1)" };
  };

  const renderSafeValue = (value, fallback = "N/A") => {
    if (!value) return fallback;
    if (typeof value === "object") {
      return value.name || value.title || JSON.stringify(value);
    }
    return value;
  };

  if (loading) return (
    <div className="d-flex justify-content-center align-items-center min-vh-100">
      <div className="custom-loader"></div>
    </div>
  );

  if (!booking) return (
    <div className="container py-5 text-center">
      <h3>Không tìm thấy thông tin vé!</h3>
      <Link to="/booking-history" className="btn btn-primary mt-3">Quay lại lịch sử</Link>
    </div>
  );

  const config = getStatusConfig(booking.status);
  const startDate = booking.tour?.startDate ? new Date(booking.tour.startDate) : new Date();
  const endDate = booking.tour?.endDate ? new Date(booking.tour.endDate) : null;
  const bookingDate = booking.createdAt ? new Date(booking.createdAt) : new Date();

  const formatDate = (date) => {
    return date && !isNaN(date) ? date.toLocaleDateString('vi-VN', { 
      day: '2-digit', month: '2-digit', year: 'numeric' 
    }) : "Chưa xác định";
  };

  return (
    <div className="booking-detail-wrapper py-5">
      <div className="container">
        <div className="mb-4">
          <button onClick={() => navigate(-1)} className="btn-back">
            <i className="bi bi-arrow-left-circle-fill"></i>
            <span>Quay lại hành trình</span>
          </button>
        </div>

        <div className="row justify-content-center">
          <div className="col-lg-10 animate-ticket">
            <div className="ticket-container">
              
              {/* CỘT TRÁI */}
              <div className="ticket-left" style={{ backgroundColor: config.color }}>
                <div className="stub-info">
                  <div className="flight-icon"><i className="bi bi-geo-alt-fill"></i></div>
                  <div className="date-main">{startDate.getDate()}</div>
                  <div className="month-main">Tháng {startDate.getMonth() + 1}</div>
                  <div className="year-main">{startDate.getFullYear()}</div>
                  <div className="separator-line"></div>
                  <div className="booking-at">
                    <small>NGÀY ĐẶT VÉ </small>
                    <span>{formatDate(bookingDate)}</span>
                  </div>
                </div>
                <div className="punch-hole top"></div>
                <div className="punch-hole bottom"></div>
              </div>

              {/* CỘT PHẢI */}
              <div className="ticket-right">
                <div className="top-row">
                  <div className="tour-type-tag">
                    <i className="bi bi-compass me-1"></i> 
                    {renderSafeValue(booking.tour?.category, "Tour Khám Phá")}
                  </div>
                  <div className="ticket-status" style={{ color: config.color, backgroundColor: config.bg }}>
                    <i className={`bi ${config.icon} me-1`}></i> {config.text}
                  </div>
                </div>

                <h2 className="tour-title-large">{renderSafeValue(booking.tour?.title)}</h2>

                <div className="info-main-grid">
                  <div className="info-group">
                    <label>Khởi hành</label>
                    <div className="val"><i className="bi bi-calendar-check me-2"></i>{formatDate(startDate)}</div>
                  </div>
                  <div className="info-group">
                    <label>Kết thúc (Dự kiến)</label>
                    <div className="val"><i className="bi bi-calendar-x me-2"></i>{formatDate(endDate)}</div>
                  </div>
                  <div className="info-group">
                    <label>Hành khách</label>
                    <div className="val"><i className="bi bi-people me-2"></i>{booking.seat} Người</div>
                  </div>
                </div>

                {/* BẤM VÀO ĐÂY ĐỂ XEM LỊCH TRÌNH */}
                <div 
                  className="location-bar clickable-bar" 
                  onClick={fetchItinerary}
                >
                  <div className="d-flex justify-content-between align-items-center">
                    <span>
                      <i className="bi bi-map-fill me-2 text-primary"></i> 
                      <strong>Lộ trình:</strong> {renderSafeValue(booking.tour?.location, "Xem chi tiết")}
                    </span>
                    <span className="badge bg-primary rounded-pill px-3">
                      Chi tiết <i className="bi bi-chevron-right ms-1"></i>
                    </span>
                  </div>
                </div>

                <div className="bottom-row">
                  <div className="price-section">
                    <p>Tổng tiền thanh toán</p>
                    <h3 style={{ color: config.color }}>
                      {new Intl.NumberFormat("vi-VN").format(booking.totalPrice)} <sup>₫</sup>
                    </h3>
                  </div>
                  <div className="barcode-section text-center">
                    <i className="bi bi-barcode" style={{ fontSize: '3.5rem' }}></i>
                    <small className="d-block text-muted" style={{ fontSize: '0.65rem', letterSpacing: '2px', marginTop: '-5px' }}>
                      TICKET-{booking.id.toString().padStart(6, '0')}
                    </small>
                  </div>
                </div>
              </div>
            </div>
            
            <p className="ticket-note mt-4 text-center">
              <i className="bi bi-info-circle me-2"></i>
              Vui lòng xuất trình mã vé này tại quầy thủ tục.
            </p>
          </div>
        </div>
      </div>

      {/* MODAL LỊCH TRÌNH */}
      {showModal && (
      <div className="itinerary-modal-overlay" onClick={() => setShowModal(false)}>
        {/* Thêm style vào đây để chỉnh độ rộng và chiều cao */}
        <div 
          className="itinerary-modal-content animate-slideUp" 
          onClick={e => e.stopPropagation()}
          style={{ 
            maxWidth: '1100px', // Tăng chiều rộng (mặc định của bạn đang là 650px)
            width: '95%',       // Đảm bảo co giãn trên màn hình nhỏ
            height: '85vh',      // Chiều cao bằng 85% màn hình
            borderRadius: '40px' // Bo góc cho cân xứng với kích thước lớn
          }}
        >
          <div className="modal-header-custom" style={{ padding: '30px 40px' }}>
            <h4 className="mb-0" style={{ fontSize: '1.8rem' }}>
              <i className="bi bi-calendar3 me-2 text-primary"></i>
              Lịch trình chi tiết
            </h4>
            <button className="btn-close-custom" onClick={() => setShowModal(false)}>&times;</button>
          </div>

          <div className="modal-body-custom" style={{ padding: '40px 60px' }}>
            {itineraries.length > 0 ? (
              <div className="timeline-wrapper" style={{ marginLeft: '120px' }}> {/* Tăng margin để nhãn Ngày không bị chật */}
                {itineraries.map((step, idx) => (
                  <div className="timeline-item" key={idx} style={{ marginBottom: '45px' }}>
                    <div className="timeline-day" style={{ left: '-155px', width: '100px' }}>
                      Ngày {step.dayNumber}
                    </div>
                    <div className="timeline-content">
                      <h5 className="fw-bold text-dark" style={{ fontSize: '1.4rem' }}>{step.title}</h5>
                      <p className="small text-muted mb-2">
                        <i className="bi bi-geo-alt-fill text-danger"></i> {step.location}
                      </p>
                      <p className="itinerary-desc" style={{ fontSize: '1.1rem', lineHeight: '1.8' }}>
                        {step.description}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-5">
                <i className="bi bi-emoji-smile text-muted fs-1"></i>
                <p className="text-muted mt-2">Đang cập nhật lịch trình...</p>
              </div>
            )}
          </div>
        </div>
      </div>
    )}
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap');

        .booking-detail-wrapper {
          font-family: 'Plus Jakarta Sans', sans-serif;
          background: linear-gradient(135deg, #f1f5f9 0%, #e2e8f0 100%);
          min-height: 100vh;
        }

        .btn-back { border: none; background: white; padding: 10px 22px; border-radius: 50px; display: flex; align-items: center; gap: 10px; font-weight: 600; color: #475569; box-shadow: 0 4px 15px rgba(0,0,0,0.05); transition: all 0.3s ease; }
        .btn-back:hover { transform: translateX(-5px); background: #1e293b; color: white; }

        .ticket-container { display: flex; background: white; border-radius: 35px; box-shadow: 0 30px 60px rgba(0,0,0,0.1); position: relative; }
        .ticket-left { width: 28%; padding: 40px 20px; color: white; text-align: center; position: relative; display: flex; flex-direction: column; justify-content: center; border-radius: 35px 0 0 35px; }
        .date-main { font-size: 5rem; font-weight: 800; line-height: 1; }
        .month-main { font-size: 1.2rem; font-weight: 600; text-transform: uppercase; letter-spacing: 2px; }
        .separator-line { height: 1px; background: rgba(255,255,255,0.3); margin: 20px auto; width: 60%; }

        .punch-hole { position: absolute; width: 40px; height: 40px; background: #f1f5f9; border-radius: 50%; right: -20px; z-index: 10; }
        .punch-hole.top { top: -20px; }
        .punch-hole.bottom { bottom: -20px; }

        .ticket-right { width: 72%; padding: 40px; background: white; border-left: 2px dashed #edf2f7; border-radius: 0 35px 35px 0; }
        .top-row { display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px; }
        .tour-type-tag { background: #f1f5f9; padding: 6px 14px; border-radius: 50px; font-size: 0.75rem; font-weight: 700; color: #475569; text-transform: uppercase; }
        .ticket-status { padding: 6px 14px; border-radius: 50px; font-size: 0.8rem; font-weight: 700; }
        .tour-title-large { font-size: 2rem; font-weight: 800; color: #1e293b; margin-bottom: 30px; line-height: 1.2; }

        .info-main-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 25px; margin-bottom: 30px; }
        .info-group label { display: block; font-size: 0.7rem; font-weight: 700; color: #94a3b8; text-transform: uppercase; margin-bottom: 6px; }
        .info-group .val { font-weight: 700; color: #334155; font-size: 1.05rem; }

        /* Style cho thanh lộ trình có thể click */
        .location-bar.clickable-bar { 
          background: #f8fafc; padding: 15px 20px; border-radius: 18px; 
          font-size: 0.95rem; color: #475569; margin-bottom: 35px; 
          border-left: 5px solid #6366f1; cursor: pointer; transition: all 0.2s ease;
        }
        .location-bar.clickable-bar:hover { background: #eef2ff; transform: scale(1.02); }

        .bottom-row { display: flex; justify-content: space-between; align-items: flex-end; border-top: 2px solid #f1f5f9; padding-top: 30px; }
        .price-section h3 { font-size: 2.5rem; font-weight: 800; margin: 0; }

        /* Modal Styles */
        .itinerary-modal-overlay { position: fixed; top: 0; left: 0; width: 100%; height: 100%; background: rgba(15, 23, 42, 0.6); backdrop-filter: blur(8px); display: flex; justify-content: center; align-items: center; z-index: 9999; padding: 20px; }
        .itinerary-modal-content { background: white; width: 100%; max-width: 650px; max-height: 85vh; border-radius: 30px; display: flex; flex-direction: column; position: relative; box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.25); }
        .modal-header-custom { padding: 25px; border-bottom: 1px solid #f1f5f9; display: flex; justify-content: space-between; align-items: center; }
        .btn-close-custom { background: #f1f5f9; border: none; font-size: 1.5rem; width: 40px; height: 40px; border-radius: 50%; display: flex; align-items: center; justify-content: center; cursor: pointer; transition: all 0.2s; }
        .btn-close-custom:hover { background: #e2e8f0; color: #ef4444; }
        .modal-body-custom { padding: 30px; overflow-y: auto; }

        /* Timeline Styles */
        .timeline-wrapper { border-left: 2px solid #e2e8f0; margin-left: 20px; padding-left: 30px; }
        .timeline-item { position: relative; margin-bottom: 35px; }
        .timeline-day { position: absolute; left: -105px; top: 0; font-size: 0.75rem; font-weight: 800; color: #6366f1; background: #eef2ff; padding: 4px 12px; border-radius: 50px; }
        .timeline-item::after { content: ''; position: absolute; left: -37px; top: 8px; width: 14px; height: 14px; background: #6366f1; border: 3px solid white; border-radius: 50%; box-shadow: 0 0 0 4px rgba(99, 102, 241, 0.1); }
        .itinerary-desc { font-size: 0.9rem; color: #64748b; line-height: 1.6; white-space: pre-line; }

        .custom-loader { width: 50px; height: 50px; border: 5px solid #f3f3f3; border-top: 5px solid #27ae60; border-radius: 50%; animation: spin 1s linear infinite; }
        @keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }
        .animate-slideUp { animation: slideUp 0.4s cubic-bezier(0.16, 1, 0.3, 1); }
        @keyframes slideUp { from { opacity: 0; transform: translateY(20px); } to { opacity: 1; transform: translateY(0); } }

        @media (max-width: 768px) {
          .ticket-container { flex-direction: column; }
          .ticket-left { width: 100%; border-radius: 35px 35px 0 0; }
          .ticket-right { width: 100%; border-radius: 0 0 35px 35px; border-left: none; border-top: 2px dashed #edf2f7; }
          .punch-hole { display: none; }
          .info-main-grid { grid-template-columns: 1fr; }
          .timeline-day { left: -10px; top: -30px; }
          .timeline-wrapper { margin-left: 0; margin-top: 20px; }
        }
      `}</style>
    </div>
  );
};

export default ShowDetailTicket;