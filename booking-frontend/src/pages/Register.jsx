import React, { useState, useContext } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { Mail, Lock, User, Phone, UserPlus } from 'lucide-react';
import './Login.css'; // Reuse Login CSS for consistency

const Register = () => {
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    password: '',
    confirmPassword: '',
    full_name: '',
    phone_number: ''
  });
  
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  
  const { register } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    
    if (formData.password !== formData.confirmPassword) {
      setError('Mật khẩu xác nhận không khớp.');
      return;
    }

    if (formData.password.length < 6) {
      setError('Mật khẩu phải có ít nhất 6 ký tự.');
      return;
    }

    setIsLoading(true);

    const result = await register({
      username: formData.username,
      email: formData.email,
      password: formData.password,
      full_name: formData.full_name,
      phone_number: formData.phone_number
    });
    
    if (result.success) {
      alert('Đăng ký thành công! Vui lòng đăng nhập.');
      navigate('/login');
    } else {
      setError(result.message);
      setIsLoading(false);
    }
  };

  return (
    <div className="login-page">
      <div className="login-background">
        <img 
          src="https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=1920&q=80" 
          alt="Login Background" 
        />
        <div className="login-overlay"></div>
      </div>
      
      <div className="login-container animate-fade-in" style={{maxWidth: '500px'}}>
        <div className="login-card glass" style={{padding: '30px 40px'}}>
          <div className="login-header">
            <h2>Tạo tài khoản mới</h2>
            <p className="login-subtitle">Tham gia TuLiemRent để dễ dàng tìm kiếm và thuê nhà</p>
          </div>
          
          {error && <div className="login-error">{error}</div>}
          
          <form className="login-form" onSubmit={handleSubmit}>
            <div className="form-group">
              <label>Tên đăng nhập <span className="text-danger">*</span></label>
              <div className="input-wrapper">
                <User size={18} className="input-icon" />
                <input 
                  type="text" 
                  name="username"
                  value={formData.username} 
                  onChange={handleChange} 
                  placeholder="Ví dụ: nguyenvana"
                  required 
                />
              </div>
            </div>

            <div className="form-group">
              <label>Họ và tên <span className="text-danger">*</span></label>
              <div className="input-wrapper">
                <UserPlus size={18} className="input-icon" />
                <input 
                  type="text" 
                  name="full_name"
                  value={formData.full_name} 
                  onChange={handleChange} 
                  placeholder="Nguyễn Văn A"
                  required 
                />
              </div>
            </div>

            <div className="form-group">
              <label>Email <span className="text-danger">*</span></label>
              <div className="input-wrapper">
                <Mail size={18} className="input-icon" />
                <input 
                  type="email" 
                  name="email"
                  value={formData.email} 
                  onChange={handleChange} 
                  placeholder="nguyenvana@example.com"
                  required 
                />
              </div>
            </div>

            <div className="form-group">
              <label>Số điện thoại</label>
              <div className="input-wrapper">
                <Phone size={18} className="input-icon" />
                <input 
                  type="tel" 
                  name="phone_number"
                  value={formData.phone_number} 
                  onChange={handleChange} 
                  placeholder="0987654321"
                />
              </div>
            </div>

            <div className="form-group">
              <label>Mật khẩu <span className="text-danger">*</span></label>
              <div className="input-wrapper">
                <Lock size={18} className="input-icon" />
                <input 
                  type="password" 
                  name="password"
                  value={formData.password} 
                  onChange={handleChange} 
                  placeholder="Tối thiểu 6 ký tự"
                  required 
                />
              </div>
            </div>

            <div className="form-group">
              <label>Xác nhận mật khẩu <span className="text-danger">*</span></label>
              <div className="input-wrapper">
                <Lock size={18} className="input-icon" />
                <input 
                  type="password" 
                  name="confirmPassword"
                  value={formData.confirmPassword} 
                  onChange={handleChange} 
                  placeholder="Nhập lại mật khẩu"
                  required 
                />
              </div>
            </div>

            <button 
              type="submit" 
              className="btn-primary login-submit"
              disabled={isLoading}
              style={{marginTop: '10px'}}
            >
              {isLoading ? 'Đang xử lý...' : 'Đăng ký ngay'}
            </button>
          </form>

          <div className="login-footer">
            <p>Đã có tài khoản? <Link to="/login" className="register-link">Đăng nhập</Link></p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Register;
