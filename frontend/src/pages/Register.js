import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import AuthService from "../serviec/AuthService"; // Sửa chính tả thành AuthService nếu cần

const Register = () => {
    const [user, setUser] = useState({
        username: "",
        email: "",
        password: "",
        role: "USER"
    });

    const navigate = useNavigate();

    // Cập nhật input
    const handleChange = (e) => {
        setUser({ ...user, [e.target.name]: e.target.value });
    };

    // Xử lý đăng ký
    const handleRegister = async (e) => {
        e.preventDefault();
        try {
            await AuthService.register(user);
            alert("Đăng ký thành công! Đang chuyển sang trang đăng nhập.");
            navigate("/login");
        } catch (error) {
            console.error("Lỗi đăng ký", error);
            alert("Đăng ký thất bại. Email hoặc Username có thể đã tồn tại.");
        }
    };

    return (
        <div className="container-fluid vh-100 d-flex align-items-center justify-content-center bg-light">
            <div className="card shadow-lg border-0" style={{ maxWidth: "450px", width: "100%", borderRadius: "15px" }}>
                <div className="card-body p-5">
                    <h2 className="text-center mb-4 fw-bold text-success">Tạo Tài Khoản</h2>

                    <form onSubmit={handleRegister}>
                        {/* Username */}
                        <div className="mb-3">
                            <label className="form-label small fw-bold">Họ và tên Thông tin khách hàng</label>
                            <input
                                name="username"
                                type="text"
                                className="form-control"
                                placeholder="Ví dụ: hoang123"
                                onChange={handleChange}
                                required
                            />
                        </div>

                        {/* Email */}
                        <div className="mb-3">
                            <label className="form-label small fw-bold">Email</label>
                            <input
                                name="email"
                                type="email"
                                className="form-control"
                                placeholder="name@example.com"
                                onChange={handleChange}
                                required
                            />
                        </div>

                        {/* Password */}
                        <div className="mb-4">
                            <label className="form-label small fw-bold">Mật khẩu</label>
                            <input
                                name="password"
                                type="password"
                                className="form-control"
                                placeholder="Ít nhất 6 ký tự"
                                onChange={handleChange}
                                required
                            />
                        </div>

                        {/* Register Button */}
                        <div className="d-grid shadow-sm">
                            <button type="submit" className="btn btn-success btn-lg fw-bold">
                                Đăng Ký Ngay
                            </button>
                        </div>
                    </form>

                    <div className="text-center mt-4">
                        <p className="small text-muted">
                            Đã có tài khoản? <a href="/login" className="text-decoration-none text-success fw-bold">Đăng nhập</a>
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Register;