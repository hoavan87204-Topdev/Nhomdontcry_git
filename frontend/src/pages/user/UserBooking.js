import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";

function BookingTour() {
  const { tourId } = useParams();
  const navigate = useNavigate();

  const [tour, setTour] = useState(null);
  const [seats, setSeats] = useState(1);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ type: "", text: "" });

  // 👉 Lấy thông tin tour
  useEffect(() => {
    fetch(`http://localhost:8080/api/user/tours/${tourId}`)
      .then((res) => {
        if (!res.ok) throw new Error("Không load được tour");
        return res.json();
      })
      .then((data) => setTour(data))
      .catch(() =>
        setMessage({ type: "danger", text: "Lỗi tải thông tin tour" })
      );
  }, [tourId]);

const handleBooking = async (e) => {
  e.preventDefault();

  // 1. Lấy dữ liệu từ localStorage
  const userData = JSON.parse(localStorage.getItem("user"));
  const token = localStorage.getItem("token");

  // 2. Kiểm tra đăng nhập
  if (!userData || !userData.id) {
    alert("Vui lòng đăng nhập lại để xác thực ID!");
    navigate("/login");
    return;
  }

  // 3. Kiểm tra số lượng chỗ (Validation)
  if (!seats || seats <= 0) {
    setMessage({ type: "danger", text: "Vui lòng chọn số lượng người tham gia!" });
    return;
  }

  // Kiểm tra nếu số chỗ đặt vượt quá số chỗ còn trống
  const remainingSlots = tour.maxSlot - tour.currentSlot;
  if (seats > remainingSlots) {
    setMessage({ type: "danger", text: `Chỉ còn trống ${remainingSlots} chỗ!` });
    return;
  }

  setLoading(true);

  // 4. Chuẩn bị dữ liệu gửi đi
  const bookingData = {
    userId: userData.id, // Phải đảm bảo userData.id tồn tại (không bị @JsonIgnore)
    tourId: parseInt(tourId),
    seat: parseInt(seats), // Đảm bảo là kiểu số
  };

  console.log("Dữ liệu gửi lên Server:", bookingData); // Debug để kiểm tra trước khi fetch

  try {
    const response = await fetch("http://localhost:8080/api/user/booking", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        // Nếu Backend dùng JWT thì dòng này cực kỳ quan trọng
        ...(token && { "Authorization": `Bearer ${token}` }), 
      },
      body: JSON.stringify(bookingData),
    });

    // 5. Xử lý phản hồi từ Server
    const result = await response.json();

    if (response.ok) {
      setMessage({
        type: "success",
        text: "Đặt tour thành công! Đang chuyển hướng...",
      });
      // Chuyển trang sau 1.5 giây
      setTimeout(() => navigate("/my-bookings"), 1500);
    } else {
      // Hiển thị lỗi từ Backend trả về (nếu có)
      setMessage({
        type: "danger",
        text: result.message || "Đặt tour thất bại, vui lòng kiểm tra lại!",
      });
    }
  } catch (error) {
    console.error("Lỗi fetch:", error);
    setMessage({
      type: "danger",
      text: "Không thể kết nối đến máy chủ!",
    });
  } finally {
    setLoading(false);
  }
};
  if (!tour)
    return <div className="text-center py-5">Đang tải...</div>;

  return (
    <div className="container py-5">
      <div className="row justify-content-center">
        <div className="col-md-6">
          <div className="card shadow-lg border-0 rounded-4">
            <div className="card-header bg-success text-white py-3">
              <h4 className="mb-0 fw-bold text-center">Xác nhận đặt tour</h4>
            </div>
            <div className="card-body p-4">
              <h5 className="fw-bold">{tour.title}</h5>
              <p className="text-muted small">📅 Hạn đăng ký: {tour.timeRegister}</p>
              <hr />

              <div className="d-flex justify-content-between mb-2">
                <span>Giá mỗi người:</span>
                <span className="fw-bold text-danger">
                  {new Intl.NumberFormat("vi-VN").format(tour.price)} đ
                </span>
              </div>

              <div className="d-flex justify-content-between mb-3">
                <span>Chỗ còn trống:</span>
                <span className="badge bg-info">
                  {tour.maxSlot - tour.currentSlot} chỗ
                </span>
              </div>

              <form onSubmit={handleBooking}>
                <div className="mb-4 text-center">
                  <label className="form-label d-block fw-bold">
                    Số lượng người tham gia
                  </label>
                  <div className="input-group w-50 mx-auto">
                    <button
                      type="button"
                      className="btn btn-outline-secondary"
                      onClick={() => setSeats(Math.max(1, seats - 1))}>
                      -
                    </button>
                    <input
                      type="number"
                      className="form-control text-center"
                      value={seats}
                      min="1"
                      max={tour.maxSlot - tour.currentSlot}
                      onChange={(e) => setSeats(parseInt(e.target.value))}
                    />
                    <button
                      type="button"
                      className="btn btn-outline-secondary"
                      onClick={() =>
                        setSeats(
                          Math.min(tour.maxSlot - tour.currentSlot, seats + 1),
                        )
                      }>
                      +
                    </button>
                  </div>
                </div>

                <div className="bg-light p-3 rounded-3 mb-4 d-flex justify-content-between align-items-center">
                  <span className="fw-bold">Tổng thanh toán:</span>
                  <span className="fs-4 fw-bold text-danger">
                    {new Intl.NumberFormat("vi-VN").format(tour.price * seats)}{" "}
                    đ
                  </span>
                </div>

                {message.text && (
                  <div
                    className={`alert alert-${message.type} mb-3 small text-center`}>
                    {message.text}
                  </div>
                )}

                <button
                  type="submit"
                  className="btn btn-success w-100 py-3 rounded-pill fw-bold shadow"
                  disabled={loading || tour.maxSlot - tour.currentSlot === 0}>
                  {loading ? (
                    <span className="spinner-border spinner-border-sm me-2"></span>
                  ) : (
                    "XÁC NHẬN THANH TOÁN"
                  )}
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default BookingTour;