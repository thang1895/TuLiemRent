import React from 'react';
import { NavLink, Link } from 'react-router-dom';
import { LayoutDashboard, Home, Users, MessageSquare, Calendar, Settings, Bell, ExternalLink } from 'lucide-react';
import './AdminLayout.css';

const AdminLayout = ({ children }) => {
  return (
    <div className="admin-layout">
      {/* Sidebar */}
      <aside className="admin-sidebar">
        <div className="sidebar-brand">
          <Link to="/admin">
            <div className="brand-logo">
               <span style={{color: 'var(--primary-color)', fontWeight: 800, fontSize: '24px'}}>TuLiem</span>Rent
            </div>
          </Link>
        </div>
        
        <div className="sidebar-menu">
          <p className="menu-label">MENU</p>
          <nav>
            <NavLink to="/admin" end className={({ isActive }) => `menu-item ${isActive ? 'active' : ''}`}>
              <LayoutDashboard size={20} />
              <span>Dashboard</span>
            </NavLink>
            <NavLink to="/admin/houses" className={({ isActive }) => `menu-item ${isActive ? 'active' : ''}`}>
              <Home size={20} />
              <span>Phòng trọ</span>
            </NavLink>
            <NavLink to="/admin/users" className={({ isActive }) => `menu-item ${isActive ? 'active' : ''}`}>
              <Users size={20} />
              <span>Người Dùng</span>
            </NavLink>
            <NavLink to="/admin/reviews" className={({ isActive }) => `menu-item ${isActive ? 'active' : ''}`}>
              <MessageSquare size={20} />
              <span>Bình Luận</span>
            </NavLink>
            <NavLink to="/admin/bookings" className={({ isActive }) => `menu-item ${isActive ? 'active' : ''}`}>
              <Calendar size={20} />
              <span>Yêu cầu Thuê</span>
            </NavLink>
            <NavLink to="/admin/settings" className={({ isActive }) => `menu-item ${isActive ? 'active' : ''}`}>
              <Settings size={20} />
              <span>Cài Đặt</span>
            </NavLink>
          </nav>

          <p className="menu-label mt-8">QUICK LINKS</p>
          <nav>
            <Link to="/" className="menu-item view-web">
              <ExternalLink size={20} />
              <span>Xem Trang Web</span>
            </Link>
          </nav>
        </div>

        <div className="sidebar-footer">
          <div className="admin-avatar">A</div>
          <div className="admin-info">
            <span className="admin-name">Admin</span>
            <span className="admin-role">Quản trị viên</span>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="admin-main">
        <header className="admin-header">
          <div className="header-left">
            <div className="header-title">Dashboard</div>
          </div>
          <div className="header-right">
            <button className="header-icon-btn"><Bell size={20} /></button>
            <Link to="/" className="view-web-btn">Xem Trang Web <ExternalLink size={16}/></Link>
          </div>
        </header>
        
        <div className="admin-content-inner">
          {children}
        </div>
      </main>
    </div>
  );
};

export default AdminLayout;
