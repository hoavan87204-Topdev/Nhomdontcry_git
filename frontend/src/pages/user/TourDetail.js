import React, { useEffect, useState } from "react";
import { useParams, useNavigate,Link } from "react-router-dom";

const TourDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [tour, setTour] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeImg, setActiveImg] = useState(0);

  useEffect(() => {
    const fetchTourDetail = async () => {
      try {
        const res = await fetch(`http://localhost:8080/api/user/tours/${id}`);
        if (!res.ok) throw new Error("Không tìm thấy tour");
        const data = await res.json();
        setTour(data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchTourDetail();
  }, [id]);

  if (loading) return <div className="text-center py-5">Đang tải thông tin tour...</div>;
  if (!tour) return <div className="text-center py-5">Tour không tồn tại!</div>;
// --- THÊM LOGIC KIỂM TRA TRẠNG THÁI Ở ĐÂY ---
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const deadline = tour.timeRegister ? new Date(tour.timeRegister) : null;
  
  const isExpired = deadline && deadline < today; // Kiểm tra hết hạn
  const isOutOfSlots = (tour.maxSlot - tour.currentSlot) <= 0; // Kiểm tra hết chỗ
  const isDisabled = isExpired || isOutOfSlots; // Vô hiệu hóa nếu vi phạm 1 trong 2

  let buttonText = "ĐẶT TOUR NGAY";
  if (isExpired) buttonText = "HẾT HẠN ĐĂNG KÝ";
  else if (isOutOfSlots) buttonText = "HẾT CHỖ";
  // ------------------------------------------
    // ... phần code bên dưới
  return (
    <div className="container py-5">
      <Link to="/" className="btn btn-link text-success p-0 mb-4 text-decoration-none">
                ← Quay lại danh sách
       </Link>

      <div className="row g-4">
        {/* CỘT TRÁI: HÌNH ẢNH & MÔ TẢ CHI TIẾT */}
        <div className="col-lg-8">
          <div className="main-image mb-3">
            <img
              src={tour.image && tour.image.length > 0 
                ? `http://localhost:8080/${tour.image[activeImg].replace(/^\//, '')}` 
                : "https://via.placeholder.com/800x500"}
              className="rounded-4 shadow-sm w-100"
              style={{ height: "500px", objectFit: "cover" }}
              alt={tour.title}
            />
          </div>
          
          <div className="d-flex gap-2 overflow-auto pb-3 mb-4">
            {tour.image?.map((img, index) => (
              <img
                key={index}
                src={`http://localhost:8080/${img.replace(/^\//, '')}`}
                className={`rounded-3 border ${activeImg === index ? 'border-success border-2' : 'opacity-75'}`}
                style={{ width: "110px", height: "75px", objectFit: "cover", cursor: "pointer", transition: "0.3s" }}
                onClick={() => setActiveImg(index)}
                alt="thumbnail"
              />
            ))}
          </div>

          <hr />

          <div className="mt-4">
            <h4 className="fw-bold mb-3 text-success">Mô tả hành trình</h4>
            <div className="text-dark lh-base" style={{ whiteSpace: "pre-line", fontSize: "1.05rem" }}>
              {tour.description || "Chưa có mô tả chi tiết cho tour này."}
            </div>
          </div>
        </div>

        {/* CỘT PHẢI: SIDEBAR THÔNG TIN & ĐẶT TOUR (STICKY) */}
        <div className="col-lg-4">
          <div className="card border-0 shadow-lg rounded-4 p-4 sticky-top" style={{ top: "20px", zIndex: 10 }}>
            <span className="badge bg-light text-success border border-success mb-2 w-fit-content" style={{width: "fit-content"}}>
              {tour.category?.name || "Tour du lịch"}
            </span>
            <h3 className="fw-bold mb-2">{tour.title}</h3>
            
            <div className="py-3 border-bottom mb-3">
              <small className="text-muted">Giá chỉ từ</small>
              <h2 className="text-danger fw-bold m-0">
                {new Intl.NumberFormat("vi-VN").format(tour.price)} đ
              </h2>
            </div>

            <div className="row g-3 mb-4 info-box">
            <div className="col-6">
              <div className="info-item">
                <i className="bi bi-calendar-check icon"></i>
                <div>
                  <small className="label">Thời gian đăng ký</small>
                  <div>
                    <small className="label">Đến ngày</small>
                    <span className="mx-1">→</span>
                    {new Date(tour.timeRegister).toLocaleDateString("vi-VN")}
                  </div>
                  <small className="label">Thời gian tour khởi hành</small>
                  <div className="value">
                    {new Date(tour.startDate).toLocaleDateString("vi-VN")}
                    <span className="mx-1">→</span>
                    {new Date(tour.endDate).toLocaleDateString("vi-VN")}
                  </div>
                </div>
              </div>
            </div>

            <div className="col-6">
              <div className="info-item">
                <i className="bi bi-people icon"></i>
                <div>
                  <small className="label">Số chỗ còn</small>
                  <div className="value text-success">
                    {tour.maxSlot - tour.currentSlot} ghế
                  </div>
                </div>
              </div>
            </div>
          </div>
            <div className="row g-3 mb-4 info-box">
      <div className="col-12"> {/* Chỉnh col-12 để thông tin ngày tháng rộng rãi hơn */}
        <div className="info-item mb-3">
          <i className="bi bi-calendar-check icon text-primary"></i>
          <div>
            <small className="label d-block fw-bold">Hạn đăng ký:</small>
            <span className={`value ${isExpired ? 'text-danger fw-bold' : ''}`}>
              Đến hết ngày {new Date(tour.timeRegister).toLocaleDateString("vi-VN")}
            </span>
          </div>
        </div>
        
        <div className="info-item mb-3">
          <i className="bi bi-cursor-fill icon text-success"></i>
          <div>
            <small className="label d-block fw-bold">Lịch trình tour:</small>
            <span className="value">
              {new Date(tour.startDate).toLocaleDateString("vi-VN")} 
              <span className="mx-1">→</span>
              {new Date(tour.endDate).toLocaleDateString("vi-VN")}
            </span>
          </div>
        </div>

              <div className="info-item">
                <i className="bi bi-people icon text-info"></i>
                <div>
                  <small className="label d-block fw-bold">Tình trạng chỗ:</small>
                  <span className={`value ${isOutOfSlots ? 'text-danger' : 'text-success'}`}>
                    {isOutOfSlots ? "Đã hết chỗ" : `Còn trống ${tour.maxSlot - tour.currentSlot} ghế`}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* NÚT BẤM ĐÃ NÂNG CẤP */}
          <button 
            className={`btn w-100 py-3 rounded-pill fw-bold fs-5 shadow transition-all ${
              isDisabled ? 'btn-secondary opacity-75' : 'btn-success'
            }`}
            style={{ letterSpacing: "1px" }}
            onClick={() => !isDisabled && navigate(`/booking/${tour.id}`)}
            disabled={isDisabled}
          >
            {buttonText}
          </button>
          {isExpired && !isOutOfSlots && (
            <p className="text-danger small text-center mt-2 mb-0 fw-bold">
              <i className="bi bi-exclamation-octagon-fill me-1"></i>
              Tour này đã dừng nhận khách.
            </p>
          )}
            
            <p className="text-center text-muted small mt-3 mb-0">
              <i className="bi bi-shield-check"></i> Đảm bảo hoàn tiền trong 24h
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TourDetail;