import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { Link, useNavigate } from 'react-router-dom';
import Layout from '../components/Layout';
import './MyOrdersPage.css';

const MyOrdersPage = () => {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState('전체');
    const navigate = useNavigate();

    const tabs = ['전체', '처리중', '배송중', '완료'];

    useEffect(() => {
        const fetchOrders = async () => {
            const token = localStorage.getItem('token');
            if (!token) {
                // Handle not logged in
                return;
            }

            // Check if user is admin
            let isAdmin = false;
            try {
                const userStr = localStorage.getItem('user');
                if (userStr) {
                    const user = JSON.parse(userStr);
                    isAdmin = user.user_type === 'admin';
                }
            } catch (e) {
                console.error('Failed to parse user', e);
            }

            try {
                const config = { headers: { Authorization: `Bearer ${token}` } };
                // Admins fetch all orders, regular users fetch only their orders
                const endpoint = isAdmin
                    ? `${import.meta.env.VITE_API_URL}/api/orders`
                    : `${import.meta.env.VITE_API_URL}/api/orders/myorders`;
                const response = await axios.get(endpoint, config);
                // Sort by date desc
                const sortedOrders = response.data.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
                setOrders(sortedOrders);
                setLoading(false);
            } catch (error) {
                console.error('Error fetching orders:', error);
                if (error.response && error.response.status === 401) {
                    alert('세션이 만료되었습니다. 다시 로그인해주세요.');
                    localStorage.removeItem('token');
                    navigate('/'); // Or to login page if it exists
                }
                setLoading(false);
            }
        };

        fetchOrders();
    }, [navigate]);

    const handleStatusChange = async (id, newStatus) => {
        try {
            const token = localStorage.getItem('token');
            const config = { headers: { Authorization: `Bearer ${token}` } };
            await axios.put(`${import.meta.env.VITE_API_URL}/api/orders/${id}/status`, { status: newStatus }, config);

            // Update local state
            setOrders(orders.map(order =>
                order._id === id ? { ...order, status: newStatus, isDelivered: newStatus === '배송완료' } : order
            ));
            alert('주문 상태가 변경되었습니다.');
        } catch (error) {
            console.error('Error updating status:', error);
            alert('상태 변경에 실패했습니다.');
        }
    };

    // Filter Logic
    const filteredOrders = orders.filter(order => {
        const status = order.status || '처리중';
        if (activeTab === '전체') return true;
        if (activeTab === '처리중') return ['주문확인', '상품준비중', '처리중'].includes(status);
        if (activeTab === '배송중') return ['배송시작', '배송중'].includes(status);
        if (activeTab === '완료') return ['배송완료', '완료'].includes(status) || order.isDelivered;
        return false;
    });

    // Helper to get counts
    const getOrderCount = (tab) => {
        if (tab === '전체') return orders.length;
        return orders.filter(order => {
            const status = order.status || '처리중';
            if (tab === '처리중') return ['주문확인', '상품준비중', '처리중'].includes(status);
            if (tab === '배송중') return ['배송시작', '배송중'].includes(status);
            if (tab === '완료') return ['배송완료', '완료'].includes(status) || order.isDelivered;
            return false;
        }).length;
    };

    if (loading) return <Layout><div className="loading">주문 목록을 불러오는 중...</div></Layout>;

    return (
        <Layout>
            <div className="my-orders-container">
                <div className="page-header">
                    <h2>주문 관리</h2>
                </div>

                {/* Filter / Search Bar like image */}
                <div className="filter-bar">
                    <input type="text" placeholder="주문번호 또는 상품명으로 검색.." className="search-input" />
                    <button className="filter-btn">필터</button>
                </div>

                {/* Tabs */}
                <div className="tabs-container">
                    {tabs.map(tab => (
                        <button
                            key={tab}
                            className={`tab-btn ${activeTab === tab ? 'active' : ''}`}
                            onClick={() => setActiveTab(tab)}
                        >
                            {tab}
                            <span className="count-badge" style={{ marginLeft: '8px', opacity: 0.7 }}>{getOrderCount(tab)}</span>
                        </button>
                    ))}
                </div>

                {/* Orders List */}
                <div className="orders-list">
                    {filteredOrders.length === 0 ? (
                        <div className="no-orders">주문 내역이 없습니다.</div>
                    ) : (
                        filteredOrders.map(order => (
                            <div key={order._id} className="order-card">
                                {/* Header: Order ID & Customer Info */}
                                <div className="card-header">
                                    <div className="order-id-date">
                                        <div className="order-id">{order._id}</div>
                                        <div className="customer-info-header">
                                            <span className="customer-name">{order.user?.name || order.shippingAddress?.name || '고객'}</span>
                                            <span className="customer-email"> • {order.user?.email || 'N/A'}</span>
                                        </div>
                                        <div className="order-date">{new Date(order.createdAt).toLocaleDateString('ko-KR', { year: 'numeric', month: 'long', day: 'numeric' })}</div>
                                    </div>
                                    <div className="order-actions-top">
                                        <span className={`status-badge ${['배송완료', '완료'].includes(order.status) ? 'completed' : 'processing'}`}>
                                            {order.status || (order.isDelivered ? '배송완료' : '주문확인')}
                                        </span>
                                        <span className="order-price">₩{order.totalPrice.toLocaleString()}</span>
                                        <Link to={`/order/success/${order._id}`} className="view-detail-btn">👁️ 상세보기</Link>
                                    </div>
                                </div>

                                <div className="card-body">
                                    {/* Left: Customer Info (Simulated from User) */}
                                    <div className="info-column">
                                        <h4>고객 정보</h4>
                                        <p>{order.shippingAddress.name}</p>
                                        <p>{order.user ? order.user.email : 'email@example.com'}</p>
                                    </div>

                                    {/* Middle: Order Items */}
                                    <div className="info-column wide">
                                        <h4>주문 상품</h4>
                                        <div className="mini-item-list">
                                            {order.orderItems.map(item => (
                                                <div key={item._id} className="mini-item">
                                                    <span>{item.name}</span>
                                                    <span className="qty-badge">{item.qty}개</span>
                                                </div>
                                            ))}
                                        </div>
                                    </div>

                                    {/* Right: Shipping Address */}
                                    <div className="info-column">
                                        <h4>배송 주소</h4>
                                        <p>{order.shippingAddress.address}</p>
                                        <p>{order.shippingAddress.city}</p>
                                        <p>{order.shippingAddress.postalCode}</p>
                                    </div>
                                </div>

                                {/* Footer: Actions */}
                                <div className="card-footer">
                                    <select
                                        className="status-dropdown"
                                        value={order.status || '주문확인'}
                                        onChange={(e) => handleStatusChange(order._id, e.target.value)}
                                        style={{ marginRight: '10px', padding: '8px', borderRadius: '4px', border: '1px solid #ddd' }}
                                    >
                                        <option value="주문확인">주문확인</option>
                                        <option value="상품준비중">상품준비중</option>
                                        <option value="배송시작">배송시작</option>
                                        <option value="배송중">배송중</option>
                                        <option value="배송완료">배송완료</option>
                                    </select>
                                    <button className="action-btn primary">배송 조회</button>
                                    {['주문확인', '상품준비중', '처리중'].includes(order.status || '주문확인') && (
                                        <button className="action-btn secondary">주문 취소</button>
                                    )}
                                </div>
                            </div>
                        ))
                    )}
                </div>
            </div>
        </Layout>
    );
};

export default MyOrdersPage;
