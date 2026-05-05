import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Check, X, Clock, MapPin, User, Calendar } from 'lucide-react';

const AdminBookings = () => {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchBookings();
  }, []);

  const fetchBookings = async () => {
    try {
      setLoading(true);
      const res = await axios.get('/api/bookings');
      setBookings(res.data);
    } catch (err) {
      console.error('Error fetching bookings:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateStatus = async (id, newStatus) => {
    if (!window.confirm(`Bạn có chắc chắn muốn ${newStatus === 'approved' ? 'duyệt' : 'từ chối'} yêu cầu này?`)) return;
    
    try {
      await axios.put(`/api/bookings/${id}/status`, { status: newStatus });
      alert('Cập nhật trạng thái thành công!');
      fetchBookings();
    } catch (err) {
      console.error('Error updating status:', err);
      alert('Có lỗi xảy ra khi cập nhật trạng thái.');
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('vi-VN');
  };

  const getStatusBadge = (status) => {
    switch(status) {
      case 'approved':
        return <span style={{padding: '4px 8px', backgroundColor: '#dcfce7', color: '#166534', borderRadius: '4px', fontSize: '12px', fontWeight: 'bold'}}>Đã duyệt</span>;
      case 'rejected':
        return <span style={{padding: '4px 8px', backgroundColor: '#fee2e2', color: '#991b1b', borderRadius: '4px', fontSize: '12px', fontWeight: 'bold'}}>Từ chối</span>;
      default:
        return <span style={{padding: '4px 8px', backgroundColor: '#fef3c7', color: '#92400e', borderRadius: '4px', fontSize: '12px', fontWeight: 'bold'}}>Chờ duyệt</span>;
    }
  };

  return (
    <div className="admin-houses">
      <div className="admin-page-header">
        <div>
          <h2>Quản lý Yêu cầu thuê phòng</h2>
          <p className="text-secondary mt-1">Xem và xử lý các yêu cầu đặt phòng từ khách hàng</p>
        </div>
      </div>

      <div className="table-container glass mt-6">
        {loading ? (
          <div style={{padding: '40px', textAlign: 'center'}}>Đang tải dữ liệu...</div>
        ) : (
          <table className="admin-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Khách hàng</th>
                <th>Phòng / Nhà</th>
                <th>Thời gian thuê</th>
                <th>Chi phí (VNĐ)</th>
                <th>Trạng thái</th>
                <th style={{textAlign: 'right'}}>Thao tác</th>
              </tr>
            </thead>
            <tbody>
              {bookings.length > 0 ? (
                bookings.map(booking => (
                  <tr key={booking.id}>
                    <td>#{booking.id}</td>
                    <td>
                      <div style={{display: 'flex', flexDirection: 'column'}}>
                        <strong>{booking.full_name || booking.username}</strong>
                        <span style={{fontSize: '12px', color: '#64748b'}}>{booking.email}</span>
                        <span style={{fontSize: '12px', color: '#64748b'}}>{booking.phone_number}</span>
                      </div>
                    </td>
                    <td>
                      <strong>{booking.house_title}</strong>
                    </td>
                    <td>
                      <div style={{display: 'flex', flexDirection: 'column'}}>
                        <span style={{fontSize: '13px'}}>{formatDate(booking.start_date)} - {formatDate(booking.end_date)}</span>
                        <span style={{fontSize: '12px', color: '#64748b'}}>{booking.guests} khách</span>
                      </div>
                    </td>
                    <td style={{fontWeight: 'bold', color: '#0f172a'}}>
                      {new Intl.NumberFormat('vi-VN').format(booking.total_price)} đ
                    </td>
                    <td>
                      {getStatusBadge(booking.status)}
                    </td>
                    <td style={{textAlign: 'right'}}>
                      {booking.status === 'pending' && (
                        <div style={{display: 'flex', gap: '8px', justifyContent: 'flex-end'}}>
                          <button 
                            onClick={() => handleUpdateStatus(booking.id, 'approved')}
                            className="action-btn edit-btn" 
                            style={{padding: '6px', borderRadius: '6px', background: '#dcfce7', color: '#166534', border: '1px solid #bbf7d0'}}
                            title="Duyệt"
                          >
                            <Check size={16} />
                          </button>
                          <button 
                            onClick={() => handleUpdateStatus(booking.id, 'rejected')}
                            className="action-btn delete-btn"
                            style={{padding: '6px', borderRadius: '6px', background: '#fee2e2', color: '#991b1b', border: '1px solid #fecaca'}}
                            title="Từ chối"
                          >
                            <X size={16} />
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="7" style={{textAlign: 'center', padding: '40px'}}>Chưa có yêu cầu thuê nào</td>
                </tr>
              )}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};

export default AdminBookings;
