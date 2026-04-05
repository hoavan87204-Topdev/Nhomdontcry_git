import React, { useEffect, useState, useCallback } from "react";
import { useLocation, useNavigate, Link } from "react-router-dom";

function Tours() {
  const [tours, setTours] = useState([]);
  const [categories, setCategories] = useState([]);
  const [user, setUser] = useState(null);
  const [sortOption, setSortOption] = useState(""); // Trạng thái sắp xếp

  const [filter, setFilter] = useState({
    keyword: "",
    categoryId: "",
    maxPrice: "",
    startDate: ""
  });

  const location = useLocation();
  const navigate = useNavigate();

  // 1. Fetch dữ liệu có hỗ trợ sắp xếp client-side sau khi nhận data
  const fetchTours = useCallback(async () => {
    try {
      const res = await fetch(`http://localhost:8080/api/user/tours/filterfindtour${location.search}`);
      let data = await res.json();
      
      // Xử lý sắp xếp ngay tại Frontend
      if (sortOption === "priceAsc") data.sort((a, b) => a.price - b.price);
      else if (sortOption === "priceDesc") data.sort((a, b) => b.price - a.price);
      
      setTours(data);
    } catch (err) {
      console.error("Lỗi tải tour:", err);
    }
  }, [location.search, sortOption]);

  const fetchCategories = async () => {
    try {
      const res = await fetch("http://localhost:8080/api/admin/categories");
      const data = await res.json();
      setCategories(data);
    } catch (err) { console.error(err); }
  };

  useEffect(() => {
    const userData = localStorage.getItem("user");
    if (userData) setUser(JSON.parse(userData));
    fetchTours();
    fetchCategories();
  }, [fetchTours]);

  const handleApplyFilter = (e) => {
    if (e) e.preventDefault();
    const params = new URLSearchParams();
    if (filter.keyword) params.append("keyword", filter.keyword);
    if (filter.categoryId) params.append("categoryId", filter.categoryId);
    if (filter.maxPrice) params.append("maxPrice", filter.maxPrice);
    if (filter.startDate) params.append("startDate", filter.startDate);
    navigate(`/tours?${params.toString()}`);
  };

  return (
    <div className="container-fluid py-4 px-lg-5 bg-light min-vh-100">
      <style>{`
        .filter-card { border: none; border-radius: 15px; }
        .price-tag:hover { background-color: #198754 !important; color: white !important; cursor: pointer; }
        .active-price { background-color: #198754 !important; color: white !important; }
      `}</style>

      {/* --- NAVBAR --- */}
      <nav className="navbar navbar-expand-lg navbar-light bg-white shadow-sm mb-5 rounded-4 px-4 py-3">
        <Link className="navbar-brand fw-bold text-success fs-3" to="/">Travel<span className="text-dark">Booking</span></Link>
        <div className="ms-auto">
          {user ? (
            <span className="fw-bold text-success">Chào, {user.username}</span>
          ) : (
            <Link to="/login" className="btn btn-success rounded-pill px-4">Sign In</Link>
          )}
        </div>
      </nav>

      <div className="row g-4">
        {/* --- CỘT TRÁI: BỘ LỌC TỔNG HỢP --- */}
        <div className="col-lg-3">
          <div className="card filter-card shadow-sm sticky-top" style={{ top: "20px" }}>
            <div className="card-body p-4">
              <h5 className="fw-bold mb-4 text-dark border-bottom pb-2">🔍 Bộ lọc nâng cao</h5>
              
              <form onSubmit={handleApplyFilter}>
                {/* 1. Tìm theo tên */}
                <div className="mb-3">
                  <label className="form-label small fw-bold">Tìm kiếm tour</label>
                  <div className="input-group input-group-sm">
                    <input 
                      type="text" className="form-control border-0 bg-light" 
                      placeholder="Nhập tên tour..."
                      value={filter.keyword}
                      onChange={(e) => setFilter({...filter, keyword: e.target.value})}
                    />
                  </div>
                </div>

                {/* 2. Lọc theo giá nhanh (Quick Price Filter) */}
                <div className="mb-3">
                  <label className="form-label small fw-bold">Mức ngân sách</label>
                  <div className="d-flex flex-wrap gap-2">
                    {[1000000, 5000000, 10000000].map(price => (
                      <span 
                        key={price}
                        className={`badge border text-dark p-2 price-tag ${filter.maxPrice == price ? 'active-price' : 'bg-white'}`}
                        onClick={() => setFilter({...filter, maxPrice: price})}
                      >
                        Dưới {price/1000000}tr
                      </span>
                    ))}
                  </div>
                  <input 
                    type="number" className="form-control form-control-sm mt-2 border-0 bg-light" 
                    placeholder="Hoặc nhập giá tối đa..."
                    value={filter.maxPrice}
                    onChange={(e) => setFilter({...filter, maxPrice: e.target.value})}
                  />
                </div>

                {/* 3. Lọc theo danh mục */}
                <div className="mb-3">
                  <label className="form-label small fw-bold">Loại hình du lịch</label>
                  <select 
                    className="form-select form-select-sm border-0 bg-light"
                    value={filter.categoryId}
                    onChange={(e) => setFilter({...filter, categoryId: e.target.value})}
                  >
                    <option value="">Tất cả loại hình</option>
                    {categories.map(cat => <option key={cat.id} value={cat.id}>{cat.name}</option>)}
                  </select>
                </div>

                {/* 4. Lọc theo ngày */}
                <div className="mb-4">
                  <label className="form-label small fw-bold">Ngày mở đăng ký</label>
                  <input 
                    type="date" className="form-control form-control-sm border-0 bg-light" 
                    value={filter.startDate}
                    onChange={(e) => setFilter({...filter, startDate: e.target.value})}
                  />
                </div>

                <button type="submit" className="btn btn-success w-100 rounded-pill fw-bold py-2 mb-2">Lọc ngay</button>
                <button 
                  type="button" className="btn btn-outline-secondary btn-sm w-100 rounded-pill"
                  onClick={() => { setFilter({keyword:"", categoryId:"", maxPrice:"", startDate:""}); navigate("/tours"); }}
                >Đặt lại</button>
              </form>
            </div>
          </div>
        </div>

        {/* --- CỘT PHẢI: KẾT QUẢ + SẮP XẾP --- */}
        <div className="col-lg-9">
          {/* Thanh Sắp xếp (Sort Bar) */}
          <div className="bg-white p-3 rounded-4 shadow-sm mb-4 d-flex justify-content-between align-items-center">
            <span className="fw-bold">Hiển thị {tours.length} tour</span>
            <div className="d-flex align-items-center gap-2">
              <span className="small text-muted">Sắp xếp:</span>
              <select 
                className="form-select form-select-sm border-0 bg-light w-auto fw-bold"
                value={sortOption}
                onChange={(e) => setSortOption(e.target.value)}
              >
                <option value="">Mặc định</option>
                <option value="priceAsc">Giá: Thấp đến Cao</option>
                <option value="priceDesc">Giá: Cao đến Thấp</option>
              </select>
            </div>
          </div>

          <div className="row g-4 px-2">
            {tours.map((t) => (
              <div key={t.id} className="col-12 col-md-6 col-xl-4 d-flex">
                <div className="card tour-card w-100 shadow-sm overflow-hidden d-flex flex-column bg-white">
                   {/* Giữ nguyên phần render card của Hoàng đã fix ở trên */}
                   <div className="position-relative overflow-hidden" style={{ height: "200px" }}>
                      <span className="badge bg-success position-absolute top-0 end-0 m-3 rounded-pill z-3 shadow-sm px-3 py-2">
                        {t.category?.name || "Tour"}
                      </span>
                      <img
                        src={t.image?.length > 0 ? `http://localhost:8080/${t.image[0].replace(/^\//, "")}` : "https://via.placeholder.com/400x250"}
                        className="w-100 h-100 object-fit-cover"
                        alt={t.title}
                      />
                    </div>
                    <div className="card-body p-4 d-flex flex-column flex-grow-1">
                      <h6 className="fw-bold text-dark text-truncate-2">{t.title}</h6>
                      <div className="mt-auto pt-3 border-top d-flex justify-content-between align-items-center">
                        <span className="text-danger fw-bold">{new Intl.NumberFormat("vi-VN").format(t.price)} đ</span>
                        <button onClick={() => navigate(`/tour/${t.id}`)} className="btn btn-dark btn-sm rounded-pill px-3">Chi tiết</button>
                      </div>
                    </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export default Tours;