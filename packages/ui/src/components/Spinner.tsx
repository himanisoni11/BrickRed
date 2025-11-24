import React from 'react';

const Spinner: React.FC = () => {
    return (
        <div
            className="spinner"
            style={{
                border: '4px solid rgba(0, 0, 0, 0.1)',
                width: '24px',
                height: '24px',
                borderRadius: '50%',
                borderLeftColor: '#09f',
                animation: 'spin 1s linear infinite',
            }}
        />
    );
};

export default Spinner;
