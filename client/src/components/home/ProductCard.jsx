import React from 'react';
import PropTypes from 'prop-types';
import { Link } from 'react-router-dom';
import './ProductCard.css';

const ProductCard = ({ product }) => {
    const renderStars = (rating) => {
        return '★'.repeat(rating) + '☆'.repeat(5 - rating);
    };

    return (
        <Link to={`/products/${product._id}`} className="product-card" style={{ textDecoration: 'none', color: 'inherit' }}>
            <div className="product-image-container">
                {product.image ? (
                    <img src={product.image} alt={product.name} className="product-image" onError={(e) => e.target.style.display = 'none'} />
                ) : (
                    <div className="product-image-placeholder">
                        <span>No Image</span>
                    </div>
                )}
                {product.category && (
                    <span className="product-tag tag-new">
                        {product.category}
                    </span>
                )}
            </div>
            <h3 className="product-name">{product.name}</h3>
            <div className="product-price">
                ${product.price}
            </div>
        </Link>
    );
};

ProductCard.propTypes = {
    product: PropTypes.shape({
        _id: PropTypes.string,
        name: PropTypes.string,
        price: PropTypes.number,
        image: PropTypes.string,
        category: PropTypes.string
    }).isRequired
};

export default React.memo(ProductCard);
