import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Trash2, Users } from 'lucide-react';
import './Dashboard.css';

const AdminUsers = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchUsers = async () => {
    try {
      const res = await axios.get('/api/users');
      setUsers(res.data);
    } catch (err) {
      console.error('Lỗi khi fetch users:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleDelete = async (id, name) => {
    if (window.confirm(`Bạn có chắc muốn xóa người dùng "${name}" không? Thao tác này có thể xóa cả phòng và bình luận của họ.`)) {
      try {
        await axios.delete(`/api/users/${id}`);
        setUsers(users.filter(u => u.id !== id));
      } catch (err) {
        console.error('Lỗi xóa người dùng:', err);
        alert('Có lỗi xảy ra khi xóa!');
      }
    }
  };

  return (
    <div className="admin-page animate-fade-in">
      <div className="page-header" style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px'}}>
        <div style={{display: 'flex', alignItems: 'center', gap: '12px'}}>
          <div className="stat-icon" style={{color: '#805ad5', backgroundColor: '#faf5ff', padding: '12px', borderRadius: '12px'}}>
            <Users size={24} />
          </div>
          <div>
            <h1 style={{fontSize: '1.5rem', fontWeight: 700, margin: 0, color: 'var(--text-primary)'}}>Quản lý Người Dùng</h1>
            <p style={{color: 'var(--text-secondary)', margin: '4px 0 0 0'}}>Hệ thống hiện có {users.length} tài khoản</p>
          </div>
        </div>
      </div>

      <div className="card-box px-0">
        <div className="table-responsive">
          <table className="admin-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>TÀI KHOẢN</th>
                <th>HỌ TÊN</th>
                <th>SỐ ĐIỆN THOẠI</th>
                <th>NGÀY MỞ</th>
                <th>THAO TÁC</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan="6" className="text-center">Đang tải dữ liệu...</td></tr>
              ) : users.length > 0 ? (
                users.map(user => (
                  <tr key={user.id}>
                    <td>#{user.id}</td>
                    <td>
                      <div style={{fontWeight: 600}}>{user.username}</div>
                      <div style={{fontSize: '0.85rem', color: '#64748b'}}>{user.email}</div>
                    </td>
                    <td>{user.full_name || 'Chưa cập nhật'}</td>
                    <td>{user.phone_number || '---'}</td>
                    <td>{new Date(user.created_at).toLocaleDateString('vi-VN')}</td>
                    <td>
                      <div className="action-buttons" style={{display: 'flex', gap: '8px'}}>
                        <button onClick={() => handleDelete(user.id, user.username)} className="action-btn delete-btn" style={{padding: '6px', borderRadius: '6px', background: '#fef2f2', color: '#ef4444', border: '1px solid #fca5a5', cursor: 'pointer'}}>
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr><td colSpan="6" className="text-center">Chưa có người dùng nào</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default AdminUsers;
