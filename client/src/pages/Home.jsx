import React from 'react';
import Layout from '../components/Layout';
import HeroSection from '../components/home/HeroSection';
import CategoryCard from '../components/home/CategoryCard';
import ProductCard from '../components/home/ProductCard';
import Footer from '../components/home/Footer';
import { categories } from '../data/homeData';
import { useState, useEffect } from 'react';
import axios from 'axios';
import './Home.css';

const Home = () => {
    const [products, setProducts] = useState([]);

    useEffect(() => {
        const fetchProducts = async () => {
            try {
                // Fetch products with a reasonable limit for the home page
                const response = await axios.get(`${import.meta.env.VITE_API_URL}/api/products?limit=20`);
                if (response.data.products) {
                    setProducts(response.data.products);
                } else {
                    setProducts(response.data);
                }
            } catch (error) {
                console.error('Error fetching products:', error);
            }
        };

        fetchProducts();
    }, []);
    return (
        <Layout>
            <div className="home-container">
                <HeroSection />

                <section className="categories-section">
                    {categories.map(category => (
                        <CategoryCard
                            key={category.id}
                            icon={category.icon}
                            name={category.name}
                        />
                    ))}
                </section>

                <section className="trending-section">
                    <h2 className="section-title">TRENDING NOW</h2>
                    <p className="section-subtitle">Curated pieces that define this season</p>

                    <div className="product-grid">
                        {products.map(product => (
                            <ProductCard key={product._id} product={product} />
                        ))}
                    </div>
                </section>

                <Footer />
            </div>
        </Layout>
    );
};

export default Home;
