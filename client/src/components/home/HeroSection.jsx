import React from 'react';

const HeroSection = () => {
    return (
        <section className="hero-section">
            <h1 className="hero-title">NEW ARRIVALS</h1>
            <p className="hero-subtitle">Discover the latest trends and express your unique style.</p>
            <button className="shop-now-btn">SHOP NOW</button>
        </section>
    );
};

export default React.memo(HeroSection);
