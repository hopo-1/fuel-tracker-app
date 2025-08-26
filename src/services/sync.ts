import { useEffect, useState, useRef } from 'react';
import { saveRefills, getRefills, setupRefillListener } from './storage';
import { database } from './firebase';
import { ref as databaseRef, onValue } from 'firebase/database';

// دالة لمزامنة البيانات مع Firebase
const syncData = async () => {
    try {
        // الحصول على البيانات المحلية
        const localRefills = await getRefills();

        // في تطبيق حقيقي، قد نحتاج إلى منطق أكثر تعقيدًا هنا
        // لمزامنة البيانات بين الجهاز والخادم
        // على سبيل المثال، تحديد ما إذا كانت البيانات المحلية أحدث من البيانات عن بعد

        // في هذا المثالببساطة، نقوم فقط بحفظ البيانات المحلية في Firebase
        // إذا لم تكن موجودة بالفعل
        for (const refill of localRefills) {
            if (!refill.id) {
                await saveRefill(refill);
            }
        }
    } catch (error) {
        console.error('Error syncing data:', error);
    }
};

// دالة لمراقبة التحديثات في الوقت الفعلي من Firebase
export const useFirebaseSync = (callback: (refills: any[]) => void) => {
    const unsubscribeRef = useRef<any>(null);

    useEffect(() => {
        // إعداد مستمع للتحديثات في الوقت الفعلي
        unsubscribeRef.current = setupRefillListener(callback);

        // تنظيف المستمع عند فصل المكون
        return () => {
            if (unsubscribeRef.current) {
                unsubscribeRef.current();
            }
        };
    }, [callback]);
};

// دالة لاستخدام مزامنة Firebase في المكونات
export const useSync = () => {
    const [refills, setRefills] = useState([]);

    useFirebaseSync((updatedRefills) => {
        setRefills(updatedRefills);
    });

    useEffect(() => {
        syncData();
    }, []);

    return { refills, setRefills };
};