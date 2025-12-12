import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import Layout from '../components/Layout';
import './OrderPage.css';

const OrderPage = () => {
    const navigate = useNavigate();
    const [cartItems, setCartItems] = useState([]);
    const [loading, setLoading] = useState(true);
    const [shippingMethod, setShippingMethod] = useState('Standard');
    const [paymentMethod, setPaymentMethod] = useState('CreditCard');

    // Form State
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        phone: '',
        address: '',
        city: '',
        state: '',
        zipCode: ''
    });

    // Costs
    const [itemsPrice, setItemsPrice] = useState(0);
    const [shippingPrice, setShippingPrice] = useState(0);
    const [taxPrice, setTaxPrice] = useState(0);
    const [totalPrice, setTotalPrice] = useState(0);

    // Fetch Cart Data
    useEffect(() => {
        const fetchCart = async () => {
            const token = localStorage.getItem('token');
            if (!token) {
                navigate('/login');
                return;
            }

            try {
                const config = { headers: { Authorization: `Bearer ${token}` } };
                const response = await axios.get(`${import.meta.env.VITE_API_URL}/api/cart`, config);
                const items = response.data.items || [];
                setCartItems(items);

                // Calculate Items Price
                const iPrice = items.reduce((acc, item) => acc + (item.product?.price || 0) * item.quantity, 0);
                setItemsPrice(iPrice);

                setLoading(false);
            } catch (error) {
                console.error('Error fetching cart:', error);
                setLoading(false);
            }
        };

        fetchCart();
    }, [navigate]);

    // Initialize PortOne
    useEffect(() => {
        if (window.IMP) {
            window.IMP.init('imp51850484');
        }
    }, []);

    // Recalculate Total when shipping or items change
    useEffect(() => {
        let sPrice = 0;
        // Standard is free
        if (shippingMethod === 'Standard') sPrice = 0;

        setShippingPrice(sPrice);

        const tPrice = Number(itemsPrice * 0.1); // 10% tax dummy
        setTaxPrice(tPrice);

        setTotalPrice(itemsPrice + sPrice + tPrice);
    }, [itemsPrice, shippingMethod]);

    const handleInputChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const validateForm = () => {
        const required = ['name', 'email', 'phone', 'address', 'city', 'state', 'zipCode'];
        for (const field of required) {
            if (!formData[field]) {
                alert('모든 배송 정보를 입력해주세요.');
                return false;
            }
        }
        return true;
    };

    const requestPay = () => {
        if (!validateForm()) return;

        if (!window.IMP) {
            alert('결제 모듈이 로드되지 않았습니다.');
            return;
        }

        // PG Mapping
        let pg = 'html5_inicis'; // Default
        let pay_method = 'card';

        switch (paymentMethod) {
            case 'Included':
                pg = 'html5_inicis';
                pay_method = 'card';
                break;
            case 'BankTransfer':
                pg = 'html5_inicis';
                pay_method = 'trans';
                break;
            case 'KakaoPay':
                pg = 'kakaopay';
                pay_method = 'card'; // KakaoPay uses card or money, simplified here
                break;
            case 'NaverPay':
                pg = 'html5_inicis';
                pay_method = 'card';
                break;
            default:
                pg = 'html5_inicis';
                pay_method = 'card';
        }

        const data = {
            pg,
            pay_method,
            merchant_uid: `mid_${new Date().getTime()}`,
            name: cartItems[0]?.product?.name + (cartItems.length > 1 ? ` 외 ${cartItems.length - 1}건` : ''),
            amount: totalPrice, // Use integer in production, PortOne handles it
            buyer_email: formData.email,
            buyer_name: formData.name,
            buyer_tel: formData.phone,
            buyer_addr: `${formData.address} ${formData.city} ${formData.state}`,
            buyer_postcode: formData.zipCode
        };

        window.IMP.request_pay(data, async (rsp) => {
            if (rsp.success) {
                // Payment success, create order
                await createOrder(rsp);
            } else {
                alert(`결제 실패: ${rsp.error_msg}`);
                navigate('/order/failure');
            }
        });
    };

    const createOrder = async (paymentResult) => {
        const token = localStorage.getItem('token');
        try {
            const config = { headers: { Authorization: `Bearer ${token}` } };

            const orderData = {
                orderItems: cartItems.map(item => ({
                    product: item.product._id,
                    name: item.product.name,
                    image: item.product.image,
                    price: item.product.price,
                    qty: item.quantity,
                    size: item.size,
                    color: item.color
                })),
                shippingAddress: {
                    name: formData.name,
                    address: formData.address,
                    city: formData.city,
                    postalCode: formData.zipCode,
                    country: 'Korea'
                },
                paymentMethod,
                paymentResult: {
                    id: paymentResult.imp_uid,
                    status: paymentResult.status,
                    update_time: String(Date.now()),
                    email_address: paymentResult.buyer_email
                },
                itemsPrice,
                shippingPrice,
                taxPrice,
                totalPrice,
                isPaid: true,
                paidAt: Date.now()
            };

            const response = await axios.post(`${import.meta.env.VITE_API_URL}/api/orders`, orderData, config);

            if (response.status === 201) {
                await axios.delete(`${import.meta.env.VITE_API_URL}/api/cart`, config);
                // alert('결제가 완료되었습니다!'); // Replaced with redirect
                navigate(`/order/success/${response.data._id}`);
            }
        } catch (error) {
            console.error('Order creation failed:', error);
            alert('주문 생성에 실패했습니다. 관리자에게 문의하세요.');
            navigate('/order/failure');
        }
    };

    const handlePlaceOrder = () => {
        requestPay();
    };

    if (loading) return <Layout><div className="loading">로딩 중...</div></Layout>;

    return (
        <Layout>
            <div className="order-page">
                <header className="checkout-header">
                    <h1>주문/결제</h1>
                </header>

                <div className="checkout-steps">
                    <span className="step active">1. 배송 정보</span>
                    <span className="step">2. 결제 정보</span>
                    <span className="step">3. 주문 확인</span>
                </div>

                <div className="checkout-container">
                    {/* Left Column: Forms */}
                    <div className="checkout-left">
                        <section className="form-section">
                            <h2>배송 정보</h2>
                            <div className="form-row">
                                <input type="text" name="name" placeholder="이름" onChange={handleInputChange} required className="full-width" />
                            </div>
                            <input type="email" name="email" placeholder="이메일" onChange={handleInputChange} required className="full-width" />
                            <input type="tel" name="phone" placeholder="전화번호" onChange={handleInputChange} required className="full-width" />
                            <input type="text" name="address" placeholder="주소" onChange={handleInputChange} required className="full-width" />
                            <div className="form-row three-cols">
                                <input type="text" name="city" placeholder="도시 (City)" onChange={handleInputChange} required />
                                <input type="text" name="state" placeholder="도/시 (State)" onChange={handleInputChange} required />
                                <input type="text" name="zipCode" placeholder="우편번호" onChange={handleInputChange} required />
                            </div>
                        </section>

                        <section className="form-section">
                            <h2>배송 방법</h2>
                            <div className={`method-option ${shippingMethod === 'Standard' ? 'selected' : ''}`} onClick={() => setShippingMethod('Standard')}>
                                <div>
                                    <div className="radio-circle">{shippingMethod === 'Standard' && <div className="inner-circle"></div>}</div>
                                    <div>
                                        <strong>일반 배송 (Standard Shipping)</strong>
                                        <p>5-7 영업일 소요</p>
                                    </div>
                                </div>
                                <span>무료</span>
                            </div>
                        </section>

                        <section className="form-section">
                            <h2>결제 정보</h2>
                            <div className="payment-methods">
                                <label className="radio-label">
                                    <input type="radio" name="payment" checked={paymentMethod === 'CreditCard'} onChange={() => setPaymentMethod('CreditCard')} />
                                    신용카드
                                </label>
                                <label className="radio-label">
                                    <input type="radio" name="payment" checked={paymentMethod === 'BankTransfer'} onChange={() => setPaymentMethod('BankTransfer')} />
                                    계좌이체
                                </label>
                                <label className="radio-label">
                                    <input type="radio" name="payment" checked={paymentMethod === 'KakaoPay'} onChange={() => setPaymentMethod('KakaoPay')} />
                                    카카오페이
                                </label>
                                <label className="radio-label">
                                    <input type="radio" name="payment" checked={paymentMethod === 'NaverPay'} onChange={() => setPaymentMethod('NaverPay')} />
                                    네이버페이
                                </label>
                            </div>

                            {paymentMethod === 'CreditCard' && (
                                <div className="card-form">
                                    <input type="text" placeholder="카드 번호" className="full-width" />
                                    <div className="form-row">
                                        <input type="text" placeholder="MM/YY" />
                                        <input type="text" placeholder="CVC" />
                                    </div>
                                    <input type="text" placeholder="카드 소유자 이름" className="full-width" />
                                </div>
                            )}
                        </section>

                        <section className="form-section billing-section">
                            <h2>청구지 주소</h2>
                            <label className="checkbox-label">
                                <input type="checkbox" defaultChecked />
                                배송지 주소와 동일
                            </label>
                        </section>
                    </div>

                    {/* Right Column: Summary */}
                    <div className="checkout-right">
                        <div className="order-summary-card">
                            <h2>주문 요약</h2>
                            <div className="summary-items">
                                {cartItems.map(item => (
                                    <div key={item._id} className="summary-item">
                                        <div className="summary-item-left">
                                            <div className="summary-img-wrapper">
                                                <img src={item.product?.image} alt={item.product?.name} />
                                                <span className="qty-badge">{item.quantity}</span>
                                            </div>
                                            <div className="summary-item-info">
                                                <p className="summary-name">{item.product?.name}</p>
                                                <p className="summary-variant">{item.size} • {item.color}</p>
                                            </div>
                                        </div>
                                        <span className="summary-price">${item.product?.price * item.quantity}</span>
                                    </div>
                                ))}
                            </div>

                            <div className="summary-costs">
                                <div className="cost-row">
                                    <span>상품 금액</span>
                                    <span>${itemsPrice.toFixed(2)}</span>
                                </div>
                                <div className="cost-row">
                                    <span>배송비</span>
                                    <span>{shippingPrice === 0 ? '무료' : `$${shippingPrice.toFixed(2)}`}</span>
                                </div>
                                <div className="cost-row">
                                    <span>세금</span>
                                    <span>${taxPrice.toFixed(2)}</span>
                                </div>
                            </div>

                            <div className="cost-row total">
                                <span>총 합계</span>
                                <span>${totalPrice.toFixed(2)}</span>
                            </div>

                            <button className="place-order-btn" onClick={handlePlaceOrder}>
                                🔒 결제하기
                            </button>

                            <p className="secure-notice">🔒 안전한 SSL 보안 결제</p>
                        </div>
                    </div>
                </div>
            </div>
        </Layout>
    );
};

export default OrderPage;
