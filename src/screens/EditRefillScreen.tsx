import React, { useEffect, useState } from 'react';
import { useNavigation, useRoute } from '@react-navigation/native';
import FuelRefillForm from '../components/FuelRefillForm';
import { Refill } from '../types';
import { getRefillById, updateRefill } from '../services/storage';

const EditRefillScreen = () => {
    const navigation = useNavigation();
    const route = useRoute();
    const { refillId } = route.params;

    const [refillData, setRefillData] = useState<Refill | null>(null);

    useEffect(() => {
        const fetchRefillData = async () => {
            const data = await getRefillById(refillId);
            setRefillData(data);
        };

        fetchRefillData();
    }, [refillId]);

    const handleUpdate = async (updatedRefill: Refill) => {
        await updateRefill(refillId, updatedRefill);
        navigation.goBack();
    };

    if (!refillData) {
        return <div>Loading...</div>;
    }

    return (
        <div>
            <h1>Edit Refill</h1>
            <FuelRefillForm
                initialValues={refillData}
                onSubmit={handleUpdate}
            />
        </div>
    );
};

export default EditRefillScreen;