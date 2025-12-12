import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import './ProductManagement.css';

const ProductManagement = () => {
    const navigate = useNavigate();
    const [products, setProducts] = useState([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [loading, setLoading] = useState(true);
    const [currentPage, setCurrentPage] = useState(1);
    const ITEMS_PER_PAGE = 2; // User requested 2 items per page

    useEffect(() => {
        fetchProducts();
    }, []);

    const fetchProducts = async () => {
        setLoading(true);
        try {
            // Fetch ALL products for client-side pagination
            const response = await axios.get(`${import.meta.env.VITE_API_URL}/api/products`);

            // Handle both potential response formats for robustness
            if (response.data.products) {
                setProducts(response.data.products);
            } else {
                setProducts(response.data);
            }
            setLoading(false);
        } catch (error) {
            console.error('Error fetching products:', error);
            setLoading(false);
        }
    };

    const handleDelete = async (id) => {
        if (window.confirm('정말 이 상품을 삭제하시겠습니까?')) {
            try {
                await axios.delete(`${import.meta.env.VITE_API_URL}/api/products/${id}`);
                setProducts(products.filter(product => product._id !== id));
                alert('상품이 삭제되었습니다.');
            } catch (error) {
                console.error('Error deleting product:', error);
                alert('상품 삭제에 실패했습니다.');
            }
        }
    };

    // Filter first
    const filteredProducts = products.filter(product =>
        product.name.toLowerCase().includes(searchTerm.toLowerCase())
    );

    // Then Paginate
    const totalPages = Math.ceil(filteredProducts.length / ITEMS_PER_PAGE);
    const paginatedProducts = filteredProducts.slice(
        (currentPage - 1) * ITEMS_PER_PAGE,
        currentPage * ITEMS_PER_PAGE
    );

    const handlePageChange = (newPage) => {
        if (newPage >= 1 && newPage <= totalPages) {
            setCurrentPage(newPage);
        }
    };

    return (
        <div className="management-container">
            <header className="management-header">
                <div className="header-left">
                    <button onClick={() => navigate('/admin')} className="back-btn">← 상품 관리</button>
                </div>
                <div className="header-right">
                    <button onClick={() => navigate('/admin/products/new')} className="new-product-btn">+ 새 상품 등록</button>
                </div>
            </header>

            <div className="management-content">
                <div className="filter-section">
                    <div className="search-wrapper">
                        <span className="search-icon">🔍</span>
                        <input
                            type="text"
                            placeholder="상품명으로 검색.."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="search-input"
                        />
                    </div>
                </div>

                {loading ? (
                    <div className="loading-state">로딩중...</div>
                ) : (
                    <>
                        <div className="product-grid">
                            {paginatedProducts.map(product => (
                                <div key={product._id} className="product-card">
                                    <div className="card-image">
                                        {product.image ? (
                                            <img src={product.image} alt={product.name} />
                                        ) : (
                                            <div className="no-image">No Image</div>
                                        )}
                                    </div>
                                    <div className="card-info">
                                        <div className="card-header">
                                            <h3 className="product-name">{product.name}</h3>
                                        </div>
                                        <div className="card-meta">
                                            <span className="product-price">${product.price}</span>
                                            <span className="product-category">카테고리: {product.category}</span>
                                        </div>
                                    </div>
                                    <div className="card-actions">
                                        <button className="action-btn edit-btn">✎ 수정</button>
                                        <button onClick={() => handleDelete(product._id)} className="action-btn delete-btn">🗑️</button>
                                    </div>
                                </div>
                            ))}
                        </div>

                        {totalPages > 1 && (
                            <div className="pagination">
                                <button
                                    onClick={() => handlePageChange(currentPage - 1)}
                                    disabled={currentPage === 1}
                                    className="page-btn"
                                >
                                    &lt;
                                </button>
                                <span className="page-info">{currentPage} / {totalPages}</span>
                                <button
                                    onClick={() => handlePageChange(currentPage + 1)}
                                    disabled={currentPage === totalPages}
                                    className="page-btn"
                                >
                                    &gt;
                                </button>
                            </div>
                        )}
                    </>
                )}
            </div>
        </div>
    );
};

export default ProductManagement;
