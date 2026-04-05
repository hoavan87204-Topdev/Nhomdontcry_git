import React, { useEffect, useState } from "react";

function AdminTours() {
    const [tours, setTours] = useState([]);
    const [categories, setCategories] = useState([]);
    
    const [editId, setEditId] = useState(null);
    const [title, setTitle] = useState("");
    const [description, setDescription] = useState("");
    const [price, setPrice] = useState("");
    const [maxSlot, setMaxSlot] = useState("");
    const [timeRegister, setTimeRegister] = useState("");
    const [startDate, setStartDate] = useState("");
    const [endDate, setEndDate] = useState("");
    const [selectedCategoryId, setSelectedCategoryId] = useState("");
    const [selectedFiles, setSelectedFiles] = useState([]);
   
     // Quản lý 3 file ảnh riêng biệt
    const [imageFiles1, setImageFiles1] = useState([null, null, null]);
    const [imageFiles2, setImageFiles2] = useState([null, null, null]);
    const [isSubmitting, setIsSubmitting] = useState(false);

    useEffect(() => {
        loadTours();
        loadCategories();
    }, []);

    const loadTours = () => {
        fetch("http://localhost:8080/api/admin/tours",{
        headers: { Authorization: `Bearer ${localStorage.getItem("token")}` }
      })
            .then(res => res.json())
            .then(data => setTours(data))
            .catch(err => console.error("Lỗi:", err));
    };

    const loadCategories = () => {
        fetch("http://localhost:8080/api/admin/categories",
        {
        method: "GET",
        headers: { Authorization: `Bearer ${localStorage.getItem("token")}` }
        })
            .then(res => res.json())
            .then(data => setCategories(data))
            .catch(err => console.error("Lỗi:", err));
    };
     const handleFileChange = (index, e) => {
        const file = e.target.files[0];
        if (file) {
            const newFiles = [...imageFiles1];
            newFiles[index] = file;
            setImageFiles1(newFiles);

            const newPreviews = [...imageFiles2];
            newPreviews[index] = URL.createObjectURL(file);
            setImageFiles2(newPreviews);
        }
    };

    const handleEdit = (tour) => {
        setEditId(tour.id);
        setTitle(tour.title);
        setDescription(tour.description || "");
        setPrice(tour.price);
        setMaxSlot(tour.maxSlot);
        setTimeRegister(tour.timeRegister);
        setStartDate(tour.startDate);
        setEndDate(tour.endDate);
        setSelectedCategoryId(tour.category?.id || "");
        setSelectedFiles([]); 
        // Cuộn lên đầu trang mượt mà để sửa
         setImageFiles1([null, null, null]);
        setImageFiles2([null, null, null]);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const resetForm = () => {
        setEditId(null);
        setTitle(""); setDescription(""); setPrice(""); 
        setMaxSlot("");setTimeRegister("") ;setStartDate(""); setEndDate("");
        setSelectedCategoryId(""); setSelectedFiles([]); setImageFiles1([null, null, null]); setImageFiles2([null, null, null]);
    };

    const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Kiểm tra nhanh các trường bắt buộc
    if (!selectedCategoryId) {
        alert("Vui lòng chọn danh mục!");
        return;
    }

    setIsSubmitting(true);

    // 1. Khởi tạo FormData
    const formData = new FormData();

    // 2. Chuẩn bị dữ liệu Tour (Dưới dạng chuỗi JSON)
    const tourData = {
        title,
        description,
        price: parseFloat(price),
        maxSlot: parseInt(maxSlot),
        timeRegister,
        startDate,
        endDate,
        currentSlot: 0
    };

    // 3. Append dữ liệu vào FormData
    // Backend cần nhận @RequestPart("tour") và @RequestPart("images")
    formData.append("tour", new Blob([JSON.stringify(tourData)], { type: "application/json" }));

    imageFiles1.forEach((file) => {
        if (file) {
            formData.append("images", file);
        }
    });

    try {
        const url = editId
            ? `http://localhost:8080/api/admin/tours/${editId}/category/${selectedCategoryId}`
            : `http://localhost:8080/api/admin/tours/category/${selectedCategoryId}`;

        const method = editId ? "PUT" : "POST";

        // 4. Thực hiện Fetch (BỎ Header Content-Type để trình duyệt tự xử lý Multipart)
        const res = await fetch(url, {
            method: method,
            headers: {
                // TUYỆT ĐỐI KHÔNG để "Content-Type" ở đây khi dùng FormData
                "Authorization": `Bearer ${localStorage.getItem("token")}`
            },
            body: formData // Gửi trực tiếp đối tượng formData
        });

        if (res.ok) {
            alert(editId ? "Cập nhật thành công!" : "Thêm mới thành công!");
            loadTours();
            resetForm();
        } else {
            const errorText = await res.text();
            alert("Thao tác thất bại: " + (errorText || res.statusText));
        }
    } catch (err) {
        console.error("Lỗi kết nối:", err);
        alert("Lỗi kết nối server!");
    } finally {
        setIsSubmitting(false);
    }
};

                const handleDelete = (id) => {
                    if (window.confirm("⚠️ Bạn có chắc chắn muốn xóa tour này vĩnh viễn không?")) {
                        fetch(`http://localhost:8080/api/admin/tours/${id}`, { 
                    method: "DELETE",headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${localStorage.getItem("token")}` 
                }
                })
                .then(res => {
                    if(res.ok) {
                        loadTours();
                        if(editId === id) resetForm();
                    } else {
                        alert("Không thể xóa tour này!");
                    }
                })
                .catch(err => console.error("Lỗi xóa:", err));
        }
    };

    return (
        <div className="bg-light min-vh-100 pb-5">
            {/* Navbar Admin */}
            <div className="bg-white shadow-sm mb-4 border-bottom">
                <div className="container-fluid py-3 px-4 d-flex justify-content-between align-items-center">
                    <h4 className="mb-0 fw-bold text-primary">
                        <i className="bi bi-shield-lock-fill me-2"></i>Quản Lý Chuyến Đi
                    </h4>
                    <button className="btn btn-sm btn-outline-secondary rounded-pill shadow-sm" onClick={loadTours}>
                        <i className="bi bi-arrow-clockwise me-1"></i> Làm mới danh sách
                    </button>
                </div>
            </div>

            <div className="container-fluid px-4">
                <div className="row g-4">
                    {/* CỘT TRÁI: FORM NHẬP LIỆU */}
                    <div className="col-lg-4">
                    <div className="card border-0 shadow-lg sticky-top rounded-4 overflow-hidden" style={{ top: '20px', zIndex: 10 }}>
                        {/* Header với Gradient để trông hiện đại hơn */}
                        <div className={`card-header border-0 py-3 text-center ${editId ? 'bg-warning text-dark' : 'bg-primary text-white'}`}>
                            <h5 className="mb-0 fw-bold text-uppercase">
                                <i className={`bi ${editId ? 'bi-pencil-square' : 'bi-plus-circle-fill'} me-2`}></i>
                                {editId ? "Chỉnh sửa Tour" : "Tạo Tour mới"}
                            </h5>
                        </div>

                        <div className="card-body p-4 bg-white">
                            <form onSubmit={handleSubmit}>
                                {/* Tên chuyến đi */}
                                <div className="mb-3">
                                    <label className="form-label small fw-bold text-muted text-uppercase">Tên chuyến đi</label>
                                    <input type="text" className="form-control bg-light border-0 py-2 shadow-sm" value={title || ""} onChange={e => setTitle(e.target.value)} placeholder="Nhập tên tour..." required />
                                </div>
                                
                                {/* Danh mục & Giá vé - Chia đôi 50/50 */}
                                <div className="row g-3 mb-3">
                                    <div className="col-6">
                                        <label className="form-label small fw-bold text-muted text-uppercase">Danh mục</label>
                                        <select className="form-select bg-light border-0 py-2 shadow-sm" value={selectedCategoryId || ""} onChange={e => setSelectedCategoryId(e.target.value)} required>
                                            <option value="">Chọn loại...</option>
                                            {categories.map(cat => <option key={cat.id} value={cat.id}>{cat.name}</option>)}
                                        </select>
                                    </div>
                                    <div className="col-6">
                                        <label className="form-label small fw-bold text-muted text-uppercase">Giá vé (VNĐ)</label>
                                        <input type="number" className="form-control bg-light border-0 py-2 shadow-sm" value={price || ""} onChange={e => setPrice(e.target.value)} required />
                                    </div>
                                </div>

                                {/* Mô tả */}
                                <div className="mb-3">
                                    <label className="form-label small fw-bold text-muted text-uppercase">Mô tả lịch trình</label>
                                    <textarea className="form-control bg-light border-0 shadow-sm" rows="3" value={description || ""} onChange={e => setDescription(e.target.value)} placeholder="Nhập lịch trình..."></textarea>
                                </div>

                                {/* Hình ảnh */}
                                <div className="mb-4">
                                        <label className="form-label small fw-bold text-primary text-uppercase">Hình ảnh tour (Tối đa 3)</label>
                                        <div className="row g-2">
                                            {[0, 1, 2].map((i) => (
                                                <div key={i} className="col-4">
                                                    <div className="position-relative border rounded d-flex align-items-center justify-content-center bg-white" style={{ height: "100px", overflow: "hidden" }}>
                                                        {imageFiles2[i] ? (
                                                            <img src={imageFiles2[i]} alt="preview" className="w-100 h-100 object-fit-cover" />
                                                        ) : (
                                                            <div className="text-center text-muted">
                                                                <i className="bi bi-image" style={{fontSize: "1.5rem"}}></i>
                                                                <div style={{fontSize: "0.6rem"}}>Ảnh {i + 1}</div>
                                                            </div>
                                                        )}
                                                        <input 
                                                            type="file" 
                                                            className="position-absolute w-100 h-100 opacity-0" 
                                                            style={{cursor: "pointer"}} 
                                                            onChange={(e) => handleFileChange(i, e)}
                                                            accept="image/*"
                                                            required={!editId && i === 0} // Bắt buộc ảnh 1 nếu là thêm mới
                                                        />
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    </div>

                                {/* Khu vực thông số - Chia lưới 2x2 để đều và đẹp */}
                                <div className="bg-light p-3 rounded-3 mb-4 shadow-inner">
                                    <div className="row g-3">
                                        <div className="col-6">
                                            <label className="form-label extra-small fw-bold text-muted text-uppercase">Số chỗ</label>
                                            <input type="number" className="form-control border-0 shadow-sm" value={maxSlot || ""} onChange={e => setMaxSlot(e.target.value)} required />
                                        </div>
                                        <div className="col-6">
                                            <label className="form-label extra-small fw-bold text-danger text-uppercase">Hạn đăng ký</label>
                                            <input type="date" className="form-control border-0 shadow-sm px-1" value={timeRegister || ""} onChange={e => setTimeRegister(e.target.value)} required />
                                        </div>
                                        <div className="col-6">
                                            <label className="form-label extra-small fw-bold text-muted text-uppercase">Ngày đi</label>
                                            <input type="date" className="form-control border-0 shadow-sm px-1" value={startDate || ""} onChange={e => setStartDate(e.target.value)} required />
                                        </div>
                                        <div className="col-6">
                                            <label className="form-label extra-small fw-bold text-muted text-uppercase">Ngày về</label>
                                            <input type="date" className="form-control border-0 shadow-sm px-1" value={endDate || ""} onChange={e => setEndDate(e.target.value)} required />
                                        </div>
                                    </div>
                                </div>

                                {/* Nút hành động */}
                                <div className="d-grid gap-2">
                                    <button type="submit" className={`btn py-2 fw-bold shadow-sm rounded-pill ${editId ? 'btn-warning text-dark' : 'btn-primary'}`} disabled={isSubmitting}>
                                        {isSubmitting ? <span className="spinner-border spinner-border-sm me-2"></span> : <i className="bi bi-send-fill me-2"></i>}
                                        {editId ? "LƯU THAY ĐỔI" : "ĐĂNG TOUR NGAY"}
                                    </button>
                                    {editId && (
                                        <button type="button" className="btn btn-outline-secondary btn-sm border-0 rounded-pill" onClick={resetForm}>
                                            <i className="bi bi-x-circle me-1"></i> Hủy & Thêm mới
                                        </button>
                                    )}
                                </div>
                            </form>
                        </div>
                    </div>
                </div>

                    {/* CỘT PHẢI: DANH SÁCH TOUR */}
                    <div className="col-lg-8">
                        <div className="card border-0 shadow-sm overflow-hidden">
                            <div className="card-header bg-white py-3 border-0">
                                <div className="d-flex justify-content-between align-items-center">
                                    <h5 className="mb-0 fw-bold">Hiện có <span className="text-primary">{tours.length}</span> chuyến đi</h5>
                                    <div className="input-group input-group-sm w-50">
                                        <span className="input-group-text bg-light border-0"><i className="bi bi-search"></i></span>
                                        <input type="text" className="form-control bg-light border-0" placeholder="Tìm tên tour..." />
                                    </div>
                                </div>
                            </div>
                            <div className="table-responsive">
                                <table className="table table-hover align-middle mb-0">
                                    <thead className="bg-light">
                                        <tr>
                                            <th className="ps-4 py-3 small text-uppercase text-muted">Tour</th>
                                            <th className="py-3 small text-uppercase text-muted">Danh mục</th>
                                            <th className="py-3 small text-uppercase text-muted text-end">Giá bán</th>
                                            <th className="py-3 small text-uppercase text-muted text-center">Trạng thái</th>
                                            <th className="py-3 small text-uppercase text-muted text-center">Hành động</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {tours.map(t => (
                                            <tr key={t.id} className={editId === t.id ? "table-warning" : ""}>
                                                <td className="ps-4">
                                                    <div className="d-flex align-items-center">
                                                        <img 
                                                            src={t.image && t.image.length > 0 
                                                                ? `http://localhost:8080/${t.image[0].replace(/^\//, '')}` 
                                                                : "https://via.placeholder.com/100"} 
                                                            className="rounded me-3 shadow-sm" style={{width: "70px", height: "45px", objectFit: "cover"}} alt="tour"
                                                        />
                                                        <div>
                                                            <div className="fw-bold text-dark mb-0">{t.title}</div>
                                                            <div className="text-muted extra-small" style={{fontSize: '0.7rem'}}>
                                                                ID: {t.id} | <i className="bi bi-clock me-1"></i>{t.startDate}
                                                            </div>
                                                        </div>
                                                    </div>
                                                </td>
                                                <td><span className="badge rounded-pill bg-info-subtle text-info border border-info-subtle">{t.category?.name}</span></td>
                                                <td className="text-end fw-bold text-danger">{new Intl.NumberFormat('vi-VN').format(t.price)}đ</td>
                                                <td>
                                                    <div className="text-center">
                                                        <div className="small fw-bold text-muted">{t.currentSlot}/{t.maxSlot}</div>
                                                        <div className="progress mx-auto" style={{height: "4px", width: "50px"}}>
                                                            <div className="progress-bar bg-success" style={{width: `${(t.currentSlot/t.maxSlot)*100}%`}}></div>
                                                        </div>
                                                    </div>
                                                </td>
                                                <td className="text-center px-3">
                                                    <div className="btn-group shadow-sm">
                                                        <button 
                                                            className="btn btn-white btn-sm border" 
                                                            onClick={() => handleEdit(t)}
                                                            title="Sửa"
                                                        >
                                                            <i className="bi bi-pencil-fill text-primary"></i>
                                                        </button>
                                                        <button 
                                                            className="btn btn-white btn-sm border" 
                                                            onClick={() => handleDelete(t.id)}
                                                            title="Xóa"
                                                        >
                                                            <i className="bi bi-trash3-fill text-danger"></i>
                                                        </button>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                            {tours.length === 0 && (
                                <div className="text-center py-5">
                                    <i className="bi bi-cloud-slash display-4 text-muted"></i>
                                    <p className="text-muted mt-2">Dữ liệu trống.</p>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default AdminTours;