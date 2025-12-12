import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import Layout from '../components/Layout';
import ProductCard from '../components/home/ProductCard';
import './ProductDetail.css';

const ProductDetail = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [product, setProduct] = useState(null);
    const [relatedProducts, setRelatedProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedSize, setSelectedSize] = useState('M');
    const [selectedColor, setSelectedColor] = useState('black');
    const [quantity, setQuantity] = useState(1);
    const [activeTab, setActiveTab] = useState('description');

    useEffect(() => {
        const fetchData = async () => {
            try {
                // Fetch product detail
                const productRes = await axios.get(`${import.meta.env.VITE_API_URL}/api/products/${id}`);
                setProduct(productRes.data);

                // Fetch related products (using all products for now, normally would filter by category)
                const relatedRes = await axios.get(`${import.meta.env.VITE_API_URL}/api/products?limit=4`);
                const related = relatedRes.data.products || relatedRes.data;
                setRelatedProducts(related.filter(p => p._id !== id).slice(0, 4));

                setLoading(false);
            } catch (error) {
                console.error('Error fetching data:', error);
                setLoading(false);
            }
        };
        fetchData();
        window.scrollTo(0, 0);
    }, [id]);

    const handleAddToCart = async () => {
        const token = localStorage.getItem('token');
        if (!token) {
            alert('로그인이 필요한 서비스입니다.');
            navigate('/login');
            return;
        }

        try {
            const config = {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            };

            await axios.post(`${import.meta.env.VITE_API_URL}/api/cart`, {
                productId: product._id,
                quantity,
                size: selectedSize,
                color: selectedColor
            }, config);

            alert('장바구니에 상품이 담겼습니다.');
            // Optional: trigger cart update in Navbar (would need context or page reload)
            window.location.reload(); // Simple way to update Navbar cart count
        } catch (error) {
            console.error('Error adding to cart:', error);
            const errMsg = error.response?.data?.message || error.message;
            alert(`장바구니 담기에 실패했습니다: ${errMsg}`);
        }
    };

    if (loading) return <div className="loading-screen">Loading...</div>;
    if (!product) return <div className="error-screen">Product not found</div>;

    return (
        <Layout>
            <div className="product-detail-container">
                {/* Header Actions */}
                <div className="detail-header">
                    <button onClick={() => navigate(-1)} className="icon-btn back-btn">←</button>
                    <h1 className="header-title">{product.name}</h1>
                    <div className="header-actions">
                        <button className="icon-btn">🔗</button>
                        <button className="icon-btn">♡</button>
                    </div>
                </div>

                <div className="detail-content">
                    {/* Left: Image Gallery */}
                    <div className="image-gallery">
                        <div className="main-image-wrapper">
                            <img src={product.image} alt={product.name} className="main-image" />
                        </div>
                        <div className="thumbnail-list">
                            {[1, 2, 3, 4].map((_, idx) => (
                                <div key={idx} className={`thumbnail ${idx === 0 ? 'active' : ''}`}>
                                    <img src={product.image} alt={`Thumbnail ${idx}`} />
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Right: Product Info */}
                    <div className="product-info-panel">
                        <div className="badges">
                            <span className="badge new">NEW</span>
                            <span className="badge sale">SALE</span>
                        </div>

                        <h2 className="product-title-large">{product.name}</h2>

                        <div className="rating-row">
                            <span className="stars">★★★★★</span>
                            <span className="review-count">4.8 (124 reviews)</span>
                        </div>

                        <div className="price-row">
                            <span className="current-price">${product.price}</span>
                            <span className="original-price">${Math.round(product.price * 1.2)}</span>
                            <span className="discount-tag">20% OFF</span>
                        </div>

                        {/* Size Selector */}
                        <div className="selector-section">
                            <div className="section-label">Size</div>
                            <div className="size-options">
                                {['XS', 'S', 'M', 'L', 'XL'].map(size => (
                                    <button
                                        key={size}
                                        className={`size-btn ${selectedSize === size ? 'selected' : ''}`}
                                        onClick={() => setSelectedSize(size)}
                                    >
                                        {size}
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* Color Selector */}
                        <div className="selector-section">
                            <div className="section-label">Color: <span className="selected-value">{selectedColor}</span></div>
                            <div className="color-options">
                                {['black', 'navy', 'lightblue'].map(color => (
                                    <button
                                        key={color}
                                        className={`color-btn ${color} ${selectedColor === color ? 'selected' : ''}`}
                                        onClick={() => setSelectedColor(color)}
                                        style={{ backgroundColor: color === 'lightblue' ? '#87CEEB' : color }}
                                    />
                                ))}
                            </div>
                        </div>

                        {/* Quantity */}
                        <div className="quantity-section">
                            <div className="section-label">Quantity</div>
                            <div className="quantity-controls">
                                <div className="qty-wrapper">
                                    <button onClick={() => setQuantity(Math.max(1, quantity - 1))}>-</button>
                                    <span>{quantity}</span>
                                    <button onClick={() => setQuantity(quantity + 1)}>+</button>
                                </div>
                                <span className="stock-msg">Only 5 left in stock</span>
                            </div>
                        </div>

                        {/* Actions */}
                        <div className="action-buttons">
                            <button className="add-to-bag-btn" onClick={handleAddToCart}>
                                <span>🛍️</span> ADD TO BAG - ${(product.price * quantity).toFixed(2)}
                            </button>
                            <button className="wishlist-btn">
                                ♡ ADD TO WISHLIST
                            </button>
                        </div>

                        {/* Services */}
                        <div className="service-icons">
                            <div className="service-item">
                                <span className="icon">🚚</span>
                                <div className="text">
                                    <strong>Free Shipping</strong>
                                    <span>On orders over $100</span>
                                </div>
                            </div>
                            <div className="service-item">
                                <span className="icon">↺</span>
                                <div className="text">
                                    <strong>Easy Returns</strong>
                                    <span>30-day return policy</span>
                                </div>
                            </div>
                            <div className="service-item">
                                <span className="icon">🛡️</span>
                                <div className="text">
                                    <strong>Secure Payment</strong>
                                    <span>SSL encrypted</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Bottom Tabs */}
                <div className="detail-tabs-section">
                    <div className="tabs-header">
                        {['Description', 'Reviews (124)', 'Shipping & Returns'].map(tab => {
                            const tabKey = tab.split(' ')[0].toLowerCase();
                            return (
                                <button
                                    key={tabKey}
                                    className={`tab-btn ${activeTab === tabKey ? 'active' : ''}`}
                                    onClick={() => setActiveTab(tabKey)}
                                >
                                    {tab}
                                </button>
                            )
                        })}
                    </div>
                    <div className="tab-content">
                        {activeTab === 'description' && (
                            <div className="description-content">
                                <p className="main-desc">{product.description || "A timeless vintage denim jacket that adds effortless cool to any outfit. Made from premium cotton denim with a relaxed fit and classic styling details."}</p>

                                <h4>Features:</h4>
                                <ul className="feature-list">
                                    <li>Premium quality materials</li>
                                    <li>Comfortable fit</li>
                                    <li>Easy care instructions</li>
                                    <li>Sustainable production</li>
                                </ul>
                            </div>
                        )}
                        {activeTab === 'reviews' && <div>Reviews content placeholder</div>}
                        {activeTab === 'shipping' && <div>Shipping info placeholder</div>}
                    </div>
                </div>

                {/* Related Products */}
                <div className="related-section">
                    <h3>You might also like</h3>
                    <div className="related-grid">
                        {relatedProducts.map(p => (
                            <ProductCard key={p._id} product={p} />
                        ))}
                    </div>
                </div>
            </div>
        </Layout>
    );
};

export default ProductDetail;
