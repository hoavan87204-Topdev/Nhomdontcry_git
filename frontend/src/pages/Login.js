import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import AuthService from "../serviec/AuthService"; 
import 'bootstrap/dist/css/bootstrap.min.css';

const Login = () => {
    const [credentials, setCredentials] = useState({ email: "", password: "" });
    const navigate = useNavigate();

    const handleChange = (e) => {
        setCredentials({ ...credentials, [e.target.name]: e.target.value });
    };
    

    const handleLogin = async (e) => {
    e.preventDefault();
    try {
    const res = await AuthService.login(credentials.email, credentials.password);

if (res) {
    const { token, user } = res;

    localStorage.setItem("token", token);

    localStorage.setItem("user", JSON.stringify(user));

    window.dispatchEvent(new Event("userChange"));

    const userRole = user.role?.toUpperCase();

    if (userRole === "ADMIN") {
        navigate("/admin/AdminDashboard");
    } else if (userRole === "STAFF") {
        navigate("/admin/AdminDashboard"); 
    } else {
        navigate("/");
    }
}

} catch (error) {
    console.error("Login Error:", error);
    if (error.response) {
        const status = error.response.status;
        const serverMessage = error.response.data?.message;

        if (status === 403) {
            alert(serverMessage || "Tài khoản của bạn đã bị khóa. Vui lòng liên hệ Admin!");
        } else if (status === 401) {
            alert("Email hoặc mật khẩu không chính xác!");
        } else {
            alert("Đã có lỗi xảy ra từ phía máy chủ. Vui lòng thử lại sau!");
        }
    } else {
        alert("Không thể kết nối đến máy chủ. Vui lòng kiểm tra mạng!");
    }
}
};

    return (
        <div className="container-fluid vh-100 d-flex align-items-center justify-content-center bg-light">
            <div className="card shadow-lg border-0" style={{ maxWidth: "400px", width: "100%", borderRadius: "15px" }}>
                <div className="card-body p-5">
                    <h2 className="text-center mb-4 fw-bold text-success">Đăng Nhập</h2>
                    
                    <form onSubmit={handleLogin}>
                        {/* Email Input */}
                        <div className="mb-3">
                            <label className="form-label small fw-bold">Email</label>
                            <input
                                name="email"
                                type="email"
                                className="form-control form-control-lg"
                                placeholder="name@example.com"
                                onChange={handleChange}
                                required
                            />
                        </div>

                        {/* Password Input */}
                        <div className="mb-4">
                            <label className="form-label small fw-bold">Mật khẩu</label>
                            <input
                                name="password"
                                type="password"
                                className="form-control form-control-lg"
                                placeholder="••••••••"
                                onChange={handleChange}
                                required
                            />
                        </div>

                        {/* Login Button */}
                        <div className="d-grid shadow-sm">
                            <button type="submit" className="btn btn-success btn-lg fw-bold">
                                Đăng Nhập
                            </button>
                        </div>
                    </form>

                    <div className="text-center mt-4">
                        <p className="small text-muted">
                            Chưa có tài khoản? <a href="/register" className="text-decoration-none">Đăng ký ngay</a>
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Login;