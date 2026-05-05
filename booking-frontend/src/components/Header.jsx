import React, { useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Home, Compass, User, LogOut } from 'lucide-react';
import { AuthContext } from '../context/AuthContext';
import './Header.css';

const Header = () => {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <header className="header glass">
      <div className="container header-container">
        <Link to="/" className="logo">
          <Home className="logo-icon" size={28} />
          <span className="logo-text">TuLiemRent</span>
        </Link>
        
        <nav className="nav-menu">
          <Link to="/" className="nav-link">Trang chủ</Link>
          <Link to="/houses" className="nav-link">
            <Compass size={18} /> Khám phá
          </Link>
        </nav>
        
        <div className="user-actions">
          {user ? (
            <div className="user-profile">
              <span className="welcome-text">Chào, {user.username || user.full_name || 'Khách'}</span>
              
              <Link to="/my-bookings" className="btn-secondary" style={{padding: '8px 16px', fontSize: '0.9rem', marginRight: '8px'}}>
                Đơn của tôi
              </Link>

              {user.role === 'admin' && (
                <Link to="/admin" className="btn-secondary admin-btn" style={{padding: '8px 16px', fontSize: '0.9rem', marginRight: '8px', backgroundColor: '#f1f5f9', color: '#0f172a', border: '1px solid #e2e8f0'}}>
                  Quản trị viên
                </Link>
              )}
              
              <button className="btn-icon header-avatar">
                <User size={20} />
              </button>
              <button 
                onClick={handleLogout}
                className="btn-secondary logout-btn"
                title="Đăng xuất"
              >
                <LogOut size={18} /> Đăng xuất
              </button>
            </div>
          ) : (
            <>
              <Link to="/register" className="btn-secondary">
                Đăng ký
              </Link>
              <Link to="/login" className="btn-primary login-btn">
                Đăng nhập
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
};

export default Header;
