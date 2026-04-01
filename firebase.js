import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getAuth } from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyAwtj4-eBpmPaU7ImAMkZhiKGp3mneuEco",
  authDomain: "campus-connect-6c219.firebaseapp.com",
  projectId: "campus-connect-6c219",
  storageBucket: "campus-connect-6c219.firebasestorage.app",
  messagingSenderId: "1074593549436",
  appId: "1:1074593549436:web:b88b68b774a7f6284c4df9",
  measurementId: "G-073Y681QEB"
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
export const auth = getAuth(app);
export { firebaseConfig };