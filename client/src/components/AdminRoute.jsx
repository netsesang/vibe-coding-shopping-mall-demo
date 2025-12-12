import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import PropTypes from 'prop-types';

const AdminRoute = ({ redirectPath = '/' }) => {
    const userStr = localStorage.getItem('user');
    let user = null;

    try {
        if (userStr) {
            user = JSON.parse(userStr);
        }
    } catch (e) {
        console.error('Failed to parse user from local storage', e);
    }

    if (!user || user.user_type !== 'admin') {
        alert('관리자 권한이 필요합니다.');
        return <Navigate to={redirectPath} replace />;
    }

    return <Outlet />;
};

AdminRoute.propTypes = {
    redirectPath: PropTypes.string,
};

export default AdminRoute;
