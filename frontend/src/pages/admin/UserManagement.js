import React, { useEffect, useState } from "react";
import axios from "axios";

const UserManagement = () => {
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchUsers();
    }, []);

    // 1. Hàm lấy danh sách User - Thêm chống Cache
    const fetchUsers = async () => {
        try {
            const token = JSON.parse(localStorage.getItem("user"))?.accessToken;
            const res = await axios.get(`http://localhost:8080/api/admin/stats/users?t=${Date.now()}`, {
                headers: { Authorization: `Bearer ${localStorage.getItem("token")}` }
            });
            
            console.log("Dữ liệu thực tế từ API:", res.data);
            setUsers(res.data);
        } catch (error) {
            console.error("Lỗi lấy danh sách user:", error);
        } finally {
            setLoading(false);
        }
    };

    // 2. Hàm Khóa/Mở khóa tài khoản
    const toggleStatus = async (id, currentStatus) => {
        // Kiểm tra trạng thái hiện tại (chấp nhận cả 1/0 hoặc true/false)
        const isCurrentlyActive = Number(currentStatus) === 1;
        const action = isCurrentlyActive ? "KHÓA" : "MỞ KHÓA";  
        
        if (window.confirm(`Bạn có chắc chắn muốn ${action} tài khoản này?`)) {
            try {
                const token = JSON.parse(localStorage.getItem("user"))?.accessToken;
                
                await axios.patch(
                    `http://localhost:8080/api/admin/stats/users/${id}/toggle-status`, 
                    {}, 
                    { headers: { Authorization: `Bearer ${localStorage.getItem("token")}` } }
                );

                // QUAN TRỌNG: Gọi lại fetchUsers để đồng bộ dữ liệu chuẩn từ Database sau khi Update
                await fetchUsers();
                
                alert(`${action} thành công!`);
            } catch (error) {
                console.error("Lỗi cập nhật:", error);
                alert("Không thể cập nhật trạng thái! Vui lòng kiểm tra quyền Admin.");
            }
        }
    };

    if (loading) return (
        <div className="d-flex justify-content-center align-items-center" style={{height: "200px"}}>
            <div className="spinner-border text-primary" role="status"></div>
        </div>
    );

    return (
        <div className="container mt-4">
            <div className="card shadow border-0">
                <div className="card-header bg-white py-3 d-flex justify-content-between align-items-center">
                    <h4 className="mb-0 fw-bold text-primary">
                        <i className="bi bi-people-fill me-2"></i>Quản lý tài khoản
                    </h4>
                    <span className="badge bg-secondary">{users.length} thành viên</span>
                </div>
                <div className="card-body">
                    <div className="table-responsive">
                        <table className="table table-hover align-middle">
                            <thead className="table-light">
                                <tr>
                                    <th>Tên đăng nhập</th>
                                    <th>Email</th>
                                    <th>Vai trò</th>
                                    <th className="text-center">Trạng thái</th>
                                    <th className="text-center">Thao tác</th>
                                </tr>
                            </thead>
                            <tbody>
                                {users.map((u) => {
                        const isActive = Number(u.enabled) === 1;

                        return (
                            <tr key={u.id} style={{ opacity: isActive ? 1 : 0.6 }}>
                                <td>
                                    <div className="d-flex align-items-center">
                                        <div className="avatar-sm me-2 bg-light rounded-circle d-flex justify-content-center align-items-center" style={{width: "32px", height: "32px"}}>
                                            <i className="bi bi-person text-secondary"></i>
                                        </div>
                                        <strong>{u.username}</strong>
                                    </div>
                                </td>

                                <td>{u.email}</td>

                                <td>
                                    <span className={`badge ${
                                        u.role === 'ROLE_ADMIN' ? 'bg-danger' :
                                        u.role === 'ROLE_STAFF' ? 'bg-warning text-dark' :
                                        'bg-info text-dark'
                                    }`}>
                                        {u.role}
                                    </span>
                                </td>

                                <td className="text-center">
                                    {isActive ? (
                                        <span className="badge rounded-pill bg-success-subtle text-success border border-success">
                                            <i className="bi bi-check-circle-fill me-1"></i>Hoạt động
                                        </span>
                                    ) : (
                                        <span className="badge rounded-pill bg-danger-subtle text-danger border border-danger">
                                            <i className="bi bi-slash-circle-fill me-1"></i>Đã khóa
                                        </span>
                                    )}
                                </td>

                                <td className="text-center">
                                    <button 
                                        className={`btn btn-sm ${isActive ? 'btn-outline-danger' : 'btn-outline-success'} shadow-sm`}
                                        onClick={() => toggleStatus(u.id, u.enabled)}
                                        disabled={u.role === 'ROLE_ADMIN' || u.role === 'ADMIN'} 
                                    >
                                        {isActive ? (
                                            <><i className="bi bi-lock-fill me-1"></i>Khóa</>
                                        ) : (
                                            <><i className="bi bi-unlock-fill me-1"></i>Mở khóa</>
                                        )}
                                    </button>
                                </td>
                            </tr>
                        );
                    })}
                                
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default UserManagement;