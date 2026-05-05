import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { ArrowLeft, Save } from 'lucide-react';
import './Dashboard.css';

const AdminHouseForm = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEditMode = Boolean(id);

  const [loading, setLoading] = useState(isEditMode);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    price_per_night: '',
    address: '',
    city: 'Hà Nội',
    country: 'Việt Nam',
    latitude: 21.053,
    longitude: 105.735,
    max_guests: 2,
    bedrooms: 1,
    bathrooms: 1
  });

  useEffect(() => {
    if (isEditMode) {
      const fetchHouseData = async () => {
        try {
          const res = await axios.get(`/api/houses/${id}`);
          // Remove nulls and assign default values
          const data = res.data;
          setFormData({
            title: data.title || '',
            description: data.description || '',
            price_per_night: data.price_per_night || '',
            address: data.address || '',
            city: data.city || 'Hà Nội',
            country: data.country || 'Việt Nam',
            latitude: data.latitude || 21.053,
            longitude: data.longitude || 105.735,
            max_guests: data.max_guests || 2,
            bedrooms: data.bedrooms || 1,
            bathrooms: data.bathrooms || 1
          });
        } catch (err) {
          console.error("Lỗi khi fetch data phòng:", err);
          setError("Không thể tải thông tin phòng. ID không tồn tại.");
        } finally {
          setLoading(false);
        }
      };
      fetchHouseData();
    }
  }, [id, isEditMode]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');

    // Pre-process numeric data
    const payload = {
      ...formData,
      price_per_night: Number(formData.price_per_night),
      latitude: Number(formData.latitude),
      longitude: Number(formData.longitude),
      max_guests: Number(formData.max_guests),
      bedrooms: Number(formData.bedrooms),
      bathrooms: Number(formData.bathrooms)
    };

    try {
      if (isEditMode) {
        await axios.put(`/api/houses/${id}`, payload);
        alert('Cập nhật phòng thành công!');
      } else {
        // fake host_id for now if no auth logic covers it directly
        payload.host_id = 1; 
        await axios.post('/api/houses', payload);
        alert('Tạo phòng mới thành công!');
      }
      navigate('/admin/houses');
    } catch (err) {
      console.error("Error submitting form", err);
      setError("Có lỗi xảy ra khi lưu thông tin. Vui lòng kiểm tra lại kết nối hoặc dữ liệu.");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <div className="text-center mt-10">Đang tải biểu mẫu...</div>;

  return (
    <div className="admin-page animate-fade-in">
      <div className="page-header" style={{display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '32px'}}>
        <Link to="/admin/houses" className="btn-secondary" style={{padding: '8px', borderRadius: '50%'}}>
          <ArrowLeft size={20} />
        </Link>
        <div>
          <h1 style={{fontSize: '1.5rem', fontWeight: 700, margin: 0, color: 'var(--text-primary)'}}>
            {isEditMode ? 'Chỉnh sửa phòng' : 'Thêm phòng mới'}
          </h1>
          <p style={{color: 'var(--text-secondary)', margin: '4px 0 0 0'}}>
            {isEditMode ? `Đang chỉnh sửa dữ liệu của phòng #${id}` : 'Nhập thông tin chi tiết cho nhà/phòng trọ mới.'}
          </p>
        </div>
      </div>

      <div className="card-box px-8 py-8" style={{maxWidth: '800px', margin: '0'}}>
        {error && <div className="error-alert" style={{color: 'red', padding: '16px', backgroundColor: '#fef2f2', marginBottom: '20px', borderRadius: '8px', border: '1px solid #fca5a5'}}>{error}</div>}
        
        <form onSubmit={handleSubmit} style={{display: 'flex', flexDirection: 'column', gap: '24px'}}>
          <div className="form-group" style={{display: 'flex', flexDirection: 'column', gap: '8px'}}>
            <label style={{fontWeight: 600}}>Tiêu đề / Tên phòng <span style={{color: 'red'}}>*</span></label>
            <input name="title" value={formData.title} onChange={handleChange} required placeholder="VD: Chung cư mini cao cấp Đông Ngạc..." style={{padding: '12px', borderRadius: '8px', border: '1px solid #cbd5e1', outline: 'none'}} />
          </div>

          <div className="form-group" style={{display: 'flex', flexDirection: 'column', gap: '8px'}}>
            <label style={{fontWeight: 600}}>Mô tả chi tiết</label>
            <textarea name="description" value={formData.description} onChange={handleChange} rows="4" placeholder="Mô tả về tiện ích, không gian, giờ giấc..." style={{padding: '12px', borderRadius: '8px', border: '1px solid #cbd5e1', outline: 'none', resize: 'vertical'}} />
          </div>

          <div style={{display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px'}}>
            <div className="form-group" style={{display: 'flex', flexDirection: 'column', gap: '8px'}}>
              <label style={{fontWeight: 600}}>Giá thuê (VNĐ) <span style={{color: 'red'}}>*</span></label>
              <input type="number" name="price_per_night" value={formData.price_per_night} onChange={handleChange} required placeholder="VD: 2500000" style={{padding: '12px', borderRadius: '8px', border: '1px solid #cbd5e1', outline: 'none'}} />
            </div>
            
            <div className="form-group" style={{display: 'flex', flexDirection: 'column', gap: '8px'}}>
              <label style={{fontWeight: 600}}>Địa chỉ <span style={{color: 'red'}}>*</span></label>
              <input name="address" value={formData.address} onChange={handleChange} required placeholder="Số nhà, ngõ, ngách, đường" style={{padding: '12px', borderRadius: '8px', border: '1px solid #cbd5e1', outline: 'none'}} />
            </div>
          </div>

          <div style={{display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px'}}>
            <div className="form-group" style={{display: 'flex', flexDirection: 'column', gap: '8px'}}>
              <label style={{fontWeight: 600}}>Vĩ độ (Latitude)</label>
              <input type="number" step="0.000001" name="latitude" value={formData.latitude} onChange={handleChange} style={{padding: '12px', borderRadius: '8px', border: '1px solid #cbd5e1', outline: 'none'}} />
            </div>
             <div className="form-group" style={{display: 'flex', flexDirection: 'column', gap: '8px'}}>
              <label style={{fontWeight: 600}}>Kinh độ (Longitude)</label>
              <input type="number" step="0.000001" name="longitude" value={formData.longitude} onChange={handleChange} style={{padding: '12px', borderRadius: '8px', border: '1px solid #cbd5e1', outline: 'none'}} />
            </div>
          </div>
          
          <div style={{display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '24px'}}>
            <div className="form-group" style={{display: 'flex', flexDirection: 'column', gap: '8px'}}>
              <label style={{fontWeight: 600}}>Số khách tối đa</label>
              <input type="number" name="max_guests" value={formData.max_guests} onChange={handleChange} style={{padding: '12px', borderRadius: '8px', border: '1px solid #cbd5e1', outline: 'none'}} />
            </div>
            <div className="form-group" style={{display: 'flex', flexDirection: 'column', gap: '8px'}}>
              <label style={{fontWeight: 600}}>Phòng ngủ</label>
              <input type="number" name="bedrooms" value={formData.bedrooms} onChange={handleChange} style={{padding: '12px', borderRadius: '8px', border: '1px solid #cbd5e1', outline: 'none'}} />
            </div>
            <div className="form-group" style={{display: 'flex', flexDirection: 'column', gap: '8px'}}>
              <label style={{fontWeight: 600}}>Phòng tắm (WC)</label>
              <input type="number" name="bathrooms" value={formData.bathrooms} onChange={handleChange} style={{padding: '12px', borderRadius: '8px', border: '1px solid #cbd5e1', outline: 'none'}} />
            </div>
          </div>

          <div style={{display: 'flex', justifyContent: 'flex-end', marginTop: '16px'}}>
             <button type="submit" disabled={submitting} className="btn-primary" style={{display: 'flex', alignItems: 'center', gap: '8px', padding: '12px 32px', fontSize: '1.1rem'}}>
               <Save size={20} /> {submitting ? 'Đang lưu...' : (isEditMode ? 'Cập nhật' : 'Thêm mới')}
             </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AdminHouseForm;
