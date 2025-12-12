import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import axios from 'axios';
import Layout from '../components/Layout';
import './OrderSuccessPage.css';

const OrderSuccessPage = () => {
    const { id } = useParams();
    const [order, setOrder] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchOrder = async () => {
            const token = localStorage.getItem('token');
            try {
                const config = { headers: { Authorization: `Bearer ${token}` } };
                const response = await axios.get(`${import.meta.env.VITE_API_URL}/api/orders/${id}`, config);
                setOrder(response.data);
                setLoading(false);
            } catch (error) {
                console.error('Error fetching order:', error);
                setLoading(false);
            }
        };

        if (id) fetchOrder();
    }, [id]);

    if (loading) return <Layout><div className="loading">주문 정보를 불러오는 중...</div></Layout>;
    if (!order) return <Layout><div className="error">주문 정보를 찾을 수 없습니다.</div></Layout>;

    return (
        <Layout>
            <div className="order-success-container">
                <div className="success-content new-design">

                    {/* 1. 주문 정보 */}
                    <div className="section-container">
                        <div className="section-header">
                            <h2>📄 주문 정보</h2>
                        </div>
                        <div className="order-info-grid">
                            <div className="info-col">
                                <span className="label">주문 번호</span>
                                <span className="value strong">{order._id}</span>
                            </div>
                            <div className="info-col text-right">
                                <span className="label">주문 날짜</span>
                                <span className="value">{new Date(order.createdAt).toLocaleDateString()}</span>
                            </div>
                        </div>

                        <div className="section-subheader">주문 상품</div>
                        <div className="product-list">
                            {order.orderItems.map(item => (
                                <div key={item._id} className="product-item">
                                    <img src={item.image} alt={item.name} className="product-thumb" />
                                    <div className="product-details">
                                        <p className="product-name">{item.name}</p>
                                        <p className="product-qty">수량: {item.qty}</p>
                                        <p className="product-price">₩{(item.price * item.qty).toLocaleString()}</p>
                                    </div>
                                </div>
                            ))}
                        </div>

                        <div className="order-total-row">
                            <span>총 결제 금액</span>
                            <span className="total-amount">₩{order.totalPrice.toLocaleString()}</span>
                        </div>
                    </div>

                    {/* 2. 배송 정보 */}
                    <div className="section-container">
                        <div className="section-header">
                            <h2>📦 배송 정보</h2>
                        </div>
                        <div className="shipping-info-box">
                            <div className="shipping-row">
                                <div className="shipping-icon">🚚</div>
                                <div className="shipping-content">
                                    <strong>예상 배송일</strong>
                                    <p className="highlight-text">
                                        {new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toLocaleDateString()} - {new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toLocaleDateString()}
                                    </p>
                                </div>
                            </div>
                            <hr className="divider" />
                            <div className="shipping-row">
                                <div className="shipping-content no-icon">
                                    <strong>배송 주소</strong>
                                    <p>{order.shippingAddress.name}</p>
                                    <p>{order.shippingAddress.address}</p>
                                    <p>{order.shippingAddress.city}, {order.shippingAddress.postalCode}</p>
                                    <p>{order.shippingAddress.country}</p>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* 3. 다음 단계 */}
                    <div className="section-container">
                        <div className="section-header">
                            <h2>📋 다음 단계</h2>
                        </div>
                        <div className="next-steps">
                            <div className="step-item">
                                <div className="step-circle">1</div>
                                <div className="step-text">
                                    <strong>주문 확인 이메일</strong>
                                    <p>주문 세부 정보가 포함된 확인 이메일을 받으실 수 있습니다.</p>
                                </div>
                            </div>
                            <div className="step-item">
                                <div className="step-circle">2</div>
                                <div className="step-text">
                                    <strong>주문 처리</strong>
                                    <p>1-2 영업일 내에 주문을 처리하고 포장합니다.</p>
                                </div>
                            </div>
                            <div className="step-item">
                                <div className="step-circle">3</div>
                                <div className="step-text">
                                    <strong>배송 시작</strong>
                                    <p>배송이 시작되면 추적 번호를 이메일로 보내드립니다.</p>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Buttons */}
                    <div className="action-buttons">
                        {/* Assuming /orders exists or will exist later. Standard route convention. */}
                        <Link to="/orders" className="btn btn-black">주문 목록 보기</Link>
                        <Link to="/" className="btn btn-white">계속 쇼핑하기</Link>
                    </div>

                    {/* Contact Info */}
                    <div className="contact-info-footer">
                        <h3>문의사항이 있으신가요?</h3>
                        <div className="contact-methods">
                            <div className="contact-method">
                                <span className="icon">📧</span>
                                <div className="contact-text">
                                    <span className="label">이메일</span>
                                    <span className="value">google@gmail.com</span>
                                </div>
                            </div>
                            <div className="contact-method">
                                <span className="icon">📞</span>
                                <div className="contact-text">
                                    <span className="label">전화</span>
                                    <span className="value">010-1111-2222</span>
                                </div>
                            </div>
                        </div>
                    </div>

                </div>
            </div>
        </Layout>
    );
};

export default OrderSuccessPage;
