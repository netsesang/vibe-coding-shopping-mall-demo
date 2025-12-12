import React, { useEffect, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import PropTypes from 'prop-types';
import api from '../services/api';
import Navbar from './Navbar';

const Layout = ({ children }) => {
    const [user, setUser] = useState(null);
    const navigate = useNavigate();

    useEffect(() => {
        const token = localStorage.getItem('token');
        if (token) {
            api.get('/api/users/profile')
                .then(response => setUser(response.data))
                .catch(error => {
                    console.error(error);
                    localStorage.removeItem('token');
                    localStorage.removeItem('user');
                });
        }
    }, []);

    const handleLogout = useCallback(() => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        setUser(null);
        navigate('/');
    }, [navigate]);

    return (
        <>
            <Navbar user={user} onLogout={handleLogout} />
            {children}
        </>
    );
};

Layout.propTypes = {
    children: PropTypes.node.isRequired
};

export default Layout;
