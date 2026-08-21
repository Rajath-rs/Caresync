# CareSync Hospital Dashboard - Setup & Testing Guide

## 🔧 System Overview

The CareSync application uses Firebase Firestore for data storage. Here's the required Firestore structure:

## 📊 Firestore Database Structure

### 1. **Hospitals Collection** (`/hospitals`)
```
/hospitals/{hospitalId}
├── hospitalName: String
├── adminName: String
├── adminEmail: String
├── phone: String
├── address: String
├── city: String
├── state: String
├── pincode: String
├── totalBeds: Number
├── createdAt: Timestamp
└── subcollections:
    ├── /beds/{bedId}
    ├── /doctors/{doctorId}
    ├── /appointments/{appointmentId}
    ├── /ambulances/{ambulanceId}
    └── /emergencyAlerts/{alertId}
```

### 2. **Beds Subcollection** (`/hospitals/{hospitalId}/beds`)
```
{bedId}:
├── bedNumber: String
├── category: String (ICU, General, Emergency, etc.)
├── status: String (Available, Occupied)
├── floor: Number
├── ward: String
└── createdAt: Timestamp
```

### 3. **Doctors Subcollection** (`/hospitals/{hospitalId}/doctors`)
```
{doctorId}:
├── name: String
├── specialization: String
├── qualifications: String
├── phone: String
├── email: String
├── licenseNumber: String
├── availableBeds: Number
├── status: String (Available, Busy, On Leave)
└── createdAt: Timestamp
```

### 4. **Ambulances Subcollection** (`/hospitals/{hospitalId}/ambulances`)
```
{ambulanceId}:
├── vehicleNumber: String
├── type: String (BLS, ALS)
├── driverName: String
├── driverPhone: String
├── driverLicense: String
├── driverId: String (Reference to driverAuth)
├── licenseExpiry: String
├── model: String
├── year: Number
├── insuranceNumber: String
├── insuranceExpiry: String
├── rcNumber: String
├── rcExpiry: String
├── status: String (Available, Busy, Offline)
├── equipment: Array<String>
├── hospitalId: String
├── currentDriver: String
├── lastLogin: Timestamp
├── createdAt: Timestamp
└── updatedAt: Timestamp
```

### 5. **Driver Authentication** (`/driverAuth`)
```
{driverId}:
├── password: String (e.g., "driver123")
├── hospitalId: String
├── ambulanceId: String (Reference to ambulance document)
└── createdAt: Timestamp
```

### 6. **Emergency Alerts** (`/hospitals/{hospitalId}/emergencyAlerts`)
```
{alertId}:
├── patientName: String
├── patientPhone: String
├── patientLocation: String
├── emergencyType: String
├── description: String
├── severity: String (Critical, Urgent)
├── status: String (pending, accepted, declined)
├── timestamp: Timestamp
├── acceptedBy: String (Driver Name)
├── acceptedAt: Timestamp
└── assignedAmbulance: String
```

## 🚀 Setup Instructions

### Step 1: Register a Hospital
1. Go to `register.html`
2. Fill in hospital details:
   - Hospital Name
   - Admin Name
   - Email
   - Phone
   - Address, City, State, Pincode
   - Total Beds
   - Strong Password
3. Click "Register"
4. Hospital data is created in `/hospitals/{hospitalId}`

### Step 2: Login to Hospital Dashboard
1. Go to `index.html`
2. Enter hospital email and password
3. Click "Login"
4. You'll be redirected to `dashboard.html`

### Step 3: Register an Ambulance (This creates driver credentials)
1. In the Dashboard, go to "Ambulance Fleet"
2. Click "Register New Ambulance"
3. Fill in ambulance details:
   - Vehicle Number (e.g., "AMB-001")
   - Ambulance Type (BLS or ALS)
   - Driver Name
   - Driver Phone
   - Driver License Number
   - Vehicle Model and Year
   - Insurance details
   - RC details
   - Select Equipment
4. Click "Register"
5. **IMPORTANT**: A dialog will show the driver credentials:
   - **Driver ID** (e.g., "DRV025189237")
   - **Password** (Default: "driver123")
6. Share these credentials with the ambulance driver

### Step 4: Driver Login
1. Go to `driver-portal.html`
2. Enter:
   - Driver ID (from Step 3)
   - Password (Default: "driver123")
3. Click "Login"
4. You'll be redirected to `driver-dashboard.html`

## 🔑 Test Credentials Example

Once you register an ambulance in the dashboard, you'll receive credentials like:

```
📋 Driver ID: DRV025189237
🔑 Password: driver123
```

Use these to login at `driver-portal.html`.

## 🐛 Troubleshooting

### "Driver ID not found" Error
**Cause**: The driver authentication record doesn't exist in the `driverAuth` collection.

**Solution**: 
1. Make sure you've registered an ambulance in the hospital dashboard
2. Copy the Driver ID from the success dialog
3. Wait a moment for Firestore to sync
4. Try logging in again

### "Invalid password" Error
**Cause**: Password doesn't match the one stored in `driverAuth`.

**Solution**:
1. Use the default password: `driver123`
2. Or check the password shown in the ambulance registration dialog
3. Password is case-sensitive

### Ambulance data not loading
**Cause**: Firestore query failure or missing permissions.

**Solution**:
1. Check Firebase console for errors
2. Verify Firestore rules allow read/write access
3. Check that `hospitalId` is correctly stored in `sessionStorage`
4. Open browser console (F12) to see detailed error messages

## 📱 Features Checklist

### Hospital Dashboard Features
- ✅ View Statistics (Patients, Doctors, Appointments, Beds)
- ✅ Bed Management (Add, Edit, Delete)
- ✅ Doctor Management (Add, Edit, Delete)
- ✅ Appointment Management (Add, Edit, Delete)
- ✅ Ambulance Fleet Management (Register, Edit, Delete)
- ✅ Profile Management (View, Edit)
- ✅ Settings
- ✅ Logout with confirmation

### Driver Dashboard Features
- ✅ View Current Status (Available, Busy, Offline)
- ✅ Update Status
- ✅ View Emergency Alerts (Real-time)
- ✅ Accept/Decline Emergency Calls
- ✅ Sidebar Navigation
- ✅ Logout with confirmation

## 🎨 UI Improvements Made
- ✅ Sidebar icons are now flexible and properly aligned (24px size)
- ✅ Icons scale up on hover (1.2x) for better recognition
- ✅ Logout button added with icon and styling
- ✅ Removed redundant code and debug logs
- ✅ All functions are implemented and working

## 📝 Important Notes

1. **Passwords**: Default password for drivers is `driver123`. Change this in production.
2. **Firestore Rules**: Ensure proper security rules are set in Firebase console.
3. **Session Storage**: Uses `sessionStorage` for temporary credential storage (not persistent across browser close).
4. **Real-time Updates**: Emergency alerts use Firestore listeners for real-time updates.
5. **Timestamps**: All timestamps are server-side for consistency.

## 🔒 Security Notes

- Never store sensitive data in `localStorage` (it persists)
- Use `sessionStorage` for temporary user sessions
- Implement proper Firebase authentication rules
- In production, replace hardcoded default passwords with secure generation
- Use HTTPS for all connections

## 📞 Support

If you encounter issues:
1. Check browser console (F12) for error messages
2. Verify Firebase project credentials in `js/firebase-config.js`
3. Check Firestore database for correct data structure
4. Ensure Firestore security rules allow appropriate access

---

**Last Updated**: November 18, 2025
**Version**: 1.0
