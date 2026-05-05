import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Filter, SlidersHorizontal, MapPin } from 'lucide-react';
import { Link, useSearchParams } from 'react-router-dom';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import HouseCard from '../components/HouseCard';
import RoutingMachine from '../components/RoutingMachine';
import './Houses.css';

// Fix leaflet default icon issue in React
import iconMarkerUrl from 'leaflet/dist/images/marker-icon.png';
import iconRetinaUrl from 'leaflet/dist/images/marker-icon-2x.png';
import iconShadowUrl from 'leaflet/dist/images/marker-shadow.png';

const customIcon = L.icon({
  iconUrl: iconMarkerUrl,
  iconRetinaUrl: iconRetinaUrl,
  shadowUrl: iconShadowUrl,
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41]
});

// Fallback tọa độ ngẫu nhiên xung quanh Bắc Từ Liêm
const getRandomBacTuLiemCoords = () => {
  const centerLat = 21.053;
  const centerLng = 105.735;
  const latOffset = (Math.random() - 0.5) * 0.05;
  const lngOffset = (Math.random() - 0.5) * 0.05;
  return { lat: centerLat + latOffset, lng: centerLng + lngOffset };
};

const Houses = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [houses, setHouses] = useState([]);
  const [loading, setLoading] = useState(true);

  const initialSearch = searchParams.get('search') || '';
  const initialMinPrice = searchParams.get('minPrice') || '';
  const initialMaxPrice = searchParams.get('maxPrice') || '';

  const [userLocation, setUserLocation] = useState(null);
  const [selectedDestination, setSelectedDestination] = useState(null);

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

  const [searchLocation, setSearchLocation] = useState(initialSearch);
  const [priceRange, setPriceRange] = useState(() => {
    if (initialMaxPrice === '2000000') return 'under2';
    if (initialMinPrice === '2000000' && initialMaxPrice === '4000000') return '2to4';
    if (initialMinPrice === '4000000' && initialMaxPrice === '7000000') return '4to7';
    if (initialMinPrice === '7000000') return 'over7';
    return '';
  });

  const handleLocalSearch = () => {
    let newParams = new URLSearchParams();
    if (searchLocation) newParams.append('search', searchLocation);
    if (priceRange === 'under2') newParams.append('maxPrice', '2000000');
    if (priceRange === '2to4') {
      newParams.append('minPrice', '2000000');
      newParams.append('maxPrice', '4000000');
    }
    if (priceRange === '4to7') {
      newParams.append('minPrice', '4000000');
      newParams.append('maxPrice', '7000000');
    }
    if (priceRange === 'over7') newParams.append('minPrice', '7000000');
    
    setSearchParams(newParams);
  };

  useEffect(() => {
    const fetchHouses = async () => {
      setLoading(true);
      try {
        const res = await axios.get('/api/houses', {
          params: {
            search: searchParams.get('search'),
            minPrice: searchParams.get('minPrice'),
            maxPrice: searchParams.get('maxPrice')
          }
        });
        
        // Gắn tọa độ fallback nếu dữ liệu thô thiếu kinh độ/vĩ độ
        const dataWithCoords = res.data.map(h => {
          if (!h.latitude || !h.longitude) {
            const fallback = getRandomBacTuLiemCoords();
            return { ...h, latitude: fallback.lat, longitude: fallback.lng };
          }
          return h;
        });

        setHouses(dataWithCoords);
      } catch (err) {
        console.error('Lỗi khi fetch houses:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchHouses();
  }, [searchParams]);

  const centerPosition = [21.053, 105.735]; // Bắc Từ Liêm Coordinates

  return (
    <div className="houses-page-split animate-fade-in">
      <div className="houses-list-container">
        <div className="houses-header">
          <div>
            <h1 className="title-lg">Khám phá không gian</h1>
            <p className="houses-subtitle">Hơn {houses.length || '...'} chỗ ở lý tưởng đang chờ bạn</p>
          </div>
        </div>
        
        <div className="houses-search-bar" style={{ display: 'flex', gap: '10px' }}>
          <MapPin className="search-icon" size={20} />
          <input 
            type="text" 
            placeholder="Tìm kiếm theo phường, đường tại Bắc Từ Liêm..." 
            value={searchLocation}
            onChange={(e) => setSearchLocation(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleLocalSearch()}
            style={{ flex: 2, border: 'none', outline: 'none' }}
          />
          <select 
            value={priceRange} 
            onChange={(e) => setPriceRange(e.target.value)}
            className="filter-select"
            style={{ flex: 1, padding: '10px', borderRadius: '8px', border: '1px solid #e2e8f0', outline: 'none', background: 'white' }}
          >
             <option value="">Mọi mức giá</option>
             <option value="under2">Dưới 2 triệu</option>
             <option value="2to4">Từ 2 - 4 triệu</option>
             <option value="4to7">Từ 4 - 7 triệu</option>
             <option value="over7">Trên 7 triệu</option>
          </select>
          <button className="btn-primary" onClick={handleLocalSearch}>Tìm kiếm</button>
        </div>

        {loading ? (
          <div className="loading-state">
            <div className="spinner"></div>
            <p>Đang tải danh sách nhà...</p>
          </div>
        ) : (
          <div className="houses-grid-split">
            {houses.map(house => (
              <HouseCard key={house.id} house={house} />
            ))}
          </div>
        )}
      </div>

      <div className="houses-map-container">
        <MapContainer center={centerPosition} zoom={13} style={{ height: '100%', width: '100%' }}>
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OSM</a> contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          
          {userLocation && selectedDestination && (
            <RoutingMachine source={userLocation} destination={selectedDestination} />
          )}
          
          {houses.map(house => {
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

            return (
              <Marker 
                key={house.id} 
                position={[house.latitude, house.longitude]} 
                icon={customIcon}
                eventHandlers={{
                  click: () => {
                    setSelectedDestination({ lat: house.latitude, lng: house.longitude });
                  }
                }}
              >
                <Popup>
                  <img 
                    src={displayImage} 
                    alt={house.title} 
                    className="map-popup-img"
                  />
                  <div className="map-popup-info">
                    <div className="map-popup-title">{house.title}</div>
                    <div className="map-popup-price">
                      {new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(house.price_per_night || house.price || 1500000)} / tháng
                    </div>
                    <Link to={`/houses/${house.id}`} className="map-popup-btn">
                      Xem phòng
                    </Link>
                  </div>
                </Popup>
              </Marker>
            );
          })}
        </MapContainer>
      </div>
    </div>
  );
};

export default Houses;
