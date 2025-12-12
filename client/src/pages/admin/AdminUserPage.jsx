import React, { useEffect, useState } from 'react';
import axios from 'axios';
import Layout from '../../components/Layout';

const AdminUserPage = () => {
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchUsers = async () => {
            try {
                const token = localStorage.getItem('token');
                const config = { headers: { Authorization: `Bearer ${token}` } };
                const response = await axios.get(`${import.meta.env.VITE_API_URL}/api/users`, config);
                setUsers(response.data);
                setLoading(false);
            } catch (error) {
                console.error('Error fetching users:', error);
                setLoading(false);
            }
        };

        fetchUsers();
    }, []);

    if (loading) return <Layout><div className="loading">사용자 목록을 불러오는 중...</div></Layout>;

    return (
        <Layout>
            <div style={{ maxWidth: '1000px', margin: '40px auto', padding: '0 20px' }}>
                <h2 style={{ marginBottom: '20px', fontSize: '1.5rem', fontWeight: '700' }}>고객 관리</h2>
                <div style={{ background: 'white', borderRadius: '8px', border: '1px solid #eee', overflow: 'hidden' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                        <thead>
                            <tr style={{ background: '#f8f9fa', borderBottom: '1px solid #eee' }}>
                                <th style={{ padding: '15px', textAlign: 'left', fontWeight: '600' }}>ID</th>
                                <th style={{ padding: '15px', textAlign: 'left', fontWeight: '600' }}>이름</th>
                                <th style={{ padding: '15px', textAlign: 'left', fontWeight: '600' }}>이메일</th>
                                <th style={{ padding: '15px', textAlign: 'left', fontWeight: '600' }}>가입일</th>
                                <th style={{ padding: '15px', textAlign: 'center', fontWeight: '600' }}>관리</th>
                            </tr>
                        </thead>
                        <tbody>
                            {users.map(user => (
                                <tr key={user._id} style={{ borderBottom: '1px solid #eee' }}>
                                    <td style={{ padding: '15px', color: '#666' }}>{user._id.substring(0, 10)}...</td>
                                    <td style={{ padding: '15px', fontWeight: '500' }}>{user.name}</td>
                                    <td style={{ padding: '15px' }}>{user.email}</td>
                                    <td style={{ padding: '15px', color: '#888' }}>{new Date(user.createdAt).toLocaleDateString()}</td>
                                    <td style={{ padding: '15px', textAlign: 'center' }}>
                                        <button style={{ padding: '5px 10px', fontSize: '0.8rem', border: '1px solid #ddd', borderRadius: '4px', background: 'white', cursor: 'pointer' }}>상세</button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </Layout>
    );
};

export default AdminUserPage;
