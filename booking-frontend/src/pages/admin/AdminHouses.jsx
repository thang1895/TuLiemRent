import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';
import { PlusCircle, Edit3, Trash2, Home } from 'lucide-react';
import './Dashboard.css';

const AdminHouses = () => {
  const [houses, setHouses] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchHouses = async () => {
    try {
      const res = await axios.get('/api/houses');
      setHouses(res.data);
    } catch (err) {
      console.error('Lỗi khi fetch houses:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHouses();
  }, []);

  const handleDelete = async (id, title) => {
    if (window.confirm(`Bạn có chắc muốn xóa phòng "${title}" không?`)) {
      try {
        await axios.delete(`/api/houses/${id}`);
        setHouses(houses.filter(h => h.id !== id));
      } catch (err) {
        console.error('Lỗi xóa phòng:', err);
        alert('Có lỗi xảy ra khi xóa!');
      }
    }
  };

  return (
    <div className="admin-page animate-fade-in">
      <div className="page-header" style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px'}}>
        <div style={{display: 'flex', alignItems: 'center', gap: '12px'}}>
          <div className="stat-icon" style={{color: '#2b6cb0', backgroundColor: '#ebf4ff', padding: '12px', borderRadius: '12px'}}>
            <Home size={24} />
          </div>
          <div>
            <h1 style={{fontSize: '1.5rem', fontWeight: 700, margin: 0, color: 'var(--text-primary)'}}>Quản lý Phòng trọ</h1>
            <p style={{color: 'var(--text-secondary)', margin: '4px 0 0 0'}}>Tổng số {houses.length} phòng đang được đăng tải</p>
          </div>
        </div>
        
        <Link to="/admin/houses/new" className="btn-primary" style={{display:'inline-flex', alignItems:'center', gap:'8px', textDecoration:'none', padding: '10px 20px', borderRadius: '8px'}}>
          <PlusCircle size={20} /> Thêm Phòng Mới
        </Link>
      </div>

      <div className="card-box px-0">
        <div className="table-responsive">
          <table className="admin-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>THÔNG TIN PHÒNG</th>
                <th>GIÁ THUÊ</th>
                <th>ĐỊA CHỈ</th>
                <th>THAO TÁC</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan="5" className="text-center">Đang tải dữ liệu...</td></tr>
              ) : houses.length > 0 ? (
                houses.map(house => (
                  <tr key={house.id}>
                    <td>#{house.id}</td>
                    <td className="td-house-info">
                      <img 
                          src={house.images && house.images.length > 0 ? house.images[0].url : 'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=100&q=80'} 
                          alt={house.title} 
                          className="house-sm-img" 
                      />
                      <div className="house-text">
                        <p className="house-title">{house.title}</p>
                        <p className="house-address" style={{fontSize: '0.8rem', color: '#64748b'}}>Tối đa {house.max_guests || 2} khách</p>
                      </div>
                    </td>
                    <td>
                      <span className="price-text font-bold text-primary">
                          {new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(house.price_per_night || house.price || 1500000)}
                      </span>
                    </td>
                    <td>{house.address || 'Đang cập nhật'}</td>
                    <td>
                      <div className="action-buttons" style={{display: 'flex', gap: '8px'}}>
                        <Link to={`/admin/houses/edit/${house.id}`} className="action-btn edit-btn" style={{padding: '6px', borderRadius: '6px', background: '#f8fafc', color: '#3b82f6', border: '1px solid #e2e8f0'}}>
                          <Edit3 size={16} />
                        </Link>
                        <button onClick={() => handleDelete(house.id, house.title)} className="action-btn delete-btn" style={{padding: '6px', borderRadius: '6px', background: '#fef2f2', color: '#ef4444', border: '1px solid #fca5a5', cursor: 'pointer'}}>
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr><td colSpan="5" className="text-center">Chưa có dữ liệu phòng trọ</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default AdminHouses;
