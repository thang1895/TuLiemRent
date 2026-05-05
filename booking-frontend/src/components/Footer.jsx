import React from 'react';
import { Heart } from 'lucide-react';
import './Footer.css';

const Footer = () => {
  return (
    <footer className="footer">
      <div className="container footer-container">
        <div className="footer-content">
          <div className="footer-brand">
            <span className="logo-text">WanderStay</span>
            <p className="footer-desc">Nền tảng đặt phòng nghỉ dưỡng cao cấp hàng đầu dành cho trải nghiệm du lịch tuyệt vời nhất.</p>
          </div>
          
          <div className="footer-links-group">
            <h4>Khám phá</h4>
            <ul>
              <li><a href="#">Nhà nổi bật</a></li>
              <li><a href="#">Ưu đãi đặc biệt</a></li>
              <li><a href="#">Trải nghiệm</a></li>
            </ul>
          </div>
          
          <div className="footer-links-group">
            <h4>Hỗ trợ</h4>
            <ul>
              <li><a href="#">Trung tâm trợ giúp</a></li>
              <li><a href="#">Chính sách hủy</a></li>
              <li><a href="#">Liên hệ</a></li>
            </ul>
          </div>
        </div>
        
        <div className="footer-bottom">
          <p>&copy; {new Date().getFullYear()} WanderStay. Coded with <Heart size={14} color="var(--danger-color)" fill="var(--danger-color)" className="heart-icon"/> for Booking App.</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
