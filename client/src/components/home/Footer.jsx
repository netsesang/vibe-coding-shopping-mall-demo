import React, { useState, useCallback } from 'react';
import { footerLinks } from '../../data/homeData';

const Footer = () => {
    const [email, setEmail] = useState('');

    const handleSubscribe = useCallback((e) => {
        e.preventDefault();
        if (email) {
            alert(`Subscribed with: ${email}`);
            setEmail('');
        }
    }, [email]);

    const handleEmailChange = useCallback((e) => {
        setEmail(e.target.value);
    }, []);

    return (
        <footer className="footer">
            <h2 className="footer-title">STAY IN THE LOOP</h2>
            <p className="footer-text">
                Be the first to know about new arrivals, exclusive offers, and style tips.
            </p>

            <form onSubmit={handleSubscribe} className="subscribe-form">
                <input
                    type="email"
                    placeholder="Enter your email address"
                    className="email-input"
                    value={email}
                    onChange={handleEmailChange}
                    required
                />
                <button type="submit" className="subscribe-btn">SUBSCRIBE</button>
            </form>

            <div className="footer-links">
                <div className="footer-column">
                    <h4>CIDER</h4>
                    <ul>
                        {footerLinks.cider.map((link, index) => (
                            <li key={index}>
                                <a href={link.href}>{link.name}</a>
                            </li>
                        ))}
                    </ul>
                </div>
                <div className="footer-column">
                    <h4>SHOP</h4>
                    <ul>
                        {footerLinks.shop.map((link, index) => (
                            <li key={index}>
                                <a href={link.href}>{link.name}</a>
                            </li>
                        ))}
                    </ul>
                </div>
                <div className="footer-column">
                    <h4>SUPPORT</h4>
                    <ul>
                        {footerLinks.support.map((link, index) => (
                            <li key={index}>
                                <a href={link.href}>{link.name}</a>
                            </li>
                        ))}
                    </ul>
                </div>
                <div className="footer-column">
                    <h4>CONNECT</h4>
                    <ul>
                        {footerLinks.connect.map((link, index) => (
                            <li key={index}>
                                <a href={link.href}>{link.name}</a>
                            </li>
                        ))}
                    </ul>
                </div>
            </div>
        </footer>
    );
};

export default React.memo(Footer);
