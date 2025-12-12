import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import './AdminDashboard.css';

const AdminDashboard = () => {
    const navigate = useNavigate();
    const [stats, setStats] = useState({
        totalOrders: 0,
        totalProducts: 0,
        totalUsers: 0,
        totalSales: 0
    });
    const [recentOrders, setRecentOrders] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const token = localStorage.getItem('token');
                const config = { headers: { Authorization: `Bearer ${token}` } };

                // Fetch all data in parallel
                const [ordersRes, productsRes, usersRes] = await Promise.all([
                    axios.get(`${import.meta.env.VITE_API_URL}/api/orders`, config),
                    axios.get(`${import.meta.env.VITE_API_URL}/api/products`, config), // Public or Protected depending on route? Usually public GET, but okay.
                    axios.get(`${import.meta.env.VITE_API_URL}/api/users`, config)
                ]);

                const orders = ordersRes.data;
                const products = productsRes.data.products || productsRes.data; // Handle pagination structure if exists
                const users = usersRes.data;

                // Calculate Stats
                const totalSales = orders.reduce((acc, order) => acc + (order.totalPrice || 0), 0);

                setStats({
                    totalOrders: orders.length,
                    totalProducts: Array.isArray(products) ? products.length : 0,
                    totalUsers: users.length,
                    totalSales: totalSales
                });

                // Get Recent Orders (Sort by date desc and take top 3)
                const sortedOrders = orders.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)).slice(0, 3);
                setRecentOrders(sortedOrders);

                setLoading(false);
            } catch (error) {
                console.error('Error fetching admin data:', error);
                setLoading(false);
            }
        };

        fetchData();
    }, []);

    if (loading) return <div className="admin-container"><div className="loading">Loading Dashboard...</div></div>;

    return (
        <div className="admin-container">
            <header className="admin-header">
                <div className="logo-section">
                    <h1 className="logo">CIDER</h1>
                    <span className="badge">ADMIN</span>
                </div>
                <button className="back-to-shop" onClick={() => navigate('/')}>쇼핑몰로 돌아가기</button>
            </header>

            <main className="admin-content">
                <div className="page-header">
                    <h2>관리자 대시보드</h2>
                    <p>CIDER 쇼핑몰 관리 시스템에 오신 것을 환영합니다.</p>
                </div>

                {/* Stats Cards */}
                <div className="stats-grid">
                    <div className="stat-card">
                        <div className="stat-info">
                            <span className="stat-title">총 주문</span>
                            <div className="stat-value">{stats.totalOrders.toLocaleString()}</div>
                            <div className="stat-change positive">+12% from last month</div>
                        </div>
                        <div className="stat-icon">🛒</div>
                    </div>
                    <div className="stat-card">
                        <div className="stat-info">
                            <span className="stat-title">총 상품</span>
                            <div className="stat-value">{stats.totalProducts.toLocaleString()}</div>
                            <div className="stat-change positive">+3% from last month</div>
                        </div>
                        <div className="stat-icon">📦</div>
                    </div>
                    <div className="stat-card">
                        <div className="stat-info">
                            <span className="stat-title">총 고객</span>
                            <div className="stat-value">{stats.totalUsers.toLocaleString()}</div>
                            <div className="stat-change positive">+8% from last month</div>
                        </div>
                        <div className="stat-icon">👥</div>
                    </div>
                    <div className="stat-card">
                        <div className="stat-info">
                            <span className="stat-title">총 매출</span>
                            <div className="stat-value">₩{stats.totalSales.toLocaleString()}</div>
                            <div className="stat-change positive">+15% from last month</div>
                        </div>
                        <div className="stat-icon">📈</div>
                    </div>
                </div>

                <div className="dashboard-columns">
                    {/* Quick Actions */}
                    <section className="quick-actions-section">
                        <h3>빠른 작업</h3>
                        <div className="action-list">
                            <button className="action-btn primary" onClick={() => navigate('/admin/products/new')}>
                                <span className="plus">+</span> 새 상품 등록
                            </button>
                            <button className="action-btn" onClick={() => navigate('/orders')}>
                                <span>👁️</span> 주문 관리
                            </button>
                            <button className="action-btn">
                                <span>📊</span> 매출 분석
                            </button>
                            <button className="action-btn" onClick={() => navigate('/admin/users')}>
                                <span>👥</span> 고객 관리
                            </button>
                        </div>
                    </section>

                    {/* Recent Orders */}
                    <section className="recent-orders-section">
                        <div className="section-header">
                            <h3>최근 주문</h3>
                            <button className="view-all" onClick={() => navigate('/orders')}>전체보기</button>
                        </div>
                        <div className="order-list">
                            {recentOrders.length === 0 ? (
                                <p style={{ padding: '20px', color: '#888' }}>주문 내역이 없습니다.</p>
                            ) : (
                                recentOrders.map(order => (
                                    <div key={order._id} className="order-item">
                                        <div className="order-info">
                                            <span className="order-id">{order._id.substring(0, 10)}...</span>
                                            <span className="customer-name">{order.user ? order.user.name : 'Unknown'}</span>
                                            <span className="order-date">{new Date(order.createdAt).toLocaleDateString()}</span>
                                        </div>
                                        <div className="order-meta">
                                            <span className={`status ${order.isPaid ? 'shipping' : 'processing'}`}>
                                                {order.status || (order.isPaid ? '결제완료' : '처리중')}
                                            </span>
                                            <span className="amount">₩{order.totalPrice.toLocaleString()}</span>
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>
                    </section>
                </div>

                {/* Bottom Management Cards */}
                <div className="management-cards">
                    <div className="mgmt-card" onClick={() => navigate('/admin/products')} style={{ cursor: 'pointer' }}>
                        <div className="mgmt-icon-large">📦</div>
                        <h3>상품 관리</h3>
                        <p>상품 등록, 수정, 삭제 및 재고 관리</p>
                    </div>
                    <div className="mgmt-card" onClick={() => navigate('/orders')} style={{ cursor: 'pointer' }}>
                        <div className="mgmt-icon-large">🛒</div>
                        <h3>주문 관리</h3>
                        <p>주문 조회, 상태 변경 및 배송 관리</p>
                    </div>
                </div>

            </main>
        </div>
    );
};

export default AdminDashboard;
