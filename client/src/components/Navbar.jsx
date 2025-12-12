import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import './Navbar.css';

const Navbar = ({ user, onLogout }) => {
    const navigate = useNavigate();
    const [cartCount, setCartCount] = useState(0);

    // Fetch cart count when user logs in or component mounts
    useEffect(() => {
        if (user) {
            const fetchCartCount = async () => {
                try {
                    const token = localStorage.getItem('token');
                    if (!token) return;

                    const config = {
                        headers: {
                            Authorization: `Bearer ${token}`
                        }
                    };
                    const response = await axios.get(`${import.meta.env.VITE_API_URL}/api/cart`, config);
                    const items = response.data.items || [];
                    const count = items.reduce((acc, item) => acc + item.quantity, 0);
                    setCartCount(count);
                } catch (error) {
                    console.error('Error fetching cart:', error);
                }
            };
            fetchCartCount();
        } else {
            setCartCount(0);
        }
    }, [user]);

    const [showDropdown, setShowDropdown] = useState(false);

    // Close dropdown when clicking outside
    useEffect(() => {
        const handleClickOutside = (event) => {
            if (!event.target.closest('.user-menu')) {
                setShowDropdown(false);
            }
        };
        document.addEventListener('click', handleClickOutside);
        return () => document.removeEventListener('click', handleClickOutside);
    }, []);

    return (
        <nav className="navbar">
            <div className="navbar-left">
                <Link to="/" className="logo">CIDER</Link>
                <div className="nav-links">
                    <a href="#" className="nav-link" onClick={(e) => e.preventDefault()}>CLOTHING</a>
                    <a href="#" className="nav-link" onClick={(e) => e.preventDefault()}>ACCESSORIES</a>
                    <a href="#" className="nav-link" style={{ color: '#ff4444' }} onClick={(e) => e.preventDefault()}>SALE</a>
                </div>
            </div>

            <div className="navbar-center">
                <div className="search-bar">
                    <span className="search-icon">🔍</span>
                    <input type="text" placeholder="Search for items..." className="search-input" />
                </div>
            </div>

            <div className="navbar-right">
                <button className="nav-icon-btn">♡</button>

                {user ? (
                    <div className="user-menu">
                        <button
                            className="welcome-btn"
                            onClick={() => setShowDropdown(!showDropdown)}
                        >
                            {user.name}님 환영합니다 ▼
                        </button>
                        {showDropdown && (
                            <div className="dropdown-menu">
                                {user.user_type === 'admin' && (
                                    <Link to="/admin" className="dropdown-item">ADMIN</Link>
                                )}
                                <Link to="/orders" className="dropdown-item">내 주문 목록</Link>
                                <button onClick={onLogout} className="dropdown-item logout-link">로그아웃</button>
                            </div>
                        )}
                    </div>
                ) : (
                    <div className="auth-buttons" style={{ display: 'flex', gap: '10px' }}>
                        <Link to="/login" className="login-btn">Log In</Link>
                        <Link to="/register" className="login-btn" style={{ backgroundColor: 'white', color: 'black', border: '1px solid black' }}>Sign Up</Link>
                    </div>
                )}

                <div className="cart-icon-wrapper" onClick={() => navigate('/cart')}>
                    <button className="nav-icon-btn">🛒</button>
                    {cartCount > 0 && <span className="cart-badge">{cartCount}</span>}
                </div>
            </div>
        </nav >
    );
};

export default Navbar;
