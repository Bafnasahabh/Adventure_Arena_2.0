import { initializeApp } from "https://www.gstatic.com/firebasejs/11.6.0/firebase-app.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/11.6.0/firebase-firestore.js";

const firebaseConfig = {
    apiKey: "AIzaSyDKMpPt5WZBED-uTmsEgTpy-R1rPjxPC08",
    authDomain: "treasure-hunt-2k25.firebaseapp.com",
    projectId: "treasure-hunt-2k25",
    storageBucket: "treasure-hunt-2k25.appspot.com",
    messagingSenderId: "514195791012",
    appId: "1:514195791012:web:20932a0a1cefe4b89c5a31",
    measurementId: "G-8WJF55P3YL"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

export { db };
