# 🔍 Driver Portal Login - Troubleshooting Checklist

## Problem: "Driver ID not found" Error

### ✅ Checklist to Resolve:

#### 1. **Verify Ambulance Registration**
   - [ ] Go to hospital dashboard (`dashboard.html`)
   - [ ] Navigate to "Ambulance Fleet" section
   - [ ] Click "Register New Ambulance"
   - [ ] Fill in all required fields (especially Driver Name, Driver License)
   - [ ] Click "Register"
   - [ ] **COPY the Driver ID from the success popup** (looks like: `DRV025189237`)

#### 2. **Verify Data in Firestore**
   - [ ] Go to Firebase Console (https://console.firebase.google.com)
   - [ ] Select your project: `caresync-2e5d4`
   - [ ] Go to Firestore Database
   - [ ] Check these collections exist:
     - [ ] `/driverAuth/{driverId}` - Should contain password, hospitalId, ambulanceId
     - [ ] `/hospitals/{hospitalId}/ambulances/{ambulanceId}` - Should contain ambulance details

#### 3. **Try Login with Correct Credentials**
   - [ ] Driver ID: Use the ID from ambulance registration (e.g., `DRV025189237`)
   - [ ] Password: `driver123` (default)
   - [ ] Check for typos (Driver IDs are case-sensitive)

#### 4. **Verify Browser Settings**
   - [ ] Check that cookies/storage are enabled
   - [ ] Clear browser cache (Ctrl+Shift+Delete)
   - [ ] Try in an incognito/private window
   - [ ] Check browser console (F12) for any JavaScript errors

#### 5. **Check Firebase Configuration**
   - [ ] Verify `js/firebase-config.js` has correct credentials:
     ```javascript
     projectId: "caresync-2e5d4"
     authDomain: "caresync-2e5d4.firebaseapp.com"
     ```
   - [ ] Check that Firebase is loaded before login attempt
   - [ ] Look for any Firebase initialization errors in console

## Problem: "Invalid password" Error

### ✅ Quick Fixes:

1. **Verify Password**
   - [ ] Default password is: `driver123` (exactly 10 characters)
   - [ ] Check CAPS LOCK is off
   - [ ] Ensure no extra spaces before/after password
   - [ ] Look at the ambulance registration dialog for the exact password shown

2. **Reset Password in Firestore**
   - [ ] Go to Firebase Console
   - [ ] Navigate to `/driverAuth/{yourDriverId}`
   - [ ] Edit the `password` field to: `driver123`
   - [ ] Save

3. **Test with Different Browser**
   - [ ] Try Chrome, Firefox, Safari, or Edge
   - [ ] This rules out browser-specific issues

## Expected Login Flow

```
1. User enters Driver ID and Password
   ↓
2. System checks `/driverAuth/{driverId}`
   ↓
3. If exists → Verify password matches
   ↓
4. If password correct → Get ambulance data from `/hospitals/{hospitalId}/ambulances/{ambulanceId}`
   ↓
5. If ambulance exists → Store session data
   ↓
6. Redirect to driver-dashboard.html
```

## Console Messages Guide

### ✅ Success Flow (Check console with F12)
```
✅ Firebase initialized
✅ Firebase config loaded
✅ Offline persistence enabled
🔍 Attempting driver login...
Driver ID: DRV025189237
✅ Driver auth found
✅ Ambulance data found: AMB-001
✅ Driver logged in successfully!
```

### ❌ Error Flow
```
🔍 Attempting driver login...
Driver ID: DRV025189237
❌ Login error: Error: Driver ID not found. Please check your Driver ID.
```

## Video Test Steps

1. **Register Hospital** (if not done yet)
   - Go to `register.html`
   - Fill all fields → Click "Register"
   - You'll be logged into dashboard

2. **Register Ambulance** (Creates driver credentials)
   - From dashboard, go to "Ambulance Fleet"
   - Click "Register New Ambulance"
   - Fill all details
   - Click "Register"
   - **Save the Driver ID and Password shown in dialog**

3. **Test Driver Login**
   - Go to `driver-portal.html`
   - Enter the Driver ID and Password from step 2
   - Click "Login"
   - Should redirect to `driver-dashboard.html`

4. **Verify Dashboard**
   - Check if driver name appears in header
   - Check if ambulance number appears
   - Try changing status (Available, Busy, Offline)
   - Test logout button

## Database Structure Verification

### In Firebase Console, you should see:

```
caresync-2e5d4 (project)
├── hospitals (collection)
│   └── {hospitalId} (document)
│       ├── hospitalName: "Your Hospital Name"
│       ├── adminName: "Your Name"
│       ├── ambulances (subcollection)
│       │   └── {ambulanceId} (document)
│       │       ├── vehicleNumber: "AMB-001"
│       │       ├── driverName: "Driver Name"
│       │       ├── driverId: "DRV025189237"
│       │       └── ...
│       └── ... (other subcollections)
│
└── driverAuth (collection)
    └── DRV025189237 (document)
        ├── password: "driver123"
        ├── hospitalId: "{hospitalId}"
        ├── ambulanceId: "{ambulanceId}"
        └── createdAt: timestamp
```

## Quick Debug Script

Run this in browser console (F12) to check setup:

```javascript
// Check Firebase
console.log('Firebase init:', firebase.apps.length > 0);
console.log('Firestore available:', typeof db !== 'undefined');

// Test query
db.collection('driverAuth').doc('DRV025189237').get()
  .then(doc => {
    if (doc.exists) {
      console.log('✅ Driver found:', doc.data());
    } else {
      console.log('❌ Driver not found');
    }
  })
  .catch(err => console.error('Query error:', err));
```

## Contact Support

If issues persist:
1. Check Firebase Console for any errors/warnings
2. Verify Firestore security rules allow read/write
3. Check that date/time on your computer is correct
4. Try the "Clear cache and reload" option
5. Check if `SETUP_GUIDE.md` has additional information

---

**Last Updated**: November 18, 2025
