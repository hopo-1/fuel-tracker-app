import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ActivityIndicator } from 'react-native';
import RefillList from '../components/RefillList';
import SearchBar from '../components/SearchBar';
import Pagination from '../components/Pagination';
import ColorCustomizer from '../components/ColorCustomizer';
import { useSync } from '../services/sync';
import { database } from '../services/firebase';
import { ref as databaseRef, onValue } from 'firebase/database';

const HomeScreen = () => {
    const { refills, setRefills } = useSync();
    const [loading, setLoading] = useState(true);
    const [connectionStatus, setConnectionStatus] = useState('جاري الاتصال...');

    useEffect(() => {
        // التحقق من حالة الاتصال بقاعدة بيانات Firebase
        const checkConnection = async () => {
            try {
                const statusRef = databaseRef(database, '.info/connected');
                onValue(statusRef, (snapshot) => {
                    const connected = snapshot.val();
                    setConnectionStatus(connected ? 'متصل بخدمة Firebase' : 'غير متصل بخدمة Firebase');
                });
            } catch (error) {
                console.error('Error checking connection:', error);
                setConnectionStatus('خطأ في الاتصال');
            } finally {
                setLoading(false);
            }
        };

        checkConnection();
    }, []);

    if (loading) {
        return (
            <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color="#0000ff" />
                <Text style={styles.loadingText}>جاري تحميل البيانات...</Text>
            </View>
        );
    }

    return (
        <View style={styles.container}>
            <View style={styles.statusBar}>
                <Text style={styles.statusText}>{connectionStatus}</Text>
            </View>
            <Text style={styles.title}>Fuel Tracker</Text>
            <SearchBar />
            <RefillList refills={refills} />
            <Pagination />
            <ColorCustomizer />
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        padding: 20,
        backgroundColor: '#f5f5f5',
    },
    title: {
        fontSize: 24,
        fontWeight: 'bold',
        marginBottom: 20,
    },
    statusBar: {
        backgroundColor: '#4CAF50',
        padding: 10,
        borderRadius: 5,
        marginBottom: 10,
    },
    statusText: {
        color: 'white',
        textAlign: 'center',
        fontSize: 14,
    },
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    loadingText: {
        marginTop: 10,
        fontSize: 16,
    },
});

export default HomeScreen;