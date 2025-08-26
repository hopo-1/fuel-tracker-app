import React, { useState } from 'react';

const VehicleTypeDropdown = ({ vehicleTypes, onAddVehicleType }) => {
    const [newVehicleType, setNewVehicleType] = useState('');
    const [selectedVehicleType, setSelectedVehicleType] = useState('');

    const handleAddVehicleType = () => {
        if (newVehicleType && !vehicleTypes.includes(newVehicleType)) {
            onAddVehicleType(newVehicleType);
            setNewVehicleType('');
        }
    };

    return (
        <div>
            <select
                value={selectedVehicleType}
                onChange={(e) => setSelectedVehicleType(e.target.value)}
            >
                <option value="">Select Vehicle Type</option>
                {vehicleTypes.map((type, index) => (
                    <option key={index} value={type}>
                        {type}
                    </option>
                ))}
            </select>
            <input
                type="text"
                value={newVehicleType}
                onChange={(e) => setNewVehicleType(e.target.value)}
                placeholder="Add new vehicle type"
            />
            <button onClick={handleAddVehicleType}>Add</button>
        </div>
    );
};

export default VehicleTypeDropdown;