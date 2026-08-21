// ==========================================
// FIREBASE CONFIGURATION - SINGLE FILE
// ==========================================

const firebaseConfig = {
    apiKey: "AIzaSyBnqbxn9N4J1lOOh7pDP7StcTfuM16mBTs",
    authDomain: "caresync-2e5d4.firebaseapp.com",
    projectId: "caresync-2e5d4",
    storageBucket: "caresync-2e5d4.firebasestorage.app",
    messagingSenderId: "588308758613",
    appId: "1:588308758613:web:af393fd9804841cce294dc",
    measurementId: "G-WQF201CXDY"
};

// Initialize Firebase
if (!firebase.apps.length) {
    firebase.initializeApp(firebaseConfig);
    console.log('✅ Firebase initialized');
} else {
    console.log('ℹ️ Firebase already initialized');
}

// Export Firebase services
const db = firebase.firestore();

// For hospital dashboard (auth.js uses this)
let auth;
if (typeof firebase.auth === 'function') {
    auth = firebase.auth();
}

// Enable offline persistence (optional)
db.enablePersistence()
    .then(() => console.log('✅ Offline persistence enabled'))
    .catch((err) => {
        if (err.code === 'failed-precondition') {
            console.warn('⚠️ Multiple tabs open');
        } else if (err.code === 'unimplemented') {
            console.warn('⚠️ Browser does not support persistence');
        }
    });

console.log('✅ Firebase config loaded');
