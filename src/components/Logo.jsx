import React from 'react';

export const Logo = ({ size = 64 }) => {
    return (
        <div 
            className="brand-logo-container" 
            style={{ 
                width: size, 
                height: size, 
                overflow: 'hidden', 
                borderRadius: '50%',
                border: '2px solid rgba(255, 255, 255, 0.1)',
                background: '#000'
            }}
        >
            <img 
                src="/src/assets/logo-v2-final.png" 
                alt="Mutual Street Perks Logo" 
                style={{ 
                    width: '100%', 
                    height: '100%', 
                    objectFit: 'cover',
                    transform: 'scale(1.1)' 
                }} 
            />
        </div>
    );
};
