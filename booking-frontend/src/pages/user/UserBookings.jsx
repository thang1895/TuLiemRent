import React, { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { AuthContext } from '../../context/AuthContext';
import { Calendar, MapPin, Clock, Info, Check } from 'lucide-react';
import './UserBookings.css';

const UserBookings = () => {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const { user } = useContext(AuthContext);

  useEffect(() => {
    const fetchMyBookings = async () => {
      try {
        setLoading(true);
        const res = await axios.get('/api/bookings/my-bookings');
        setBookings(res.data);
      } catch (err) {
        console.error('Error fetching my bookings:', err);
      } finally {
        setLoading(false);
      }
    };

    if (user) {
      fetchMyBookings();
    }
  }, [user]);

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('vi-VN');
  };

  const getStatusBadge = (status) => {
    switch(status) {
      case 'approved':
        return <span className="status-badge approved">Đã duyệt</span>;
      case 'rejected':
        return <span className="status-badge rejected">Từ chối</span>;
      default:
        return <span className="status-badge pending">Chờ duyệt</span>;
    }
  };

  if (loading) {
    return (
      <div className="container" style={{padding: '100px 0', textAlign: 'center'}}>
        <div className="spinner"></div>
        <p>Đang tải đơn đặt phòng của bạn...</p>
      </div>
    );
  }

  return (
    <div className="user-bookings-page">
      <div className="container">
        <div className="bookings-header">
          <h1>Đơn đặt phòng của tôi</h1>
          <p>Quản lý và theo dõi các yêu cầu thuê nhà của bạn</p>
        </div>

        {bookings.length === 0 ? (
          <div className="empty-state">
            <Calendar size={48} className="empty-icon" />
            <h3>Bạn chưa có yêu cầu thuê nào</h3>
            <p>Khám phá các căn nhà tuyệt vời và đặt phòng ngay hôm nay.</p>
            <a href="/houses" className="btn-primary" style={{display: 'inline-block', marginTop: '16px'}}>Khám phá ngay</a>
          </div>
        ) : (
          <div className="bookings-list">
            {bookings.map(booking => (
              <div key={booking.id} className="booking-card glass">
                <div className="booking-card-header">
                  <div>
                    <span className="booking-id">Mã đơn: #{booking.id}</span>
                    <span className="booking-date"><Clock size={14}/> Đặt lúc: {new Date(booking.created_at).toLocaleString('vi-VN')}</span>
                  </div>
                  {getStatusBadge(booking.status)}
                </div>
                
                <div className="booking-card-body">
                  <h3 className="house-title">{booking.house_title}</h3>
                  <p className="house-address"><MapPin size={16}/> {booking.house_address}</p>
                  
                  <div className="booking-details">
                    <div className="detail-item">
                      <span className="detail-label">Ngày dọn vào</span>
                      <span className="detail-value">{formatDate(booking.start_date)}</span>
                    </div>
                    <div className="detail-item">
                      <span className="detail-label">Hợp đồng đến</span>
                      <span className="detail-value">{formatDate(booking.end_date)}</span>
                    </div>
                    <div className="detail-item">
                      <span className="detail-label">Số khách</span>
                      <span className="detail-value">{booking.guests} khách</span>
                    </div>
                    <div className="detail-item total">
                      <span className="detail-label">Tổng chi phí dự kiến</span>
                      <span className="detail-value text-primary">{new Intl.NumberFormat('vi-VN').format(booking.total_price)} đ</span>
                    </div>
                  </div>
                </div>
                
                {booking.status === 'pending' && (
                  <div className="booking-card-footer">
                    <Info size={16} /> Yêu cầu của bạn đang được chủ nhà xem xét. Chúng tôi sẽ liên hệ sớm!
                  </div>
                )}
                {booking.status === 'approved' && (
                  <div className="booking-card-footer success">
                    <Check size={16} /> Chúc mừng! Yêu cầu của bạn đã được duyệt. Vui lòng kiểm tra email hoặc chờ điện thoại từ chủ nhà.
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default UserBookings;
