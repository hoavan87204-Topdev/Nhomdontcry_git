import React from 'react';
import { Navigate } from 'react-router-dom';

const ProtectedAdminRoute = ({ children }) => {
    // Lấy thông tin user đã lưu trong localStorage
    const user = JSON.parse(localStorage.getItem("user"));

    // Kiểm tra: Nếu chưa đăng nhập HOẶC không phải là ADMIN
    if (!user || user.role !== "ADMIN") {
        // Đẩy về trang Login nếu chưa xác thực
        return <Navigate to="/login" />;
    }

    // Nếu là Admin, cho phép truy cập trang con (children)
    return children;
};

export default ProtectedAdminRoute;