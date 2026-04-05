import React, { useState, useEffect } from "react";

function AdminCategories() {
    const [categories, setCategories] = useState([]);
    const [name, setName] = useState("");
    const [editId, setEditId] = useState(null); // Lưu ID khi đang sửa
    const [isSubmitting, setIsSubmitting] = useState(false);

    useEffect(() => {
        loadCategories();
    }, []);

    const loadCategories = () => {
    fetch("http://localhost:8080/api/admin/categories", {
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
    .then(data => setCategories(data))
    .catch(err => console.error("Lỗi tải danh mục:", err));
};

    // Chuẩn bị dữ liệu để sửa
    const handleEdit = (cat) => {
        setEditId(cat.id);
        setName(cat.name);
    };

    // Hủy trạng thái sửa
    const resetForm = () => {
        setEditId(null);
        setName("");
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        setIsSubmitting(true);

        const url = editId 
            ? `http://localhost:8080/api/admin/categories/${editId}` 
            : "http://localhost:8080/api/admin/categories";
        
        const method = editId ? "PUT" : "POST";

        fetch(url, {
        method: method,
        headers: { 
            "Content-Type": "application/json",
            "Authorization": `Bearer ${localStorage.getItem("token")}`
        },
        body: JSON.stringify({ name: name })
    })
        .then(res => {
            if (res.ok) {
                alert(editId ? "Cập nhật thành công!" : "Thêm mới thành công!");
                resetForm();
                loadCategories();
            } else {
                alert("Thao tác thất bại!");
            }
        })
        .catch(() => alert("Lỗi kết nối server!"))
        .finally(() => setIsSubmitting(false));
    };

    const handleDelete = (id) => {
        if (window.confirm("Bạn có chắc chắn muốn xóa danh mục này? (Lưu ý: Các tour thuộc danh mục này có thể bị ảnh hưởng)")) {
            fetch(`http://localhost:8080/api/admin/categories/${id}`, {
                method: "DELETE",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${localStorage.getItem("token")}`
                }
            })
            .then(res => {
                if (res.ok) {
                    loadCategories();
                    if (editId === id) resetForm();
                } else {
                    alert("Không thể xóa danh mục đang có tour hoạt động!");
                }
            });
        }
    };

    return (
        <div className="container-fluid py-4">
            <div className="d-flex align-items-center mb-4">
                <i className="bi bi-tags-fill fs-3 text-primary me-2"></i>
                <h2 className="fw-bold mb-0">Quản lý Danh mục</h2>
            </div>

            <div className="row g-4">
                {/* FORM NHẬP LIỆU */}
                <div className="col-md-4">
                    <div className="card shadow-sm border-0">
                        <div className={`card-header py-3 ${editId ? 'bg-warning text-dark' : 'bg-primary text-white'}`}>
                            <h5 className="mb-0 fw-bold small text-uppercase">
                                {editId ? "Chỉnh sửa danh mục" : "Thêm danh mục mới"}
                            </h5>
                        </div>
                        <div className="card-body p-4">
                            <form onSubmit={handleSubmit}>
                                <div className="mb-3">
                                    <label className="form-label small fw-bold text-muted">TÊN DANH MỤC</label>
                                    <input 
                                        className="form-control bg-light border-0 py-2" 
                                        placeholder="Ví dụ: Du lịch tâm linh" 
                                        value={name}
                                        onChange={e => setName(e.target.value)}
                                        required
                                    />
                                </div>
                                <div className="d-grid gap-2">
                                    <button className={`btn py-2 fw-bold ${editId ? 'btn-warning' : 'btn-primary'}`} disabled={isSubmitting}>
                                        {isSubmitting && <span className="spinner-border spinner-border-sm me-2"></span>}
                                        {editId ? "LƯU THAY ĐỔI" : "TẠO MỚI"}
                                    </button>
                                    {editId && (
                                        <button type="button" className="btn btn-light btn-sm" onClick={resetForm}>
                                            Hủy bỏ
                                        </button>
                                    )}
                                </div>
                            </form>
                        </div>
                    </div>
                </div>

                {/* DANH SÁCH BẢNG */}
                <div className="col-md-8">
                    <div className="card shadow-sm border-0">
                        <div className="table-responsive">
                            <table className="table table-hover align-middle mb-0">
                                <thead className="table-light">
                                    <tr>
                                        <th className="ps-4">ID</th>
                                        <th>Tên danh mục</th>
                                        <th className="text-center">Hành động</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {categories.map(cat => (
                                        <tr key={cat.id} className={editId === cat.id ? "table-warning" : ""}>
                                            <td className="ps-4">#{cat.id}</td>
                                            <td>
                                                <span className="fw-bold">{cat.name}</span>
                                            </td>
                                            <td className="text-center">
                                                <div className="btn-group shadow-sm">
                                                    <button 
                                                        className="btn btn-white btn-sm border"
                                                        onClick={() => handleEdit(cat)}
                                                        title="Sửa"
                                                    >
                                                        <i className="bi bi-pencil-fill text-primary"></i>
                                                    </button>
                                                    <button 
                                                        className="btn btn-white btn-sm border"
                                                        onClick={() => handleDelete(cat.id)}
                                                        title="Xóa"
                                                    >
                                                        <i className="bi bi-trash3-fill text-danger"></i>
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                    {categories.length === 0 && (
                                        <tr>
                                            <td colSpan="3" className="text-center py-4 text-muted">
                                                Chưa có danh mục nào.
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default AdminCategories;