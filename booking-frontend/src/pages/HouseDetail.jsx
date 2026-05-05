import React, { useState, useEffect, useContext } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';
import { Star, MapPin, Users, Bath, Bed, Wind, Wifi, Coffee, ChevronLeft } from 'lucide-react';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import iconMarkerUrl from 'leaflet/dist/images/marker-icon.png';
import iconRetinaUrl from 'leaflet/dist/images/marker-icon-2x.png';
import iconShadowUrl from 'leaflet/dist/images/marker-shadow.png';
import RoutingMachine from '../components/RoutingMachine';
import './HouseDetail.css';

const customIcon = L.icon({
  iconUrl: iconMarkerUrl,
  iconRetinaUrl: iconRetinaUrl,
  shadowUrl: iconShadowUrl,
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41]
});

const HouseDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useContext(AuthContext);
  
  const [house, setHouse] = useState(null);
  const [loading, setLoading] = useState(true);
  const [userLocation, setUserLocation] = useState(null);
  const [showRoute, setShowRoute] = useState(false);

  // Booking states
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [guests, setGuests] = useState(1);
  const [bookingLoading, setBookingLoading] = useState(false);
  const [bookingSuccess, setBookingSuccess] = useState(false);

  // Review states
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [submitReviewLoading, setSubmitReviewLoading] = useState(false);

  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const lat = position.coords.latitude;
          const lng = position.coords.longitude;
          
          // Check if distance to Hanoi is > 100km (likely a VPN or testing from far away)
          const hanoiLat = 21.053;
          const hanoiLng = 105.735;
          const R = 6371;
          const dLat = (hanoiLat - lat) * (Math.PI / 180);
          const dLon = (hanoiLng - lng) * (Math.PI / 180);
          const a = Math.sin(dLat/2) * Math.sin(dLat/2) + Math.cos(lat * (Math.PI / 180)) * Math.cos(hanoiLat * (Math.PI / 180)) * Math.sin(dLon/2) * Math.sin(dLon/2);
          const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
          const distance = R * c;

          if (distance > 100) {
            console.warn("Vị trí thực tế quá xa Hà Nội. Đang sử dụng vị trí giả lập (Hà Nội) cho mục đích demo.");
            // Dùng vị trí giả lập ở Cầu Giấy/Nam Từ Liêm
            setUserLocation({ lat: 21.0400, lng: 105.7800 }); 
          } else {
            setUserLocation({ lat, lng });
          }
        },
        (error) => {
          console.error("Error getting user location:", error);
        }
      );
    }
  }, []);

  useEffect(() => {
    const fetchHouseInfo = async () => {
      try {
        // Gọi song song 2 API: lấy thông tin nhà và lấy tiện ích của nhà đó
        const [houseRes, amenitiesRes] = await Promise.all([
          axios.get(`/api/houses/${id}`),
          axios.get(`/api/amenities/house/${id}`).catch(() => ({ data: [] }))
        ]);
        
        const houseData = houseRes.data;
        houseData.amenities = amenitiesRes.data; // Gán mảng tiện ích vào thuộc tính amenities
        
        setHouse(houseData);
      } catch (err) {
        console.error('Lỗi khi fetch house detail:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchHouseInfo();
  }, [id]);

  if (loading) return (
    <div className="page-loader">
      <div className="spinner"></div>
      <p>Đang tải chi tiết...</p>
    </div>
  );
  
  if (!house) return <div className="container error-msg">Không tìm thấy thông tin nhà.</div>;

  const getAmenityIcon = (name) => {
    const n = name.toLowerCase();
    if (n.includes('wifi')) return <Wifi size={20} />;
    if (n.includes('điều hòa') || n.includes('ac')) return <Wind size={20} />;
    if (n.includes('bếp') || n.includes('kitchen')) return <Coffee size={20} />;
    return <Star size={20} />;
  };

  const handleBooking = async () => {
    if (!user) {
      alert("Vui lòng đăng nhập để gửi yêu cầu thuê phòng.");
      navigate('/login');
      return;
    }
    
    if (!startDate || !endDate) {
      alert("Vui lòng chọn Ngày dọn vào và Hợp đồng đến.");
      return;
    }

    const start = new Date(startDate);
    const end = new Date(endDate);
    if (start >= end) {
      alert("Ngày kết thúc phải sau ngày bắt đầu.");
      return;
    }

    setBookingLoading(true);
    
    // Tính toán số tháng (tương đối) để tính tổng tiền
    const months = (end.getFullYear() - start.getFullYear()) * 12 + (end.getMonth() - start.getMonth());
    const validMonths = months > 0 ? months : 1;
    const basePrice = Number(house.price_per_night || house.price || 1500000);
    const totalPrice = (basePrice * validMonths) + basePrice; // Tiền thuê + 1 tháng cọc

    try {
      await axios.post('/api/bookings', {
        house_id: house.id,
        start_date: startDate,
        end_date: endDate,
        guests: Number(guests),
        total_price: totalPrice
      });
      setBookingSuccess(true);
      alert("Gửi yêu cầu thuê thành công! Chủ nhà sẽ liên hệ với bạn sớm.");
    } catch (err) {
      console.error(err);
      alert("Có lỗi xảy ra khi gửi yêu cầu. Vui lòng thử lại.");
    } finally {
      setBookingLoading(false);
    }
  };

  const handleSubmitReview = async (e) => {
    e.preventDefault();
    if (!user) {
      alert("Vui lòng đăng nhập để gửi đánh giá.");
      navigate('/login');
      return;
    }
    if (!reviewComment.trim()) {
      alert("Vui lòng nhập nội dung đánh giá.");
      return;
    }
    
    setSubmitReviewLoading(true);
    try {
      await axios.post('/api/reviews', {
        house_id: house.id,
        user_id: user.id || user.userId || 1, // Fallback if user id is missing in context
        rating: reviewRating,
        comment: reviewComment
      });
      alert("Cảm ơn bạn đã đánh giá!");
      
      const newReview = {
        id: Date.now(),
        username: user.username || user.full_name || 'Bạn',
        rating: reviewRating,
        comment: reviewComment,
        created_at: new Date().toISOString()
      };
      
      // Update local state to reflect new review immediately
      setHouse(prev => ({
        ...prev, 
        reviews: [newReview, ...(prev.reviews || [])],
        review_count: Number(prev.review_count || 0) + 1,
        // Optional: Update average rating logic here if needed, but it will fetch on next load
      }));
      setReviewComment('');
      setReviewRating(5);
    } catch (err) {
      console.error(err);
      alert("Có lỗi xảy ra khi gửi đánh giá.");
    } finally {
      setSubmitReviewLoading(false);
    }
  };

  return (
    <div className="house-detail-page animate-fade-in">
      <div className="container detail-header">
        <Link to="/houses" className="back-link">
          <ChevronLeft size={20} /> Quay lại danh sách
        </Link>
        <h1 className="title-lg" style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: '10px' }}>
          {house.title}
          {(() => {
            if (house.status === 'rented') {
              return <span style={{padding: '4px 12px', background: '#fef2f2', color: '#ef4444', borderRadius: '20px', fontSize: '0.85rem', fontWeight: 'bold'}}>Đã cho thuê</span>;
            }
            const pendingCount = Number(house.pending_renters || 0);
            if (pendingCount > 0) {
              return <span style={{padding: '4px 12px', background: '#fffbeb', color: '#f59e0b', borderRadius: '20px', fontSize: '0.85rem', fontWeight: 'bold'}}>Có {pendingCount} người muốn thuê</span>;
            }
            return <span style={{padding: '4px 12px', background: '#ecfdf5', color: '#10b981', borderRadius: '20px', fontSize: '0.85rem', fontWeight: 'bold'}}>Đang trống</span>;
          })()}
        </h1>
        <div className="detail-meta">
          <span className="rating"><Star size={18} fill="var(--secondary-color)" color="var(--secondary-color)"/> {Number(house.rating) > 0 ? Number(house.rating).toFixed(1) : 'Chưa có đánh giá'} {Number(house.review_count) > 0 && `(${house.review_count} đánh giá)`}</span>
          <span className="location"><MapPin size={18}/> {house.address}</span>
        </div>
      </div>

      {/* Image Gallery */}
      <div className="container gallery-container">
        {house.images && house.images.length > 0 ? (
          <div className="image-grid">
            <img src={house.images[0].url} alt="Main" className="main-image" />
            <div className="side-images">
              {house.images.slice(1, 5).map((img, i) => (
                <img key={img.id} src={img.url} alt={`Tiện ích ${i+1}`} className="side-image" />
              ))}
              {house.images.length < 5 && [1,2,3,4].slice(0, 5 - house.images.length).map(i => (
                <img key={`dummy-${i}`} src="https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=400&q=80" alt="Sắp ra mắt" className="side-image dummy" />
              ))}
            </div>
          </div>
        ) : (
          <div className="image-placeholder">
            <img src="https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=1200&q=80" alt="Placeholder" className="main-image" />
          </div>
        )}
      </div>

      <div className="container detail-content-layout">
        <div className="detail-main-content">
          <div className="host-info">
            <h2>Toàn bộ căn nhà - Chủ nhà: Hệ thống</h2>
            <div className="house-features">
              <span><Users size={18}/> 4 khách</span>
              <span><Bed size={18}/> 2 phòng ngủ</span>
              <span><Bed size={18}/> 2 giường</span>
              <span><Bath size={18}/> 1 phòng tắm</span>
            </div>
          </div>
          
          <div className="content-section">
            <h3>Giới thiệu về chỗ ở này</h3>
            <p className="description-text">{house.description || 'Phòng trọ/chung cư xây mới, an ninh đảm bảo, giờ giấc tự do tại Bắc Từ Liêm. Phù hợp cho sinh viên và người đi làm. Gần chợ, trạm xe bus.'}</p>
          </div>
          
          <div className="content-section">
            <h3>Nơi này có những gì cho bạn</h3>
            <div className="amenities-grid">
              {house.amenities && house.amenities.length > 0 ? (
                house.amenities.map(a => (
                  <div key={a.id} className="amenity-item">
                    {getAmenityIcon(a.name)} {a.name}
                  </div>
                ))
              ) : (
                <p className="no-data">Chưa có thông tin tiện ích</p>
              )}
            </div>
          </div>
          
          <div className="content-section">
            <h3>Đánh giá mới nhất</h3>
            <div className="reviews-list">
              {house.reviews && house.reviews.length > 0 ? (
                house.reviews.map(r => (
                  <div key={r.id} className="review-card">
                    <div className="review-header">
                      <div className="reviewer-avatar">{r.username ? r.username.charAt(0).toUpperCase() : 'U'}</div>
                      <div className="reviewer-info">
                        <strong>{r.username || 'Người dùng'}</strong>
                        <span className="review-date">Đã đánh giá: {r.rating} <Star size={12} fill="var(--secondary-color)" color="var(--secondary-color)"/></span>
                      </div>
                    </div>
                    <p className="review-comment">{r.comment}</p>
                  </div>
                ))
              ) : (
                <p className="no-data">Chưa có đánh giá nào cho căn nhà này.</p>
              )}
            </div>

            {/* Form đánh giá mới */}
            <div className="review-form-container" style={{ marginTop: '30px', padding: '20px', backgroundColor: '#f9fafb', borderRadius: '12px' }}>
              <h4 style={{ marginBottom: '15px', fontSize: '1.1rem', fontWeight: '600' }}>Viết đánh giá của bạn</h4>
              <form onSubmit={handleSubmitReview} className="review-form">
                <div className="form-group" style={{ marginBottom: '15px' }}>
                  <label style={{ marginRight: '10px', fontWeight: '500' }}>Số sao:</label>
                  <select 
                    value={reviewRating} 
                    onChange={e => setReviewRating(Number(e.target.value))}
                    style={{ padding: '8px', borderRadius: '6px', border: '1px solid #d1d5db', outline: 'none' }}
                  >
                    <option value={5}>5 Sao - Tuyệt vời</option>
                    <option value={4}>4 Sao - Rất tốt</option>
                    <option value={3}>3 Sao - Tạm được</option>
                    <option value={2}>2 Sao - Không hài lòng</option>
                    <option value={1}>1 Sao - Rất tệ</option>
                  </select>
                </div>
                <div className="form-group" style={{ marginBottom: '15px' }}>
                  <textarea 
                    value={reviewComment}
                    onChange={e => setReviewComment(e.target.value)}
                    placeholder="Chia sẻ trải nghiệm của bạn về phòng này..."
                    style={{ width: '100%', padding: '12px', border: '1px solid #d1d5db', borderRadius: '8px', minHeight: '100px', resize: 'vertical', outline: 'none' }}
                    required
                  ></textarea>
                </div>
                <button 
                  type="submit" 
                  className="btn-primary"
                  disabled={submitReviewLoading}
                  style={{ padding: '10px 20px', opacity: submitReviewLoading ? 0.7 : 1 }}
                >
                  {submitReviewLoading ? 'Đang gửi...' : 'Gửi Đánh Giá'}
                </button>
              </form>
            </div>
          </div>

          <div className="content-section">
            <h3>Vị trí trên bản đồ</h3>
            <p className="description-text mb-4">Nhà phố / Phòng trọ nằm ở Bắc Từ Liêm, gần các tiện ích công cộng.</p>
            <div style={{ height: '350px', width: '100%', borderRadius: '12px', overflow: 'hidden', zIndex: 1 }}>
              <MapContainer 
                center={house.latitude && house.longitude ? [house.latitude, house.longitude] : [21.053, 105.735]} 
                zoom={14} 
                style={{ height: '100%', width: '100%' }}
              >
                <TileLayer
                  attribution='&amp;copy; <a href="https://www.openstreetmap.org/copyright">OSM</a> contributors'
                  url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                />
                <Marker 
                  position={house.latitude && house.longitude ? [house.latitude, house.longitude] : [21.053, 105.735]} 
                  icon={customIcon}
                  eventHandlers={{
                    click: () => setShowRoute(true)
                  }}
                >
                  <Popup>
                    <span>Vị trí nhà (Click để xem đường đi)</span>
                  </Popup>
                </Marker>
                {userLocation && showRoute && house.latitude && house.longitude && (
                  <RoutingMachine 
                    source={userLocation} 
                    destination={{lat: house.latitude, lng: house.longitude}} 
                  />
                )}
              </MapContainer>
            </div>
          </div>
        </div>
        
        {/* Reservation Sidebar */}
        <div className="detail-sidebar">
          <div className="reservation-card glass">
            <div className="reservation-header">
              <span className="price-value">{new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(house.price_per_night || house.price || 1500000)}</span>
              <span className="price-unit">/ tháng</span>
            </div>
            
            <div className="reservation-form">
              <div className="date-inputs">
                <div className="input-half">
                  <label>Ngày dọn vào</label>
                  <input 
                    type="date" 
                    value={startDate} 
                    onChange={(e) => setStartDate(e.target.value)}
                    min={new Date().toISOString().split('T')[0]}
                  />
                </div>
                <div className="input-half">
                  <label>Hợp đồng đến</label>
                  <input 
                    type="date" 
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    min={startDate || new Date().toISOString().split('T')[0]}
                  />
                </div>
              </div>
              <div className="guest-input">
                <label>Khách</label>
                <select value={guests} onChange={(e) => setGuests(e.target.value)}>
                  <option value="1">1 khách</option>
                  <option value="2">2 khách</option>
                  <option value="3">3 khách</option>
                  <option value="4">4 khách</option>
                </select>
              </div>
            </div>
            
            <button 
              className={`btn-primary w-full submit-btn ${bookingSuccess ? 'success' : ''}`}
              onClick={handleBooking}
              disabled={bookingLoading || bookingSuccess}
              style={{ backgroundColor: bookingSuccess ? '#10b981' : '' }}
            >
              {bookingLoading ? 'Đang gửi...' : bookingSuccess ? 'Đã gửi yêu cầu' : 'Gửi yêu cầu thuê'}
            </button>
            <p className="no-charge-text">Liên hệ trực tiếp không qua trung gian</p>
            
            <div className="price-calc">
              <div className="calc-row">
                <span>{new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(house.price_per_night || house.price || 1500000)} x {startDate && endDate ? Math.max(1, (new Date(endDate).getFullYear() - new Date(startDate).getFullYear()) * 12 + (new Date(endDate).getMonth() - new Date(startDate).getMonth())) : 3} tháng</span>
                <span>{new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format((house.price_per_night || house.price || 1500000) * (startDate && endDate ? Math.max(1, (new Date(endDate).getFullYear() - new Date(startDate).getFullYear()) * 12 + (new Date(endDate).getMonth() - new Date(startDate).getMonth())) : 3))}</span>
              </div>
              <div className="calc-row">
                <span>Cọc 1 tháng</span>
                <span>{new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(house.price_per_night || house.price || 1500000)}</span>
              </div>
              <div className="calc-row total">
                <span>Tổng chi phí ban đầu</span>
                <span>{new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(((house.price_per_night || house.price || 1500000) * ((startDate && endDate ? Math.max(1, (new Date(endDate).getFullYear() - new Date(startDate).getFullYear()) * 12 + (new Date(endDate).getMonth() - new Date(startDate).getMonth())) : 3) + 1)))}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default HouseDetail;
