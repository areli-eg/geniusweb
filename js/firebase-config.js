import { initializeApp } from "https://www.gstatic.com/firebasejs/11.6.0/firebase-app.js";
import { getDatabase } from "https://www.gstatic.com/firebasejs/11.6.0/firebase-database.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/11.6.0/firebase-auth.js";

const firebaseConfig = {
  apiKey: "AIzaSyCm1wmuos10685VP0upZ72qg5rH5IJ5DgM",
  authDomain: "geniusweb-cotizaciones.firebaseapp.com",
  databaseURL: "https://geniusweb-cotizaciones-default-rtdb.firebaseio.com",
  projectId: "geniusweb-cotizaciones",
  storageBucket: "geniusweb-cotizaciones.firebasestorage.app",
  messagingSenderId: "40069296221",
  appId: "1:40069296221:web:6d36a27301139efb655db4",
  measurementId: "G-Y7CPYNB8MF"
};

export const app = initializeApp(firebaseConfig);
export const db = getDatabase(app);
export const auth = getAuth(app);