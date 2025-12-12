import React from 'react';
import { Link } from 'react-router-dom';
import Layout from '../components/Layout';
import './OrderSuccessPage.css'; // Reuse styles for consistency

const OrderFailurePage = () => {
    return (
        <Layout>
            <div className="order-success-container" style={{ justifyContent: 'center' }}>
                <div className="success-content" style={{ maxWidth: '600px', textAlign: 'center' }}>
                    <div className="success-message" style={{ margin: '0 auto' }}>
                        <h1 style={{ color: '#e03131' }}>주문 실패</h1>
                        <p>결제 처리 중 문제가 발생했습니다. 다시 시도하거나 다른 결제 수단을 이용해 주세요.</p>

                        <div style={{ marginTop: '20px' }}>
                            <Link to="/checkout" className="track-order-btn" style={{ backgroundColor: '#e7f5ff', color: '#1864ab', fontWeight: 'bold', marginRight: '10px', border: '1px solid #d0ebff' }}>다시 시도하기</Link>
                            <Link to="/" className="track-order-btn" style={{ backgroundColor: '#fff', color: '#212529', border: '1px solid #ddd' }}>홈으로 돌아가기</Link>
                        </div>
                    </div>
                </div>
            </div>
        </Layout>
    );
};

export default OrderFailurePage;
