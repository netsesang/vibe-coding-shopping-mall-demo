import React, { useState } from 'react';
import api from '../services/api';
import { useNavigate } from 'react-router-dom';
import './Register.css';

const Register = () => {
    const navigate = useNavigate();
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        password: '',
        confirmPassword: '',
        address: ''
    });
    const [error, setError] = useState('');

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
            setError('비밀번호가 일치하지 않습니다.');
            return;
        }

        try {
            const { confirmPassword, ...submitData } = formData;
            await api.post('/api/users', submitData);
            alert('회원가입이 완료되었습니다.');
            navigate('/');
        } catch (err) {
            console.error(err);
            setError(err.response?.data?.message || '회원가입 중 오류가 발생했습니다.');
        }
    };

    return (
        <div className="register-container">
            <div className="register-card">
                <h2 className="register-title">회원가입</h2>
                <p className="register-subtitle">새로운 계정을 만들어 쇼핑을 시작하세요</p>

                <form onSubmit={handleSubmit}>
                    <div className="form-group">
                        <label className="form-label">이름</label>
                        <input
                            type="text"
                            name="name"
                            className="form-input"
                            placeholder="이름"
                            value={formData.name}
                            onChange={handleChange}
                            required
                        />
                    </div>

                    <div className="form-group">
                        <label className="form-label">이메일</label>
                        <input
                            type="email"
                            name="email"
                            className="form-input"
                            placeholder="your@email.com"
                            value={formData.email}
                            onChange={handleChange}
                            required
                        />
                    </div>

                    <div className="form-group">
                        <label className="form-label">비밀번호</label>
                        <input
                            type="password"
                            name="password"
                            className="form-input"
                            placeholder="비밀번호를 입력하세요"
                            value={formData.password}
                            onChange={handleChange}
                            required
                        />
                    </div>

                    <div className="form-group">
                        <label className="form-label">비밀번호 확인</label>
                        <input
                            type="password"
                            name="confirmPassword"
                            className="form-input"
                            placeholder="비밀번호를 다시 입력하세요"
                            value={formData.confirmPassword}
                            onChange={handleChange}
                            required
                        />
                    </div>

                    <div className="form-group">
                        <label className="form-label">주소 (선택)</label>
                        <input
                            type="text"
                            name="address"
                            className="form-input"
                            placeholder="주소를 입력하세요"
                            value={formData.address}
                            onChange={handleChange}
                        />
                    </div>

                    {error && <p className="error-message">{error}</p>}

                    <button type="submit" className="submit-button">
                        회원가입
                    </button>
                </form>
            </div>
        </div>
    );
};

export default Register;
