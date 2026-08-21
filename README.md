# CareSync

**CareSync** is an AI-enhanced healthcare ecosystem designed to connect patients, doctors, hospitals, and emergency services through a unified digital platform.

The project consists of a **Flutter-based healthcare application** and a **web-based Hospital Dashboard**, providing different interfaces for patients, doctors, hospital staff, and other healthcare operations.

---

## 📌 Project Overview

CareSync aims to simplify healthcare management by bringing essential healthcare services into a single ecosystem.

The platform provides features such as:

* Patient and doctor authentication
* Patient medical records
* Doctor appointments and schedules
* Doctor and patient communication
* Medical chat functionality
* Patient messaging
* Doctor analytics
* Hospital dashboard
* Driver/ambulance portal
* Firebase-based backend services
* Healthcare data management

---

## 🏗️ Project Structure

```text
Caresync/
│
├── caresync/
│   ├── android/
│   ├── ios/
│   ├── lib/
│   ├── linux/
│   ├── macos/
│   ├── web/
│   ├── windows/
│   ├── functions/
│   ├── pubspec.yaml
│   └── README.md
│
├── Hospital_Dashboard/
│   ├── css/
│   ├── js/
│   ├── dashboard.html
│   ├── driver-dashboard.html
│   ├── driver-portal.html
│   ├── index.html
│   ├── register.html
│   └── README.md
│
└── .gitignore
```

---

# 📱 CareSync Flutter Application

The `caresync` directory contains the main Flutter application.

### Technologies

* **Flutter**
* **Dart**
* **Firebase**
* **Cloud Firestore**
* **Firebase Authentication**
* **Firebase Cloud Functions**

### Main Features

#### 👤 Patient Module

* Patient registration and login
* Patient home dashboard
* Medical records
* Appointments
* Patient messaging
* Doctor communication
* Medical chat

#### 👨‍⚕️ Doctor Module

* Doctor authentication
* Doctor dashboard
* Appointment management
* Doctor schedule
* Patient medical records
* Doctor messaging
* Doctor chat
* Analytics

#### 💬 Communication

CareSync includes communication features that allow patients and doctors to interact through dedicated chat and messaging interfaces.

#### 📋 Medical Records

Patients and doctors can access medical information through the medical records module.

#### 📅 Appointments

The application provides appointment-related functionality for managing interactions between patients and doctors.

---

# 🏥 Hospital Dashboard

The `Hospital_Dashboard` directory contains the web-based hospital management interface.

### Technologies

* HTML5
* CSS3
* JavaScript
* Firebase
* Vercel configuration

### Dashboard Features

* Hospital dashboard
* Authentication
* Registration
* Driver portal
* Driver dashboard
* Dashboard management
* Firebase integration

### Main Pages

```text
index.html
dashboard.html
register.html
driver-dashboard.html
driver-portal.html
```

---

# 🔥 Firebase

CareSync uses Firebase services for backend functionality.

The Flutter application contains Firebase configuration and Cloud Functions:

```text
caresync/
├── firebase.json
├── .firebaserc
└── functions/
```

The application also includes:

```text
lib/firebase_options.dart
```

> **Important:** Firebase credentials, API keys, passwords, and environment variables should never be committed to a public repository.

The project excludes sensitive environment configuration such as:

```text
Hospital_Dashboard/.env
```

through `.gitignore`.

---

# 🚀 Getting Started

## Prerequisites

Before running the project, install:

* Flutter SDK
* Dart SDK
* Android Studio or another Flutter-compatible IDE
* Git
* Node.js and npm
* Firebase CLI (if Firebase functions/deployment are required)

Verify Flutter installation:

```bash
flutter doctor
```

---

# 📱 Running the Flutter Application

Navigate to the Flutter project:

```bash
cd caresync
```

Install dependencies:

```bash
flutter pub get
```

Run the application:

```bash
flutter run
```

To see available devices:

```bash
flutter devices
```

You can then run the application on an Android device, emulator, web browser, or another supported platform.

---

# 🏥 Running the Hospital Dashboard

Navigate to:

```bash
cd Hospital_Dashboard
```

The dashboard consists primarily of HTML, CSS, and JavaScript files.

You can open:

```text
index.html
```

using a browser or use a local development server.

For example, with VS Code, the **Live Server** extension can be used to launch the dashboard locally.

---

# ⚙️ Firebase Functions

The Flutter project contains Firebase Cloud Functions under:

```text
caresync/functions
```

Navigate to the functions directory:

```bash
cd caresync/functions
```

Install dependencies:

```bash
npm install
```

Firebase functions can then be deployed using the Firebase CLI when the project is configured with the appropriate Firebase project.

---

# 🔐 Security

Do not commit sensitive information such as:

* API keys
* Firebase private credentials
* Passwords
* `.env` files
* Service account credentials
* Private tokens

Sensitive environment files should remain local.

For example:

```text
Hospital_Dashboard/.env
```

is excluded from the repository.

---

# 📂 Repository Organization

The repository intentionally keeps the two major components separate:

| Directory                 | Purpose                         |
| ------------------------- | ------------------------------- |
| `caresync/`               | Flutter healthcare application  |
| `Hospital_Dashboard/`     | Web-based hospital dashboard    |
| `caresync/lib/`           | Flutter application source code |
| `caresync/functions/`     | Firebase Cloud Functions        |
| `Hospital_Dashboard/css/` | Dashboard styles                |
| `Hospital_Dashboard/js/`  | Dashboard JavaScript            |

---

# 🎯 Future Scope

Potential future improvements include:

* AI-powered clinical decision support
* Advanced patient analytics
* Ambulance GPS tracking
* Emergency SOS services
* Hospital bed availability
* Insurance integration
* Digital health records
* AI-assisted diagnosis support
* Improved hospital and laboratory integration
* Real-time notifications
* Advanced healthcare analytics

---

# 🤝 Contributing

Contributions and improvements are welcome.

To contribute:

```bash
git clone <repository-url>
cd Caresync
```

Create a new branch:

```bash
git checkout -b feature/your-feature
```

Make your changes and commit:

```bash
git add .
git commit -m "Add your feature"
```

Push the branch:

```bash
git push origin feature/your-feature
```

Then create a Pull Request on GitHub.

---

# 📄 License

This project does not currently specify a license.

---

## 👨‍💻 Project

**CareSync – AI-Enhanced Healthcare Ecosystem**

A unified platform connecting patients, doctors, hospitals, and healthcare services through modern mobile and web technologies.
