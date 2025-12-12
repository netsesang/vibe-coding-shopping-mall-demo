import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import './ProductRegister.css';

const ProductRegister = () => {
    const navigate = useNavigate();
    const [formData, setFormData] = useState({
        sku: '',
        name: '',
        price: '',
        category: '',
        image: '',
        description: ''
    });

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData({
            ...formData,
            [name]: value
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const token = localStorage.getItem('token');
            const config = {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            };
            await axios.post(`${import.meta.env.VITE_API_URL}/api/products`, formData, config);
            alert('상품이 성공적으로 등록되었습니다.');
            navigate('/admin');
        } catch (error) {
            console.error('Error registering product:', error);
            alert('상품 등록에 실패했습니다.');
        }
    };

    return (
        <div className="register-container">


            <main className="register-content">
                <div className="form-section">
                    <h2>새 상품 등록</h2>

                    <form onSubmit={handleSubmit} className="product-form">
                        <div className="form-columns">
                            {/* Left Column */}
                            <div className="left-column">
                                <div className="form-group">
                                    <label>SKU (재고 관리 코드)</label>
                                    <input
                                        type="text"
                                        name="sku"
                                        value={formData.sku}
                                        onChange={handleChange}
                                        placeholder="SKU를 입력하세요 (예: T-001)"
                                        required
                                    />
                                </div>

                                <div className="form-group">
                                    <label>상품명</label>
                                    <input
                                        type="text"
                                        name="name"
                                        value={formData.name}
                                        onChange={handleChange}
                                        placeholder="상품명을 입력하세요"
                                        required
                                    />
                                </div>

                                <div className="form-group">
                                    <label>판매가격</label>
                                    <input
                                        type="number"
                                        name="price"
                                        value={formData.price}
                                        onChange={handleChange}
                                        placeholder="0"
                                        required
                                    />
                                </div>

                                <div className="form-group">
                                    <label>카테고리</label>
                                    <select
                                        name="category"
                                        value={formData.category}
                                        onChange={handleChange}
                                        required
                                    >
                                        <option value="">카테고리 선택</option>
                                        <option value="상의">상의</option>
                                        <option value="하의">하의</option>
                                        <option value="악세사리">악세사리</option>
                                    </select>
                                </div>
                            </div>

                            {/* Right Column */}
                            <div className="right-column">
                                <div className="form-group">
                                    <label>상품 설명</label>
                                    <textarea
                                        name="description"
                                        value={formData.description}
                                        onChange={handleChange}
                                        placeholder="상품에 대한 자세한 설명을 입력하세요"
                                        rows="6"
                                    ></textarea>
                                </div>

                                <div className="form-group">
                                    <label>메인 이미지</label>
                                    <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                                        <input
                                            type="text"
                                            name="image"
                                            value={formData.image}
                                            onChange={handleChange}
                                            placeholder="이미지 URL"
                                            style={{ width: '100%', boxSizing: 'border-box' }}
                                        />
                                        <button
                                            type="button"
                                            onClick={() => {
                                                const cloudName = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME;
                                                const uploadPreset = import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET;

                                                if (!cloudName || !uploadPreset) {
                                                    alert('Cloudinary 설정이 필요합니다. client/.env 파일을 확인해주세요.');
                                                    return;
                                                }

                                                window.cloudinary.openUploadWidget({
                                                    cloudName: cloudName,
                                                    uploadPreset: uploadPreset,
                                                    sources: ['local', 'url'],
                                                    showAdvancedOptions: false,
                                                    cropping: true,
                                                    multiple: false,
                                                    defaultSource: "local",
                                                    styles: {
                                                        palette: {
                                                            window: "#FFFFFF",
                                                            windowBorder: "#90A0B3",
                                                            tabIcon: "#0078FF",
                                                            menuIcons: "#5A616A",
                                                            textDark: "#000000",
                                                            textLight: "#FFFFFF",
                                                            link: "#0078FF",
                                                            action: "#FF620C",
                                                            inactiveTabIcon: "#0E2F5A",
                                                            error: "#F44235",
                                                            inProgress: "#0078FF",
                                                            complete: "#20B832",
                                                            sourceBg: "#E4EBF1"
                                                        },
                                                        fonts: {
                                                            default: null,
                                                            "'Fira Sans', sans-serif": {
                                                                url: "https://fonts.googleapis.com/css?family=Fira+Sans",
                                                                active: true
                                                            }
                                                        }
                                                    }
                                                }, (error, result) => {
                                                    if (!error && result && result.event === "success") {
                                                        setFormData(prev => ({
                                                            ...prev,
                                                            image: result.info.secure_url
                                                        }));
                                                    }
                                                });
                                            }}
                                            style={{
                                                backgroundColor: '#f0f0f0',
                                                border: '1px solid #ccc',
                                                padding: '12px',
                                                cursor: 'pointer',
                                                borderRadius: '4px',
                                                width: '100%',
                                                textAlign: 'center',
                                                boxSizing: 'border-box'
                                            }}
                                        >
                                            이미지 업로드
                                        </button>
                                    </div>
                                    {formData.image && (
                                        <div className="image-preview">
                                            <img src={formData.image} alt="Preview" onError={(e) => e.target.style.display = 'none'} />
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>

                        <div className="form-actions">
                            <button type="submit" className="submit-btn">상품 등록</button>
                            <button type="button" onClick={() => navigate('/admin')} className="cancel-btn">취소</button>
                        </div>
                    </form>
                </div>
            </main>
        </div>
    );
};

export default ProductRegister;
