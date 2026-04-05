import React, { useEffect, useState, useCallback } from "react";
import { useLocation, useNavigate, Link } from "react-router-dom";

const Home = () => {
  const [sidebarTours, setSidebarTours] = useState([]);
  const [tours, setTours] = useState([]);
  const [categories, setCategories] = useState([]);
  const [user, setUser] = useState(null);
  const [sortOption, setSortOption] = useState("");
  const [filter, setFilter] = useState({
    keyword: "",
    categoryId: "",
    maxPrice: "",
    startDate: ""
  });

  const location = useLocation();
  const navigate = useNavigate();

  // --- API Fetching ---
  const fetchTours = useCallback(async () => {
    try {
      // Khi ở trang Home, chúng ta vẫn fetch theo query nhưng sẽ slice để hiển thị ít hơn
      const res = await fetch(`http://localhost:8080/api/user/tours/filterfindtour${location.search}`);
      let data = await res.json();
      
      if (sortOption === "priceAsc") data.sort((a, b) => a.price - b.price);
      else if (sortOption === "priceDesc") data.sort((a, b) => b.price - a.price);

      // CHỈNH SỬA TẠI ĐÂY: Trang Home chỉ hiện 6 tour mới nhất/phù hợp nhất
      // Điều này giúp trang chủ load nhanh và kích thích người dùng bấm "Xem tất cả"
      setTours(data.slice(0, 6)); 
    } catch (err) {
      console.error("Lỗi tải tour:", err);
    }
  }, [location.search, sortOption]);

  const fetchCategories = async () => {
    try {
      const res = await fetch("http://localhost:8080/api/admin/categories");
      const data = await res.json();
      setCategories(data);
    } catch (err) {
      console.error("Lỗi tải categories:", err);
    }
  };

  const fetchSidebarTours = async () => {
    try {
      const res = await fetch("http://localhost:8080/api/admin/tours");
      const data = await res.json();
      setSidebarTours(data.slice(0, 4)); 
    } catch (err) {
      console.error("Lỗi lấy sidebar tours:", err);
    }
  };

  const handleUserChange = () => {
    const userData = localStorage.getItem("user");
    if (userData && userData !== "undefined") {
      try { setUser(JSON.parse(userData)); } catch (e) { setUser(null); }
    } else { setUser(null); }
  };

  useEffect(() => {
    handleUserChange();
    fetchTours();
    fetchCategories();
    fetchSidebarTours();
    window.addEventListener("userChange", handleUserChange);
    return () => window.removeEventListener("userChange", handleUserChange);
  }, [fetchTours]);

  const handleApplyFilter = (e) => {
    if (e) e.preventDefault();
    const params = new URLSearchParams();
    if (filter.keyword) params.append("keyword", filter.keyword);
    if (filter.categoryId) params.append("categoryId", filter.categoryId);
    // Khi tìm kiếm, ta chuyển hẳn sang trang danh sách tour tổng để xem đầy đủ kết quả
    navigate(`/tours?${params.toString()}`); 
  };

  const handleLogout = () => {
    localStorage.removeItem("user");
    setUser(null);
    window.dispatchEvent(new Event("userChange"));
    navigate("/");
  };

  return (
    <div className="bg-light min-vh-100">
      {/* --- PHẦN 1: NAVBAR --- */}
      <nav className="navbar navbar-expand-lg navbar-dark bg-success shadow-sm sticky-top">
        <div className="container">
          <Link className="navbar-brand fw-bold fs-3" to="/">✈️ TravelBooking</Link>
          <div className="collapse navbar-collapse" id="navbarNav">
            <ul className="navbar-nav ms-auto align-items-center">
              {user ? (
                <>
                  <li className="nav-item me-3 text-white">Chào, <strong>{user.username}</strong></li>
                  <li className="nav-item"><Link to="/my-bookings" className="btn btn-light btn-sm rounded-pill me-2">Lịch sử</Link></li>
                  <li className="nav-item"><button onClick={handleLogout} className="btn btn-outline-light btn-sm rounded-pill">Đăng xuất</button></li>
                </>
              ) : (
                <>
                  <li className="nav-item"><Link to="/login" className="nav-link text-white">Đăng nhập</Link></li>
                  <li className="nav-item"><Link to="/register" className="btn btn-warning btn-sm rounded-pill px-3 ms-2 text-dark fw-bold">Đăng ký</Link></li>
                </>
              )}
            </ul>
          </div>
        </div>
      </nav>

      {/* --- PHẦN 2: HERO SEARCH --- */}
      <div className="bg-success text-white py-5 shadow-inner" style={{ backgroundImage: 'linear-gradient(rgba(0,0,0,0.4), rgba(0,0,0,0.4)), url("https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1200&q=80")', backgroundSize: 'cover', backgroundPosition: 'center' }}>
        <div className="container text-center py-5">
          <h1 className="fw-bold display-4 mb-3">Khám phá hành trình mới</h1>
          <div className="card p-3 shadow-lg mx-auto border-0 mt-4" style={{ maxWidth: "850px", background: "rgba(255,255,255,0.9)" }}>
            <form className="row g-2" onSubmit={handleApplyFilter}>
              <div className="col-md-5">
                <input type="text" className="form-control border-0 bg-light" placeholder="Nhập tên tour..." 
                  value={filter.keyword} onChange={e => setFilter({...filter, keyword: e.target.value})}/>
              </div>
              <div className="col-md-4">
                <select className="form-select border-0 bg-light" value={filter.categoryId} onChange={e => setFilter({...filter, categoryId: e.target.value})}>
                  <option value="">Tất cả loại hình</option>
                  {categories.map(cat => <option key={cat.id} value={cat.id}>{cat.name}</option>)}
                </select>
              </div>
              <div className="col-md-3">
                <button type="submit" className="btn btn-warning w-100 fw-bold shadow-sm">TÌM TOUR</button>
              </div>
            </form>
          </div>
        </div>
      </div>

      {/* --- PHẦN 3: NỘI DUNG CHÍNH --- */}
      <div className="container py-5">
        <div className="row g-4">
          <div className="col-lg-8">
            <div className="d-flex justify-content-between align-items-center mb-4 border-bottom pb-2">
              <h4 className="fw-bold m-0 text-dark">✨ Tour Mới Nhất</h4>
              {/* Nút xem nhanh */}
              <Link to="/tours" className="text-success fw-bold text-decoration-none small">Xem tất cả →</Link>
            </div>

            <div className="row g-4">
              {tours.map(tour => (
                <div key={tour.id} className="col-md-6">
                  <div className="card h-100 border-0 shadow-sm hover-up overflow-hidden rounded-3">
                    <img src={tour.image?.[0] ? `http://localhost:8080/${tour.image[0].replace(/^\//, "")}` : "https://via.placeholder.com/400x250"} 
                        className="card-img-top" style={{height: "200px", objectFit: "cover"}} alt={tour.title} />
                    <div className="card-body">
                      <h6 className="fw-bold text-dark text-truncate">{tour.title}</h6>
                      <div className="d-flex justify-content-between align-items-center mt-3">
                        <span className="text-danger fw-bold">{new Intl.NumberFormat("vi-VN").format(tour.price)} đ</span>
                        <Link to={`/tour/${tour.id}`} className="btn btn-outline-success btn-sm rounded-pill px-3">Chi tiết</Link>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* --- NÚT XEM TẤT CẢ CHÍNH --- */}
            <div className="text-center mt-5">
              <button 
                onClick={() => navigate("/tours")} 
                className="btn btn-success btn-lg rounded-pill px-5 py-3 shadow fw-bold border-4 border-white"
                style={{ transition: '0.3s' }}
              >
                KHÁM PHÁ TOÀN BỘ TOUR DU LỊCH <i className="bi bi-arrow-right-circle ms-2"></i>
              </button>
              <p className="text-muted mt-3 small">Hàng trăm điểm đến hấp dẫn đang chờ bạn khám phá</p>
            </div>
          </div>

          {/* Sidebar */}
          <div className="col-lg-4">
            <div className="card border-0 shadow-sm p-4 mb-4 rounded-4 bg-white">
              <h5 className="fw-bold mb-4 border-bottom pb-2">🔥 Xu hướng</h5>
              {sidebarTours.map(tour => (
                <div key={tour.id} className="d-flex gap-3 mb-3 pb-2 border-bottom border-light align-items-center shadow-hover p-2 rounded" 
                     style={{cursor:"pointer"}} onClick={() => navigate(`/tour/${tour.id}`)}>
                  <img src={tour.image?.[0] ? `http://localhost:8080/${tour.image[0].replace(/^\//, "")}` : "https://via.placeholder.com/60"} 
                       className="rounded" style={{width:"70px", height:"60px", objectFit:"cover"}} alt="" />
                  <div className="overflow-hidden">
                    <p className="fw-bold small mb-0 text-truncate">{tour.title}</p>
                    <span className="text-danger small">{new Intl.NumberFormat("vi-VN").format(tour.price)} đ</span>
                  </div>
                </div>
              ))}
              <Link to="/tours" className="btn btn-light btn-sm w-100 mt-2 rounded-pill fw-bold text-muted">Xem tất cả gợi ý</Link>
            </div>
          </div>
        </div>
      </div>

      {/* --- PHẦN 4: FOOTER --- */}
      <footer className="bg-dark text-light py-5">
        <div className="container text-center">
          <h4 className="fw-bold text-success mb-4">✈️ TravelBooking</h4>
          <div className="row justify-content-center mb-4">
            <div className="col-md-6 text-secondary small">
              © 2024 TravelBooking. Mọi tour mới nhất đều được cập nhật mỗi ngày. 
              Hãy đăng ký để nhận thông báo sớm nhất.
            </div>
          </div>
          <div className="d-flex justify-content-center gap-3">
             <i className="bi bi-facebook fs-4"></i>
             <i className="bi bi-instagram fs-4"></i>
             <i className="bi bi-send fs-4"></i>
          </div>
        </div>
      </footer>

      <style>{`
        .hover-up:hover { transform: translateY(-10px); transition: 0.3s; box-shadow: 0 1rem 3rem rgba(0,0,0,.175)!important; }
        .shadow-hover:hover { background-color: #f8f9fa; transition: 0.2s; }
      `}</style>
    </div>
  );
};

export default Home;