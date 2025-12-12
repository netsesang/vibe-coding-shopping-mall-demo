import React from 'react';
import PropTypes from 'prop-types';

const CategoryCard = ({ icon, name }) => {
    return (
        <div className="category-card">
            <span className="category-icon">{icon}</span>
            <div className="category-name">{name}</div>
        </div>
    );
};

CategoryCard.propTypes = {
    icon: PropTypes.string.isRequired,
    name: PropTypes.string.isRequired
};

export default React.memo(CategoryCard);
