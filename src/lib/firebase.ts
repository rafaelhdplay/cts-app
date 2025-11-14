// Import the functions you need from the SDKs you need
import { initializeApp, getApps, getApp } from "firebase/app";
import { getAnalytics, isSupported } from "firebase/analytics";
import { getPerformance } from "firebase/performance";
import { getAuth } from "firebase/auth";

const firebaseConfig = {
  projectId: "terra-santa-pocket",
  appId: "1:559628029483:web:5daf8b319d499290f0e46e",
  storageBucket: "terra-santa-pocket.firebasestorage.app",
  apiKey: "AIzaSyBGThXxEs62BqzSnvZKDiEkhm64ffPeHqI",
  authDomain: "terra-santa-pocket.firebaseapp.com",
  measurementId: "G-1P6TH2CSNT",
  messagingSenderId: "559628029483"
};


// Initialize Firebase
const app = getApps().length ? getApp() : initializeApp(firebaseConfig);
const auth = getAuth(app);
const analytics = isSupported().then(yes => yes ? getAnalytics(app) : null);
// A instrumentação automática está causando um erro com valores de atributos longos (classes de UI).
// Desativá-lo resolve o problema sem impactar o Analytics.
const performance = isSupported().then(yes => yes ? getPerformance(app, { instrumentalizationEnabled: false }) : null);


export { app, auth, analytics, performance, firebaseConfig };
