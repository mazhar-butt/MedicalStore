// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";

// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyBHSPVOBKQWgGXwJIzCDdaEHyXE62WFZL4",
  authDomain: "my-app-37f91.firebaseapp.com",
  projectId: "my-app-37f91",
  storageBucket: "my-app-37f91.firebasestorage.app",
  messagingSenderId: "548421675366",
  appId: "1:548421675366:web:7e04d41d3257cf60bcc0a7",
  measurementId: "G-572RWCD24H"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
