
import React, { useState, useEffect } from 'react';
import axios from 'axios';

const ServerHealthCheck = ({ children }) => {
    const [isServerDown, setIsServerDown] = useState(false);

    useEffect(() => {
        const checkServer = async () => {
            try {
                // Ping a public endpoint that should be always available
                await axios.get(`${import.meta.env.VITE_API_URL}/api/products?limit=1`);
                setIsServerDown(false);
            } catch (error) {
                if (error.code === 'ERR_NETWORK' || error.message.includes('Network Error')) {
                    setIsServerDown(true);
                }
            }
        };

        checkServer();
        const interval = setInterval(checkServer, 5000); // Check every 5 seconds
        return () => clearInterval(interval);
    }, []);

    if (isServerDown) {
        return (
            <div style={{
                position: 'fixed',
                top: 0,
                left: 0,
                width: '100%',
                height: '100%',
                backgroundColor: 'rgba(0,0,0,0.8)',
                color: 'white',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                zIndex: 9999,
                textAlign: 'center'
            }}>
                <h1>⚠️ 서버 연결 실패 (Server Disconnected)</h1>
                <p>서버가 꺼져있거나 실행되지 않았습니다.</p>
                <div style={{ backgroundColor: '#222', padding: '20px', borderRadius: '8px', marginTop: '20px', textAlign: 'left' }}>
                    <p><strong>해결 방법 (Troubleshooting):</strong></p>
                    <ol>
                        <li>터미널을 모두 종료하세요.</li>
                        <li><strong>최상위 폴더(shopping-mall-demo)</strong>에서 아래 명령어를 실행하세요:</li>
                    </ol>
                    <code style={{ display: 'block', backgroundColor: '#000', padding: '10px', color: '#0f0', marginTop: '10px' }}>
                        npm run dev
                    </code>
                </div>
            </div>
        );
    }

    return children;
};

export default ServerHealthCheck;
