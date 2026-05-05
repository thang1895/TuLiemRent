import React from 'react';
import { Link } from 'react-router-dom';
import { Star, MapPin } from 'lucide-react';
import './HouseCard.css';

const HouseCard = ({ house }) => {
  // Tập hợp các ảnh phòng trọ/chung cư mẫu để hiển thị cho đẹp nếu chưa upload ảnh thật
  const fallbackImages = [
    'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1502672260266-1c1de24244fe?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1493809842364-78817add7ff6?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1536376072261-38c75010e6c9?auto=format&fit=crop&w=800&q=80'
  ];
  const displayImage = house.images && house.images.length > 0 
    ? house.images[0].url 
    : fallbackImages[(house.id || 0) % fallbackImages.length];

  const renderStatusBadge = () => {
    if (house.status === 'rented') {
      return <div className="card-badge" style={{ backgroundColor: '#ef4444' }}>Đã cho thuê</div>;
    }
    const pendingCount = Number(house.pending_renters || 0);
    if (pendingCount > 0) {
      return <div className="card-badge" style={{ backgroundColor: '#f59e0b' }}>Có {pendingCount} người muốn thuê</div>;
    }
    return <div className="card-badge" style={{ backgroundColor: '#10b981' }}>Đang trống</div>;
  };

  return (
    <Link to={`/houses/${house.id}`} className="house-card animate-fade-in">
      <div className="card-image-wrapper">
        <img 
          src={displayImage} 
          alt={house.title} 
          className="card-image"
          loading="lazy"
        />
        {renderStatusBadge()}
      </div>
      <div className="card-content">
        <div className="card-header">
          <h3 className="card-title">{house.title || 'Biệt thự cao cấp'}</h3>
          <div className="card-rating">
            <Star size={16} fill="var(--secondary-color)" color="var(--secondary-color)" />
            <span>{Number(house.rating) > 0 ? Number(house.rating).toFixed(1) : 'Chưa có đánh giá'}</span>
          </div>
        </div>
        <p className="card-location">
          <MapPin size={16} /> {house.address || 'Đà Lạt, Lâm Đồng'}
        </p>
        <div className="card-footer">
          <p className="card-price">
            <span className="price-value">{new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(house.price_per_night || house.price || 1500000)}</span>
            <span className="price-unit">/tháng</span>
          </p>
        </div>
      </div>
    </Link>
  );
};

export default HouseCard;
