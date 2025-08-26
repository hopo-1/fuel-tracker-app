import React, { useState } from 'react';

const ColorCustomizer: React.FC = () => {
    const [primaryColor, setPrimaryColor] = useState('#3498db');
    const [secondaryColor, setSecondaryColor] = useState('#2ecc71');

    const handlePrimaryColorChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        setPrimaryColor(event.target.value);
    };

    const handleSecondaryColorChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        setSecondaryColor(event.target.value);
    };

    const applyColors = () => {
        document.documentElement.style.setProperty('--primary-color', primaryColor);
        document.documentElement.style.setProperty('--secondary-color', secondaryColor);
    };

    return (
        <div style={{ padding: '20px' }}>
            <h2>Customize Colors</h2>
            <div>
                <label>
                    Primary Color:
                    <input type="color" value={primaryColor} onChange={handlePrimaryColorChange} />
                </label>
            </div>
            <div>
                <label>
                    Secondary Color:
                    <input type="color" value={secondaryColor} onChange={handleSecondaryColorChange} />
                </label>
            </div>
            <button onClick={applyColors}>Apply Colors</button>
        </div>
    );
};

export default ColorCustomizer;