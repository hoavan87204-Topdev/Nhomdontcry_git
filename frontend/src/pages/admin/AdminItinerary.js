import React, { useState, useEffect } from "react";
import axios from "axios";

const AdminItinerary = () => {
  const [tours, setTours] = useState([]);
  const [selectedTour, setSelectedTour] = useState(null);
  const [itineraries, setItineraries] = useState([]);
  const [isEditing, setIsEditing] = useState(false); // Trạng thái sửa
  const [editId, setEditId] = useState(null);       // ID đang sửa
  const [formData, setFormData] = useState({
    dayNumber: "",
    title: "",
    location: "",
    description: ""
  });

  const token = JSON.parse(localStorage.getItem("user"))?.accessToken;

  // 1. Lấy danh sách Tour
  useEffect(() => {
    const fetchTours = async () => {
      try {
        const res = await axios.get("http://localhost:8080/api/admin/tours", {
          headers: { Authorization: `Bearer ${localStorage.getItem("token")}` }
        });
        setTours(res.data);
      } catch (error) {
        console.error("Lỗi lấy danh sách tour", error);
      }
    };
    fetchTours();
  }, [token]);

  // 2. Lấy lịch trình khi chọn Tour
  const fetchItineraries = async (tourId) => {
    if (!tourId) return;
    try {
      const res = await axios.get(`http://localhost:8080/api/admin/staff/tours/${tourId}/itineraries`, {
        headers: { Authorization: `Bearer ${localStorage.getItem("token")}` }
      });
      setItineraries(res.data.sort((a, b) => a.dayNumber - b.dayNumber));
    } catch (error) {
      console.error("Lỗi lấy lịch trình:", error);
    }
  };

  const handleTourChange = (e) => {
    const id = e.target.value;
    resetForm(); // Reset form khi đổi tour
    if (!id) {
      setSelectedTour(null);
      setItineraries([]);
      return;
    }
    const tour = tours.find(t => t.id.toString() === id);
    setSelectedTour(tour);
    fetchItineraries(id);
  };

  const resetForm = () => {
    setFormData({ dayNumber: "", title: "", location: "", description: "" });
    setIsEditing(false);
    setEditId(null);
  };

  // 3. Hàm Xóa lịch trình
  const handleDelete = async (id) => {
    if (!window.confirm("Bạn có chắc muốn xóa ngày lịch trình này?")) return;
    try {
      await axios.delete(`http://localhost:8080/api/admin/staff/${id}`, {
        headers: { Authorization: `Bearer ${localStorage.getItem("token")}` }
      });
      alert("Xóa thành công!");
      fetchItineraries(selectedTour.id);
    } catch (error) {
      alert("Lỗi khi xóa lịch trình!");
    }
  };

  // 4. Chuẩn bị dữ liệu để Sửa
  const startEdit = (it) => {
    setIsEditing(true);
    setEditId(it.id);
    setFormData({
      dayNumber: it.dayNumber,
      title: it.title,
      location: it.location,
      description: it.description
    });
    window.scrollTo({ top: 0, behavior: 'smooth' }); // Cuộn lên đầu để sửa
  };

  // 5. Submit (Thêm hoặc Cập nhật)
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!selectedTour) return alert("Vui lòng chọn Tour trước!");

    try {
      if (isEditing) {
        // Gọi API Cập nhật (PUT)
        await axios.put(
         `http://localhost:8080/api/admin/staff/${editId}`,
        formData,
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`
          }
        }
      );
        alert("Cập nhật thành công!");
      } else {
        // Gọi API Thêm mới (POST)
        await axios.post(
          `http://localhost:8080/api/admin/staff/admin/tours/${selectedTour.id}/itineraries`,
          formData,
          {
            headers: {
              Authorization: `Bearer ${localStorage.getItem("token")}`
            }
          }
        );
        alert("Thêm lịch trình thành công!");
      }
      resetForm();
      fetchItineraries(selectedTour.id);
    } catch (error) {
      alert("Lỗi khi xử lý lịch trình!");
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return "Chưa cập nhật";
    return new Date(dateString).toLocaleDateString("vi-VN");
  };

  return (
    <div className="container-fluid py-4">
      <h3 className="mb-4 fw-bold text-primary">Quản lý Lịch trình Tour</h3>

      <div className="mb-4 p-4 bg-white border rounded shadow-sm">
        <label className="form-label fw-bold">Chọn Tour cần soạn lịch trình:</label>
        <select className="form-select mb-3" value={selectedTour?.id || ""} onChange={handleTourChange}>
          <option value="">-- Chọn một Tour --</option>
          {tours.map(t => <option key={t.id} value={t.id}>{t.title}</option>)}
        </select>

        {selectedTour && (
          <div className="row mt-3 p-3 bg-light rounded border-start border-4 border-info">
            <div className="col-md-6">
              <p className="mb-1 text-muted small">Ngày bắt đầu: <b>{formatDate(selectedTour.startDate)}</b></p>
            </div>
            <div className="col-md-6 border-start">
              <p className="mb-1 text-muted small">Ngày kết thúc: <b>{formatDate(selectedTour.endDate)}</b></p>
            </div>
          </div>
        )}
      </div>

      {selectedTour && (
        <div className="row">
          <div className="col-md-5">
            <div className="card p-3 shadow-sm sticky-top" style={{ top: "20px", zIndex: 1 }}>
              <h5 className="mb-3 fw-bold text-dark">
                <i className={`bi ${isEditing ? 'bi-pencil-square' : 'bi-plus-square'} me-2`}></i>
                {isEditing ? "Cập nhật ngày" : "Thêm ngày mới"}
              </h5>
              <form onSubmit={handleSubmit}>
                <div className="mb-2">
                  <label className="form-label small fw-bold">Ngày thứ:</label>
                  <input type="number" className="form-control" value={formData.dayNumber}
                    onChange={(e) => setFormData({...formData, dayNumber: e.target.value})} required />
                </div>
                <div className="mb-2">
                  <label className="form-label small fw-bold">Tiêu đề ngày:</label>
                  <input type="text" className="form-control" value={formData.title}
                    onChange={(e) => setFormData({...formData, title: e.target.value})} required />
                </div>
                <div className="mb-2">
                  <label className="form-label small fw-bold">Địa điểm:</label>
                  <input type="text" className="form-control" value={formData.location}
                    onChange={(e) => setFormData({...formData, location: e.target.value})} required />
                </div>
                <div className="mb-3">
                  <label className="form-label small fw-bold">Mô tả hoạt động:</label>
                  <textarea className="form-control" rows="5" value={formData.description}
                    onChange={(e) => setFormData({...formData, description: e.target.value})} required></textarea>
                </div>
                
                <div className="d-flex gap-2">
                    <button type="submit" className={`btn ${isEditing ? 'btn-success' : 'btn-primary'} flex-grow-1 fw-bold`}>
                        {isEditing ? "CẬP NHẬT" : "LƯU LỊCH TRÌNH"}
                    </button>
                    {isEditing && (
                        <button type="button" className="btn btn-secondary" onClick={resetForm}>HỦY</button>
                    )}
                </div>
              </form>
            </div>
          </div>

          <div className="col-md-7">
            <h5 className="mb-3 fw-bold"><i className="bi bi-list-ul me-2"></i>Lịch trình hiện tại</h5>
            <div className="list-group shadow-sm">
              {itineraries.map(it => (
                <div key={it.id} className="list-group-item p-3">
                  <div className="d-flex w-100 justify-content-between align-items-start">
                    <div>
                        <h6 className="mb-1 fw-bold text-primary">Ngày {it.dayNumber}: {it.title}</h6>
                        <span className="badge bg-info-subtle text-info border border-info-subtle rounded-pill">{it.location}</span>
                    </div>
                    {/* NÚT THAO TÁC */}
                    <div className="d-flex gap-2">
                        <button className="btn btn-sm btn-outline-warning" onClick={() => startEdit(it)}>
                            <i className="bi bi-pencil"></i>
                        </button>
                        <button className="btn btn-sm btn-outline-danger" onClick={() => handleDelete(it.id)}>
                            <i className="bi bi-trash"></i>
                        </button>
                    </div>
                  </div>
                  <p className="mb-1 small text-secondary mt-3" style={{whiteSpace: "pre-line"}}>
                    {it.description}
                  </p>
                </div>
              ))}
              {itineraries.length === 0 && (
                <div className="text-center py-5 bg-white border rounded">
                   <p className="text-muted">Tour này chưa có lịch trình nào.</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminItinerary;