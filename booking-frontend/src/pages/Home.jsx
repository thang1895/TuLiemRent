import React, { useState, useEffect } from 'react';
import { Search } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import HouseCard from '../components/HouseCard';
import './Home.css';

const Home = () => {
  const [houses, setHouses] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  const [searchLocation, setSearchLocation] = useState('');
  const [priceRange, setPriceRange] = useState('');

  const handleSearch = () => {
    let queryParams = new URLSearchParams();
    if (searchLocation) queryParams.append('search', searchLocation);
    if (priceRange === 'under2') queryParams.append('maxPrice', '2000000');
    if (priceRange === '2to4') {
      queryParams.append('minPrice', '2000000');
      queryParams.append('maxPrice', '4000000');
    }
    if (priceRange === '4to7') {
      queryParams.append('minPrice', '4000000');
      queryParams.append('maxPrice', '7000000');
    }
    if (priceRange === 'over7') queryParams.append('minPrice', '7000000');

    navigate(`/houses?${queryParams.toString()}`);
  };

  useEffect(() => {
    const fetchHouses = async () => {
      try {
        const res = await axios.get('/api/houses');
        // Get only first 6 houses for the home page highlight
        setHouses(res.data.slice(0, 6));
      } catch (err) {
        console.error('Lỗi khi fetch houses:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchHouses();
  }, []);

  return (
    <div className="home-page">
      {/* Hero Section */}
      <section className="hero">
        <div className="hero-background">
          <img 
            src="https://images.unsplash.com/photo-1499793983690-e29da59ef1c2?auto=format&fit=crop&w=1920&q=80" 
            alt="Hero Background" 
          />
          <div className="hero-overlay"></div>
        </div>
        
        <div className="container hero-content animate-fade-in">
          <h1 className="title-xl hero-title">
            Tìm <span className="text-gradient highlight-home">phòng trọ, chung cư mini</span><br />
            tại Bắc Từ Liêm
          </h1>
          <p className="hero-subtitle">
            Khám phá hàng ngàn không gian ở tiện nghi, giá hợp lý quanh khu vực ĐH Công Nghiệp, Mỏ Địa Chất...
          </p>
          
          <div className="hero-search glass">
            <div className="search-input-group">
              <label>Khu vực</label>
              <input 
                type="text" 
                placeholder="Phường, đường, trường học..." 
                value={searchLocation}
                onChange={(e) => setSearchLocation(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
              />
            </div>
            <div className="search-divider"></div>
            <div className="search-input-group">
              <label>Mức giá</label>
              <select 
                value={priceRange} 
                onChange={(e) => setPriceRange(e.target.value)}
                className="price-select"
              >
                <option value="">Tất cả</option>
                <option value="under2">Dưới 2 triệu</option>
                <option value="2to4">Từ 2 - 4 triệu</option>
                <option value="4to7">Từ 4 - 7 triệu</option>
                <option value="over7">Trên 7 triệu</option>
              </select>
            </div>
            <div className="search-divider"></div>
            <div className="search-input-group">
              <label>Loại phòng</label>
              <input type="text" placeholder="Trọ, chung cư mini, KTX" disabled style={{ background: 'transparent' }}/>
            </div>
            <button className="btn-primary search-submit" onClick={handleSearch}>
              <Search size={24} />
            </button>
          </div>
        </div>
      </section>

      {/* Featured Houses Section */}
      <section className="featured-houses container">
        <div className="section-header">
          <h2 className="title-lg">Điểm đến nổi bật</h2>
          <p className="section-desc">Những không gian được yêu thích nhất từ cộng đồng TuLiemRent</p>
        </div>
        
        {loading ? (
          <div className="loading-state">
            <div className="spinner"></div>
            <p>Đang tải danh sách nhà...</p>
          </div>
        ) : (
          <div className="houses-grid">
            {houses.map(house => (
              <HouseCard key={house.id} house={house} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
};

export default Home;
