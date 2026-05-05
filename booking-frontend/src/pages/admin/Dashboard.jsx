import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';
import { FileText, Eye, MessageSquare, Users as UsersIcon, PlusCircle, Edit3, Trash2, TrendingUp, Settings } from 'lucide-react';
import './Dashboard.css';

const Dashboard = () => {
  const [stats, setStats] = useState({
    houses: 0,
    users: 0,
    reviews: 0
  });
  const [recentHouses, setRecentHouses] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        // Tải danh sách nhà
        const housesRes = await axios.get('/api/houses');
        
        // Lấy dữ liệu users và reviews
        const [usersRes, reviewsRes] = await Promise.all([
          axios.get('/api/users').catch(() => ({ data: [] })),
          axios.get('/api/reviews').catch(() => ({ data: [] }))
        ]);
        
        setStats({
          houses: housesRes.data.length,
          users: usersRes.data.length,
          reviews: reviewsRes.data.length
        });
        
        // Lấy 5 bài mới nhất
        setRecentHouses(housesRes.data.slice(-5).reverse());
      } catch (err) {
        console.error("Lỗi tải data Admin Dashboard:", err);
      } finally {
        setLoading(false);
      }
    };
    
    fetchDashboardData();
  }, []);

  return (
    <div className="admin-dashboard animate-fade-in">
      {/* Welcome Banner */}
      <div className="welcome-banner">
        <div className="banner-content">
          <h1>Chào mừng trở lại bảng điều khiển. Đây là tổng quan hoạt động hôm nay.</h1>
          <div className="banner-actions">
            <Link to="/admin/houses/new" className="btn-banner-primary" style={{display:'inline-flex', alignItems:'center', gap:'8px', textDecoration:'none'}}><PlusCircle size={18} /> Thêm Phòng Mới</Link>
            <a href="/" target="_blank" rel="noreferrer" className="btn-banner-secondary" style={{display:'inline-flex', alignItems:'center', gap:'8px', textDecoration:'none'}}><Eye size={18} /> Xem Trang Chủ</a>
          </div>
        </div>
      </div>

      {/* Stat Cards */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon" style={{color: '#2b6cb0', backgroundColor: '#ebf4ff'}}><FileText size={24} /></div>
          <div className="stat-info">
            <h3 className="stat-value">{stats.houses}</h3>
            <p className="stat-label">Tổng số phòng</p>
          </div>
          <div className="stat-badge total-badge">Tổng số</div>
        </div>
        
        <div className="stat-card">
          <div className="stat-icon" style={{color: '#dd6b20', backgroundColor: '#feebc8'}}><Eye size={24} /></div>
          <div className="stat-info">
            <h3 className="stat-value">124</h3>
            <p className="stat-label">Lượt xem trang</p>
          </div>
          <div className="stat-badge trend-up">+12%</div>
        </div>

        <div className="stat-card">
          <div className="stat-icon" style={{color: '#d69e2e', backgroundColor: '#fefcbf'}}><MessageSquare size={24} /></div>
          <div className="stat-info">
            <h3 className="stat-value">{stats.reviews}</h3>
            <p className="stat-label">Bình luận chờ duyệt</p>
          </div>
          <div className="stat-badge clear-badge">All clear</div>
        </div>

        <div className="stat-card">
          <div className="stat-icon" style={{color: '#805ad5', backgroundColor: '#faf5ff'}}><UsersIcon size={24} /></div>
          <div className="stat-info">
            <h3 className="stat-value">{stats.users}</h3>
            <p className="stat-label">Người dùng</p>
          </div>
          <div className="stat-badge new-badge">Mới</div>
        </div>
      </div>

      {/* Main Content Grid */}
      <div className="dashboard-content-grid">
        {/* Recent Houses Table */}
        <div className="recent-houses-section card-box">
          <div className="section-header">
            <h2>Phòng trọ gần đây</h2>
            <a href="/admin/houses" className="view-all-link">Xem Tất Cả</a>
          </div>
          
          <div className="table-responsive">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>PHÒNG TRỌ / NHÀ</th>
                  <th>TRẠNG THÁI</th>
                  <th>GIÁ THUÊ</th>
                  <th>THAO TÁC</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr><td colSpan="4" className="text-center">Đang tải dữ liệu...</td></tr>
                ) : recentHouses.length > 0 ? (
                  recentHouses.map(house => (
                    <tr key={house.id}>
                      <td className="td-house-info">
                        <img 
                            src={house.images && house.images.length > 0 ? house.images[0].url : 'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=100&q=80'} 
                            alt={house.title} 
                            className="house-sm-img" 
                        />
                        <div className="house-text">
                          <p className="house-title">{house.title}</p>
                          <p className="house-address">{house.address || 'Bắc Từ Liêm'}</p>
                        </div>
                      </td>
                      <td>
                        <span className="status-badge published">Đang trống</span>
                      </td>
                      <td>
                        <span className="price-text">
                            {new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(house.price_per_night || house.price || 1500000)}
                        </span>
                      </td>
                      <td>
                        <Link to={`/admin/houses/edit/${house.id}`} className="action-btn edit-btn" style={{display:'inline-block'}}>
                          <Edit3 size={16} />
                        </Link>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr><td colSpan="4" className="text-center">Chưa có dữ liệu nhà trọ</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Quick Actions Side */}
        <div className="dashboard-sidebar-section">
          {/* Quick Actions */}
          <div className="quick-actions card-box mb-6">
            <div className="section-header">
              <h2>Thao tác Nhanh</h2>
            </div>
            <div className="actions-grid">
              <Link to="/admin/houses/new" className="action-box add-btn" style={{textDecoration:'none', color:'inherit'}}>
                <PlusCircle size={24} />
                <span>Thêm Phòng</span>
              </Link>
              <button className="action-box hot-btn">
                <TrendingUp size={24} />
                <span>Nổi Bật</span>
              </button>
              <Link to="/admin/reviews" className="action-box review-btn" style={{textDecoration:'none', color:'inherit'}}>
                <MessageSquare size={24} />
                <span>Duyệt BL</span>
              </Link>
              <button className="action-box setting-btn">
                <Settings size={24} />
                <span>Cài Đặt</span>
              </button>
            </div>
          </div>
          
          {/* Top Districts - Simulated */}
          <div className="top-districts card-box">
            <div className="section-header">
              <h2>Khu vực được quan tâm</h2>
            </div>
            <div className="district-list">
              <div className="district-item">
                <div className="d-name">Phường Minh Khai</div>
                <div className="d-bar-bg"><div className="d-bar-fill" style={{width: '90%'}}></div></div>
                <div className="d-count">28</div>
              </div>
              <div className="district-item">
                <div className="d-name">Phường Cổ Nhuế 1</div>
                <div className="d-bar-bg"><div className="d-bar-fill" style={{width: '75%'}}></div></div>
                <div className="d-count">24</div>
              </div>
              <div className="district-item">
                <div className="d-name">Phường Xuân Đỉnh</div>
                <div className="d-bar-bg"><div className="d-bar-fill" style={{width: '60%'}}></div></div>
                <div className="d-count">20</div>
              </div>
              <div className="district-item">
                <div className="d-name">Phường Phú Diễn</div>
                <div className="d-bar-bg"><div className="d-bar-fill" style={{width: '50%'}}></div></div>
                <div className="d-count">15</div>
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
};

export default Dashboard;
