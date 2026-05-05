import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Trash2, MessageSquare, Star } from 'lucide-react';
import './Dashboard.css';

const AdminReviews = () => {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchReviews = async () => {
    try {
      const res = await axios.get('/api/reviews');
      setReviews(res.data);
    } catch (err) {
      console.error('Lỗi khi fetch reviews:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReviews();
  }, []);

  const handleApprove = async (id) => {
    try {
      await axios.put(`/api/reviews/${id}/status`, { status: 'approved' });
      setReviews(reviews.map(r => r.id === id ? { ...r, status: 'approved' } : r));
    } catch (err) {
      console.error('Lỗi duyệt bình luận:', err);
      alert('Có lỗi xảy ra khi duyệt!');
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm(`Bạn có chắc muốn xóa bình luận này không?`)) {
      try {
        await axios.delete(`/api/reviews/${id}`);
        setReviews(reviews.filter(r => r.id !== id));
      } catch (err) {
        console.error('Lỗi xóa bình luận:', err);
        alert('Có lỗi xảy ra khi xóa!');
      }
    }
  };

  return (
    <div className="admin-page animate-fade-in">
      <div className="page-header" style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px'}}>
        <div style={{display: 'flex', alignItems: 'center', gap: '12px'}}>
          <div className="stat-icon" style={{color: '#d69e2e', backgroundColor: '#fefcbf', padding: '12px', borderRadius: '12px'}}>
            <MessageSquare size={24} />
          </div>
          <div>
            <h1 style={{fontSize: '1.5rem', fontWeight: 700, margin: 0, color: 'var(--text-primary)'}}>Quản lý Bình Luận</h1>
            <p style={{color: 'var(--text-secondary)', margin: '4px 0 0 0'}}>Có {reviews.length} đánh giá trên hệ thống</p>
          </div>
        </div>
      </div>

      <div className="card-box px-0">
        <div className="table-responsive">
          <table className="admin-table">
            <thead>
              <tr>
                <th>NGƯỜI DÙNG</th>
                <th>PHÒNG KHÁCH</th>
                <th>ĐÁNH GIÁ</th>
                <th style={{maxWidth: '300px'}}>NỘI DUNG</th>
                <th>TRẠNG THÁI</th>
                <th>THAO TÁC</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan="5" className="text-center">Đang tải dữ liệu...</td></tr>
              ) : reviews.length > 0 ? (
                reviews.map(review => (
                  <tr key={review.id}>
                    <td>
                      <div style={{fontWeight: 600}}>{review.full_name || review.username}</div>
                      <div style={{fontSize: '0.85rem', color: '#64748b'}}>ID: #{review.user_id}</div>
                    </td>
                    <td>{review.house_title || `Phòng #${review.house_id}`}</td>
                    <td>
                      <div style={{display: 'flex', alignItems: 'center', color: '#f59e0b'}}>
                        <Star size={16} fill="currentColor" />
                        <span style={{marginLeft: '4px', fontWeight: 600, color: '#333'}}>{review.rating}</span>
                      </div>
                    </td>
                    <td style={{maxWidth: '300px', whiteSpace: 'normal'}}>
                      <p style={{margin: 0, fontSize: '0.9rem'}}>{review.comment}</p>
                      <span style={{fontSize: '0.75rem', color: '#94a3b8'}}>{new Date(review.created_at).toLocaleDateString('vi-VN')}</span>
                    </td>
                    <td>
                      {review.status === 'approved' ? (
                        <span style={{padding: '4px 8px', borderRadius: '4px', background: '#dcfce3', color: '#166534', fontSize: '0.85rem', fontWeight: 600}}>Đã duyệt</span>
                      ) : (
                        <span style={{padding: '4px 8px', borderRadius: '4px', background: '#fef9c3', color: '#854d0e', fontSize: '0.85rem', fontWeight: 600}}>Chờ duyệt</span>
                      )}
                    </td>
                    <td>
                      <div className="action-buttons" style={{display: 'flex', gap: '8px'}}>
                        {review.status !== 'approved' && (
                          <button onClick={() => handleApprove(review.id)} className="action-btn" title="Duyệt bình luận" style={{padding: '6px', borderRadius: '6px', background: '#dcfce3', color: '#16a34a', border: '1px solid #86efac', cursor: 'pointer'}}>
                            ✓
                          </button>
                        )}
                        <button onClick={() => handleDelete(review.id)} className="action-btn delete-btn" title="Xóa bình luận" style={{padding: '6px', borderRadius: '6px', background: '#fef2f2', color: '#ef4444', border: '1px solid #fca5a5', cursor: 'pointer'}}>
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr><td colSpan="5" className="text-center">Chưa có bình luận nào</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default AdminReviews;
