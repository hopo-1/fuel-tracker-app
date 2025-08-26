import React, { useState } from 'react';
import { View, Text, Button, Alert } from 'react-native';
import FuelRefillForm from '../components/FuelRefillForm';
import VehicleTypeDropdown from '../components/VehicleTypeDropdown';
import { saveRefill } from '../services/storage';
import { validateRefill } from '../utils/validators';

const AddRefillScreen = ({ navigation }) => {
    const [refillData, setRefillData] = useState({
        date: '',
        licensePlate: '',
        refillValue: '',
        unitPrice: '',
        fuelConsumption: '',
        previousKilometers: '',
        vehicleType: '',
    });

    const handleInputChange = (name, value) => {
        setRefillData({ ...refillData, [name]: value });
    };

    const handleSubmit = () => {
        const validationError = validateRefill(refillData);
        if (validationError) {
            Alert.alert('Validation Error', validationError);
            return;
        }

        saveRefill(refillData)
            .then(() => {
                Alert.alert('Success', 'Refill saved successfully!');
                navigation.goBack();
            })
            .catch((error) => {
                Alert.alert('Error', 'Failed to save refill: ' + error.message);
            });
    };

    return (
        <View>
            <Text>Add New Refill</Text>
            <VehicleTypeDropdown
                selectedType={refillData.vehicleType}
                onSelectType={(type) => handleInputChange('vehicleType', type)}
            />
            <FuelRefillForm
                refillData={refillData}
                onInputChange={handleInputChange}
            />
            <Button title="Save Refill" onPress={handleSubmit} />
        </View>
    );
};

export default AddRefillScreen;