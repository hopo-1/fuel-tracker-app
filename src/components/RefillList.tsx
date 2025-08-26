import React, { useEffect, useState } from 'react';
import { View, Text, FlatList, TouchableOpacity, StyleSheet, Alert } from 'react-native';
import { Refill } from '../types';
import { deleteRefill } from '../services/storage';
import { database } from '../services/firebase';
import { ref as databaseRef, remove } from 'firebase/database';

interface RefillListProps {
  refills: Refill[];
  onEdit: (refill: Refill) => void;
  onDelete: (refillId: string) => void;
}

const RefillList: React.FC<RefillListProps> = ({ refills, onEdit, onDelete }) => {
  const [localRefills, setLocalRefills] = useState<Refill[]>(refills);

  // تحديث القائمة المحلية عندما تتغير البيانات من Firebase
  useEffect(() => {
    setLocalRefills(refills);
  }, [refills]);
  const renderRefillItem = ({ item }: { item: Refill }) => (
    <View style={styles.refillItem}>
      <Text style={styles.licensePlate}>{item.licensePlate}</Text>
      <Text style={styles.refillInfo}>Date: {item.refillDate}</Text>
      <Text style={styles.refillInfo}>Value: ${item.refillValue}</Text>
      <Text style={styles.refillInfo}>Quantity: {item.refillQuantity}L</Text>
      <Text style={styles.refillInfo}>Unit Price: ${item.unitPrice}/L</Text>
      <TouchableOpacity onPress={() => onEdit(item)} style={styles.editButton}>
        <Text style={styles.buttonText}>Edit</Text>
      </TouchableOpacity>
      <TouchableOpacity 
        onPress={() => {
          // تأكيد من المستخدم قبل الحذف
          Alert.alert(
            "تأكيد الحذف",
            `هل أنت متأكد من حذف سجل تعبئة ${item.licensePlate}؟`,
            [
              { text: "إلغاء", style: "cancel" },
              { 
                text: "حذف", 
                onPress: async () => {
                  try {
                    // حذف من Firebase
                    if (item.id) {
                      await remove(databaseRef(database, `refills/${item.id}`));
                    }
                    // حذف من التخزين المحلي
                    await deleteRefill(item.id);
                    // تحديث القائمة
                    onDelete(item.id);
                  } catch (error) {
                    console.error("Error deleting refill:", error);
                    Alert.alert("خطأ", "حدث خطأ أثناء حذف السجل");
                  }
                },
                style: "destructive"
              }
            ]
          );
        }} 
        style={styles.deleteButton}
      >
        <Text style={styles.buttonText}>Delete</Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <FlatList
      data={localRefills}
      renderItem={renderRefillItem}
      keyExtractor={(item) => item.id}
      contentContainerStyle={styles.listContainer}
      ListEmptyComponent={<Text style={styles.emptyText}>لا توجد سجلات تعبية</Text>}
    />
  );
};

const styles = StyleSheet.create({
  listContainer: {
    padding: 10,
  },
  refillItem: {
    backgroundColor: '#f9f9f9',
    padding: 15,
    marginVertical: 5,
    borderRadius: 5,
    elevation: 1,
  },
  licensePlate: {
    fontWeight: 'bold',
    fontSize: 16,
  },
  refillInfo: {
    fontSize: 14,
    marginVertical: 2,
  },
  editButton: {
    backgroundColor: '#4CAF50',
    padding: 10,
    borderRadius: 5,
    marginTop: 5,
  },
  deleteButton: {
    backgroundColor: '#F44336',
    padding: 10,
    borderRadius: 5,
    marginTop: 5,
  },
  buttonText: {
    color: '#fff',
    textAlign: 'center',
  },
  emptyText: {
    textAlign: 'center',
    fontSize: 16,
    color: '#666',
    marginTop: 20,
    padding: 10,
  },
});

export default RefillList;