import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import Layout from '../components/Layout';
import './CartPage.css';

const CartPage = () => {
    const navigate = useNavigate();
    const [cartItems, setCartItems] = useState([]);
    const [loading, setLoading] = useState(true);
    const [total, setTotal] = useState(0);

    const fetchCart = async () => {
        const token = localStorage.getItem('token');
        if (!token) {
            alert('로그인이 필요합니다.');
            navigate('/login');
            return;
        }

        try {
            const config = {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            };
            const response = await axios.get(`${import.meta.env.VITE_API_URL}/api/cart`, config);
            setCartItems(response.data.items || []);
            calculateTotal(response.data.items || []);
            setLoading(false);
        } catch (error) {
            console.error('Error fetching cart:', error);
            setLoading(false);
        }
    };

    const calculateTotal = (items) => {
        const sum = items.reduce((acc, item) => {
            return acc + (item.product?.price || 0) * item.quantity;
        }, 0);
        setTotal(sum);
    };

    useEffect(() => {
        fetchCart();
    }, []);

    const handleRemoveItem = async (itemId) => {
        if (!window.confirm('장바구니에서 상품을 삭제하시겠습니까?')) return;

        const token = localStorage.getItem('token');
        try {
            const config = { headers: { Authorization: `Bearer ${token}` } };
            const response = await axios.delete(`${import.meta.env.VITE_API_URL}/api/cart/${itemId}`, config);
            setCartItems(response.data.items || []);
            calculateTotal(response.data.items || []);
            // Force reload to update navbar badge
            window.location.reload();
        } catch (error) {
            console.error('Error removing item:', error);
            alert('삭제에 실패했습니다.');
        }
    };

    const handleQuantityChange = async (itemId, newQuantity) => {
        if (newQuantity < 1) return;

        const token = localStorage.getItem('token');
        try {
            const config = { headers: { Authorization: `Bearer ${token}` } };
            const response = await axios.put(`${import.meta.env.VITE_API_URL}/api/cart/${itemId}`, { quantity: newQuantity }, config);
            setCartItems(response.data.items || []);
            calculateTotal(response.data.items || []);
            // Simple way to ensure navbar syncs eventually, though ideally we use context
        } catch (error) {
            console.error('Error updating quantity:', error);
        }
    };

    if (loading) return <Layout><div className="loading">Loading cart...</div></Layout>;

    return (
        <Layout>
            <div className="cart-page">
                <h1 className="cart-title">Your Shopping Bag ({cartItems.length})</h1>

                {cartItems.length === 0 ? (
                    <div className="empty-cart">
                        <p>Your bag is empty.</p>
                        <button onClick={() => navigate('/')} className="continue-shopping">START SHOPPING</button>
                    </div>
                ) : (
                    <div className="cart-content">
                        <div className="cart-items-list">
                            {cartItems.map((item) => (
                                <div key={item._id} className="cart-item">
                                    <div className="item-image">
                                        <img src={item.product?.image || 'https://via.placeholder.com/150'} alt={item.product?.name} />
                                    </div>
                                    <div className="item-details">
                                        <div className="item-info-top">
                                            <h3>{item.product?.name}</h3>
                                            <button className="remove-btn" onClick={() => handleRemoveItem(item._id)}>×</button>
                                        </div>
                                        <p className="item-price">${item.product?.price}</p>
                                        <div className="item-options">
                                            <span>Size: {item.size}</span>
                                            <span style={{ marginLeft: '10px' }}>Color: {item.color}</span>
                                        </div>
                                        <div className="item-quantity-control">
                                            <button onClick={() => handleQuantityChange(item._id, item.quantity - 1)}>-</button>
                                            <span>{item.quantity}</span>
                                            <button onClick={() => handleQuantityChange(item._id, item.quantity + 1)}>+</button>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>

                        <div className="cart-summary">
                            <h2>Order Summary</h2>
                            <div className="summary-row">
                                <span>Subtotal</span>
                                <span>${total.toFixed(2)}</span>
                            </div>
                            <div className="summary-row">
                                <span>Shipping</span>
                                <span>$0.00</span>
                            </div>
                            <div className="summary-row total">
                                <span>Total</span>
                                <span>${total.toFixed(2)}</span>
                            </div>
                            <button className="checkout-btn" onClick={() => navigate('/checkout')}>CHECKOUT</button>
                        </div>
                    </div>
                )}
            </div>
        </Layout>
    );
};

export default CartPage;
