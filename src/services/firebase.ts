import firebase from 'firebase/app';
import 'firebase/auth';
import 'firebase/database';

const firebaseConfig = {
  apiKey: "AIzaSyDn5l6TOELFCnovWhfnvJUYFp8bp0d17Gg",
  authDomain: "fuel-geex.firebaseapp.com",
  databaseURL: "https://fuel-geex-default-rtdb.europe-west1.firebasedatabase.app",
  projectId: "fuel-geex",
  storageBucket: "fuel-geex.firebasestorage.app",
  messagingSenderId: "388612795185",
  appId: "1:388612795185:web:f4828f0bab66fe1e5e5e10"
};

// التحقق مما إذا كان Firebase قد تم تهيئته بالفعل
if (!firebase.apps.length) {
  firebase.initializeApp(firebaseConfig);
}

export const auth = firebase.auth();
export const database = firebase.database();
export default firebase;