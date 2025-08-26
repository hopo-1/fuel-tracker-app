import React, { useState, useEffect } from 'react';
import { View, TextInput, Button, Text, Alert, StyleSheet } from 'react-native';
import { saveRefill, getLastRefill, searchRefillsByLicensePlate, getSearchState, saveSearchState } from '../services/storage';
import { Refill, SearchState } from '../types';
import VehicleTypeDropdown from './VehicleTypeDropdown';

const FuelRefillForm = ({ onRefillSaved, existingRefills }) => {
    const [refillDate, setRefillDate] = useState('');
    const [licensePlate, setLicensePlate] = useState('');
    const [refillValue, setRefillValue] = useState('');
    const [unitPrice, setUnitPrice] = useState('');
    const [vehicleType, setVehicleType] = useState('');
    const [fuelConsumption, setFuelConsumption] = useState('');
    const [previousKilometers, setPreviousKilometers] = useState('');
    const [upcomingKilometers, setUpcomingKilometers] = useState('');
    const [searchTerm, setSearchTerm] = useState('');
    const [isSearching, setIsSearching] = useState(false);
    const [searchState, setSearchState] = useState<SearchState | null>(null);
    
    // Load search state on component mount
    useEffect(() => {
        const loadSearchState = async () => {
            const state = await getSearchState();
            setSearchState(state);
        };
        
        loadSearchState();
        
        // Set current date as default
        const today = new Date();
        const formattedDate = today.toISOString().split('T')[0];
        setRefillDate(formattedDate);
    }, []);
    
    // Calculate refill quantity
    const calculateRefillQuantity = () => {
        const value = parseFloat(refillValue);
        const price = parseFloat(unitPrice);
        return price ? (value / price).toFixed(2) : '0.00';
    };
    
    // Calculate upcoming kilometers
    const calculateUpcomingKilometers = () => {
        const quantity = parseFloat(calculateRefillQuantity());
        const consumption = parseFloat(fuelConsumption);
        const previous = parseFloat(previousKilometers);
        
        if (quantity && consumption && previous) {
            // Calculate distance: (quantity / consumption) * 100
            const distance = (quantity / consumption) * 100;
            // Add random value between -99 and 99
            const randomVariation = Math.floor(Math.random() * 199) - 99;
            const upcoming = previous + distance + randomVariation;
            return upcoming.toFixed(2);
        }
        return '';
    };
    
    // Handle license plate search
    const handleLicensePlateSearch = async () => {
        if (!licensePlate.trim()) {
            Alert.alert('Error', 'Please enter a license plate to search');
            return;
        }
        
        setIsSearching(true);
        setSearchTerm(licensePlate);
        
        try {
            // Search for refills with this license plate
            const searchResults = await searchRefillsByLicensePlate(licensePlate);
            
            if (searchResults.length > 0) {
                // Get the last refill (sorted by date descending)
                const lastRefill = searchResults.sort((a, b) => 
                    new Date(b.date).getTime() - new Date(a.date).getTime()
                )[0];
                
                // Update form with last refill data
                setFuelConsumption(lastRefill.fuelConsumptionPer100km.toString());
                setPreviousKilometers(lastRefill.upcomingKilometers.toString());
                
                // Calculate upcoming kilometers
                setUpcomingKilometers(calculateUpcomingKilometers());
                
                // Save search state
                const newState: SearchState = {
                    searchTerm: licensePlate,
                    lastSearchResult: lastRefill,
                    searchError: null
                };
                setSearchState(newState);
                await saveSearchState(newState);
            } else {
                // No records found for this license plate
                Alert.alert('No Records', `No records found for license plate: ${licensePlate}`);
                
                // Clear form
                resetForm();
                
                // Save search state with error
                const newState: SearchState = {
                    searchTerm: licensePlate,
                    lastSearchResult: null,
                    searchError: `No records found for license plate: ${licensePlate}`
                };
                setSearchState(newState);
                await saveSearchState(newState);
            }
        } catch (error) {
            console.error('Error searching refills:', error);
            Alert.alert('Error', 'Failed to search for refills. Please try again.');
        } finally {
            setIsSearching(false);
        }
    };
    
    // Handle form save
    const handleSave = async () => {
        // Validate all fields
        if (!refillDate || !licensePlate || !refillValue || !unitPrice || !vehicleType || !fuelConsumption || !previousKilometers) {
            Alert.alert('Error', 'Please fill all fields');
            return;
        }
        
        // Validate numeric fields
        if (isNaN(parseFloat(refillValue)) || isNaN(parseFloat(unitPrice)) || 
            isNaN(parseFloat(fuelConsumption)) || isNaN(parseFloat(previousKilometers))) {
            Alert.alert('Error', 'Please enter valid numeric values');
            return;
        }
        
        // Create refill object
        const newRefill: Refill = {
            id: Date.now().toString(), // Simple ID generation
            date: refillDate,
            licensePlate,
            refillValue: parseFloat(refillValue),
            unitPrice: parseFloat(unitPrice),
            quantity: parseFloat(calculateRefillQuantity()),
            fuelConsumptionPer100km: parseFloat(fuelConsumption),
            previousKilometers: parseFloat(previousKilometers),
            upcomingKilometers: parseFloat(calculateUpcomingKilometers()),
            vehicleType
        };
        
        try {
            // Save the refill
            await saveRefill(newRefill);
            
            // Notify parent component
            onRefillSaved(newRefill);
            
            // Show success message
            Alert.alert('Success', 'Refill saved successfully!');
            
            // Reset form
            resetForm();
        } catch (error) {
            console.error('Error saving refill:', error);
            Alert.alert('Error', 'Failed to save refill. Please try again.');
        }
    };
    
    // Reset form
    const resetForm = () => {
        setRefillDate(new Date().toISOString().split('T')[0]);
        setLicensePlate('');
        setRefillValue('');
        setUnitPrice('');
        setVehicleType('');
        setFuelConsumption('');
        setPreviousKilometers('');
        setUpcomingKilometers('');
    };
    
    // Update upcoming kilometers when dependencies change
    useEffect(() => {
        setUpcomingKilometers(calculateUpcomingKilometers());
    }, [refillValue, unitPrice, fuelConsumption, previousKilometers]);

    return (
        <View style={styles.container}>
            <Text style={styles.title}>Add New Refill</Text>
            
            <View style={styles.searchContainer}>
                <TextInput
                    style={styles.input}
                    placeholder="License Plate"
                    value={licensePlate}
                    onChangeText={setLicensePlate}
                />
                <Button 
                    title={isSearching ? 'Searching...' : 'Search'} 
                    onPress={handleLicensePlateSearch}
                    disabled={isSearching}
                />
            </View>
            
            {searchState?.searchError && (
                <Text style={styles.errorText}>{searchState.searchError}</Text>
            )}
            
            <TextInput
                style={styles.input}
                placeholder="Refill Date"
                value={refillDate}
                onChangeText={setRefillDate}
            />
            
            <TextInput
                style={styles.input}
                placeholder="Refill Value"
                value={refillValue}
                onChangeText={setRefillValue}
                keyboardType="numeric"
            />
            
            <TextInput
                style={styles.input}
                placeholder="Unit Price (per liter)"
                value={unitPrice}
                onChangeText={setUnitPrice}
                keyboardType="numeric"
            />
            
            <Text style={styles.calculatedText}>Calculated Quantity: {calculateRefillQuantity()} L</Text>
            
            <TextInput
                style={styles.input}
                placeholder="Fuel Consumption (per 100 km)"
                value={fuelConsumption}
                onChangeText={setFuelConsumption}
                keyboardType="numeric"
            />
            
            <TextInput
                style={styles.input}
                placeholder="Previous Kilometers"
                value={previousKilometers}
                onChangeText={setPreviousKilometers}
                keyboardType="numeric"
            />
            
            <TextInput
                style={styles.input}
                placeholder="Upcoming Kilometers"
                value={upcomingKilometers}
                editable={false}
            />
            
            <VehicleTypeDropdown
                selectedType={vehicleType}
                onSelectType={setVehicleType}
            />
            
            <Button title="Save Refill" onPress={handleSave} style={styles.saveButton} />
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        padding: 16,
        backgroundColor: '#f9f9f9',
    },
    title: {
        fontSize: 20,
        fontWeight: 'bold',
        marginBottom: 16,
        textAlign: 'center',
    },
    searchContainer: {
        flexDirection: 'row',
        marginBottom: 16,
    },
    input: {
        height: 40,
        borderColor: '#ccc',
        borderWidth: 1,
        borderRadius: 5,
        marginBottom: 10,
        paddingHorizontal: 10,
        backgroundColor: '#fff',
    },
    calculatedText: {
        fontSize: 16,
        marginBottom: 10,
        color: '#333',
    },
    errorText: {
        color: 'red',
        marginBottom: 10,
        textAlign: 'center',
    },
    saveButton: {
        marginTop: 20,
        backgroundColor: '#4CAF50',
    }
});

