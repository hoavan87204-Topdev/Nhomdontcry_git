import React, { useState, useEffect } from "react";

function AdminBookings() {
  const [bookings, setBookings] = useState([]);
  const [filter, setFilter] = useState("All");

  const fetchAllBookings = () => {
    fetch("http://localhost:8080/api/user/booking", {
        method: "GET",
        headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${localStorage.getItem("token")}`
        }
    })
    .then(res => {
        if (!res.ok) {
            throw new Error("Lỗi " + res.status);
        }
        return res.json();
    })
    .then(data => setBookings(data))
    .catch(err => console.error("Lỗi tải danh mục:", err));
};

  useEffect(() => {
     fetchAllBookings()
  }, []);

  // Tính toán số liệu thống kê
  const stats = {
    total: bookings.length,
    pending: bookings.filter((b) => b.status === "Pending").length,
    confirmed: bookings.filter((b) => b.status === "Confirmed").length,
    rejected: bookings.filter((b) => b.status === "Rejected" || b.status === "Canceled").length,
  };

  // Hàm lọc dữ liệu
  const filteredBookings = bookings.filter((b) => {
    if (filter === "All") return true;
    if (filter === "Rejected") return b.status === "Rejected" || b.status === "Canceled";
    return b.status === filter;
  });

  const handleConfirm = async (id) => {
  if (!window.confirm("Xác nhận duyệt đơn hàng này?")) return;

  try {
    const res = await fetch(`http://localhost:8080/api/admin/tours/confirm/${id}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${localStorage.getItem("token")}` // 
      }
    });

    if (res.ok) {
      setBookings((prev) =>
        prev.map((b) =>
          b.id === id ? { ...b, status: "Confirmed" } : b
        )
      );
    } else {
      console.error("Lỗi:", res.status);
    }

  } catch (err) {
    console.error(err);
  }
};

  const handleReject = async (id) => {
    if (!window.confirm("Bạn có chắc chắn muốn TỪ CHỐI đơn này?")) return;
    try {
      const res = await fetch(`http://localhost:8080/api/admin/tours/admindelete/${id}`, {
        method: "PUT",
        headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${localStorage.getItem("token")}` // 
      }

      });
      if (res.ok) {
        setBookings((prev) => prev.map((b) => (b.id === id ? { ...b, status: "Rejected" } : b)));
      }
    } catch (err) { console.error(err); }
  };

  return (
    <div className="container-fluid py-4 bg-light min-vh-100">
      <div className="container">
        {/* Header & Stats Section */}
        <div className="row mb-4">
          <div className="col-12 col-md-6">
            <h3 className="fw-bold text-dark mb-1">DASHBOARD QUẢN LÝ TOUR</h3>
            <p className="text-muted small">Cập nhật và phê duyệt yêu cầu đặt chỗ từ khách hàng</p>
          </div>
          <div className="col-12 col-md-6 text-md-end">
            <button onClick={fetchAllBookings} className="btn btn-white border shadow-sm rounded-pill px-4">
              <i className="bi bi-arrow-clockwise me-2"></i>Làm mới dữ liệu
            </button>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="row g-3 mb-4">
          {[
            { label: "Tổng đơn", count: stats.total, color: "primary", icon: "bi-list-ul" },
            { label: "Chờ duyệt", count: stats.pending, color: "warning", icon: "bi-hourglass-split" },
            { label: "Thành công", count: stats.confirmed, color: "success", icon: "bi-check-all" },
            { label: "Đã đóng/Hủy", count: stats.rejected, color: "danger", icon: "bi-x-circle" },
          ].map((item, idx) => (
            <div className="col-6 col-lg-3" key={idx}>
              <div className="card border-0 shadow-sm rounded-4 p-3">
                <div className="d-flex align-items-center">
                  <div className={`bg-${item.color} bg-opacity-10 p-3 rounded-3 me-3`}>
                    <i className={`bi ${item.icon} text-${item.color} fs-4`}></i>
                  </div>
                  <div>
                    <h6 className="text-muted mb-0 small uppercase fw-bold">{item.label}</h6>
                    <h4 className="fw-bold mb-0">{item.count}</h4>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Filters Section */}
        <div className="d-flex gap-2 mb-3 overflow-auto pb-2">
          {["All", "Pending", "Confirmed", "Rejected"].map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`btn btn-sm rounded-pill px-4 fw-bold shadow-sm transition-all ${
                filter === f ? "btn-dark" : "btn-white border"
              }`}
            >
              {f === "All" ? "Tất cả" : f === "Pending" ? "Chờ duyệt" : f === "Confirmed" ? "Đã duyệt" : "Đã đóng"}
            </button>
          ))}
        </div>

        {/* Table Section */}
        <div className="card border-0 shadow rounded-4 overflow-hidden">
          <div className="table-responsive" style={{ maxHeight: "600px" }}>
            <table className="table table-hover align-middle mb-0">
              <thead className="table-dark sticky-top">
                <tr>
                  <th className="ps-4">Mã đơn</th>
                  <th>Khách hàng</th>
                  <th>Thông tin Tour</th>
                  <th className="text-center">Số chỗ</th>
                  <th>Trạng thái</th>
                  <th className="text-center pe-4">Thao tác</th>
                </tr>
              </thead>
              <tbody>
                {filteredBookings.length > 0 ? (
                  filteredBookings.map((b) => (
                    <tr key={b.id}>
                      <td className="ps-4 fw-bold text-primary">#{b.id}</td>
                      <td>
                        <div className="fw-bold">{b.user?.username}</div>
                        <div className="text-muted x-small" style={{ fontSize: "11px" }}>{b.user?.email}</div>
                      </td>
                      <td>
                        <div className="fw-medium text-truncate" style={{ maxWidth: "250px" }}>{b.tour?.title}</div>
                      </td>
                      <td className="text-center">
                        <span className="badge bg-light text-dark border rounded-pill px-3">{b.seat} ghế</span>
                      </td>
                      <td>
                        <span className={`badge rounded-pill px-3 py-2 ${
                          b.status === "Pending" ? "bg-warning text-dark shadow-sm" : 
                          b.status === "Confirmed" ? "bg-success shadow-sm" : "bg-danger shadow-sm"
                        }`}>
                          <i className={`bi ${b.status === "Pending" ? "bi-clock" : b.status === "Confirmed" ? "bi-check-circle" : "bi-x-octagon"} me-1`}></i>
                          {b.status === "Pending" ? "Chờ xác nhận" : b.status === "Confirmed" ? "Đã xác nhận" : "Bị từ chối"}
                        </span>
                      </td>
                      <td className="text-center pe-4">
                        {b.status === "Pending" ? (
                          <div className="btn-group shadow-sm rounded-3 overflow-hidden">
                            <button onClick={() => handleConfirm(b.id)} className="btn btn-sm btn-success px-3">Duyệt</button>
                            <button onClick={() => handleReject(b.id)} className="btn btn-sm btn-outline-danger px-3 bg-white">Từ chối</button>
                          </div>
                        ) : (
                          <span className="text-muted small italic fw-medium">
                            <i className="bi bi-lock-fill me-1"></i>Đã đóng đơn
                          </span>
                        )}
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="6" className="text-center py-5 text-muted">
                      <i className="bi bi-inbox fs-1 d-block mb-2"></i>
                      Không tìm thấy đơn hàng nào phù hợp.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}

export default AdminBookings;