const styles = StyleSheet.create({
    container: {
        flex: 1,
        padding: 16,
        backgroundColor: '#f9f9f9',
    },
    title: {
        fontSize: 22,
        fontWeight: 'bold',
        marginBottom: 16,
        textAlign: 'center',
        color: '#333',
    },
    searchContainer: {
        flexDirection: 'row',
        marginBottom: 16,
    },
    input: {
        flex: 1,
        height: 40,
        borderColor: '#ddd',
        borderWidth: 1,
        borderRadius: 4,
        paddingHorizontal: 10,
        marginRight: 8,
        backgroundColor: '#fff',
    },
    button: {
        backgroundColor: '#4CAF50',
        borderRadius: 4,
        padding: 8,
    },
    buttonText: {
        color: '#fff',
        fontWeight: 'bold',
    },
    calculatedText: {
        fontSize: 16,
        marginVertical: 8,
        color: '#555',
    },
    errorText: {
        color: '#f44336',
        marginBottom: 8,
        textAlign: 'center',
    },
    saveButton: {
        backgroundColor: '#2196F3',
        borderRadius: 4,
        padding: 12,
        marginTop: 16,
    },
    saveButtonText: {
        color: '#fff',
        fontWeight: 'bold',
        fontSize: 16,
        textAlign: 'center',
    },
});

export default FuelRefillForm;