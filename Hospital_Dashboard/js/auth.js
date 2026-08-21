// ==========================================
// CARESYNC - AUTHENTICATION & REGISTRATION
// COMPLETE VERSION WITH ALL FEATURES
// ==========================================

'use strict';

// ==========================================
// AUTH STATE MANAGEMENT
// ==========================================

// Check if user is already logged in and redirect accordingly
auth.onAuthStateChanged((user) => {
    const currentPage = window.location.pathname;
    
    if (user) {
        // User is logged in
        console.log('✅ User authenticated:', user.email);
        
        // If on login/register page, redirect to dashboard
        if (currentPage.includes('index.html') || 
            currentPage.includes('register.html') || 
            currentPage === '/' || 
            currentPage.endsWith('/')) {
            console.log('↪️ Redirecting to dashboard...');
            window.location.replace('dashboard.html');
        }
    } else {
        // User is not logged in
        console.log('⚠️ No authenticated user');
        
        // If on protected page, redirect to login
        if (currentPage.includes('dashboard.html')) {
            console.log('↪️ Redirecting to login...');
            window.location.replace('index.html');
        }
    }
});

// ==========================================
// LOGIN FUNCTIONALITY
// ==========================================

const loginForm = document.getElementById('loginForm');
if (loginForm) {
    console.log('📝 Login form found');
    
    // Password visibility toggle
    const togglePassword = document.getElementById('togglePassword');
    const passwordInput = document.getElementById('password');
    
    if (togglePassword && passwordInput) {
        togglePassword.addEventListener('click', () => {
            const type = passwordInput.type === 'password' ? 'text' : 'password';
            passwordInput.type = type;
            
            const icon = togglePassword.querySelector('i');
            if (icon) {
                icon.classList.toggle('fa-eye');
                icon.classList.toggle('fa-eye-slash');
            }
        });
    }
    
    // Remember me functionality
    const savedEmail = localStorage.getItem('rememberedEmail');
    if (savedEmail) {
        const emailInput = document.getElementById('email');
        const rememberCheckbox = document.getElementById('rememberMe');
        
        if (emailInput) emailInput.value = savedEmail;
        if (rememberCheckbox) rememberCheckbox.checked = true;
    }
    
    // Login form submission
    loginForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const email = document.getElementById('email')?.value.trim();
        const password = document.getElementById('password')?.value;
        const rememberMe = document.getElementById('rememberMe')?.checked;
        
        // Validation
        if (!email || !password) {
            showMessage('Please fill in all fields', 'error');
            return;
        }
        
        showLoading(true);
        
        try {
            console.log('🔐 Attempting login for:', email);
            
            // Sign in with Firebase Authentication
            const userCredential = await auth.signInWithEmailAndPassword(email, password);
            const user = userCredential.user;
            
            console.log('✅ Firebase authentication successful');
            
            // Verify hospital data exists in Firestore
            const hospitalDoc = await db.collection('hospitals').doc(user.uid).get();
            
            if (!hospitalDoc.exists) {
                throw new Error('Hospital profile not found. Please contact support.');
            }
            
            const hospitalData = hospitalDoc.data();
            console.log('✅ Hospital data loaded:', hospitalData.hospitalName);
            
            // Store hospital info in session and local storage
            sessionStorage.setItem('hospitalId', user.uid);
            sessionStorage.setItem('hospitalName', hospitalData.hospitalName);
            sessionStorage.setItem('hospitalEmail', hospitalData.email);
            sessionStorage.setItem('isLoggedIn', 'true');
            
            localStorage.setItem('hospitalId', user.uid);
            
            // Handle "Remember Me"
            if (rememberMe) {
                localStorage.setItem('rememberedEmail', email);
            } else {
                localStorage.removeItem('rememberedEmail');
            }
            
            showMessage('✅ Login successful! Redirecting...', 'success');
            
            // Redirect to dashboard
            setTimeout(() => {
                window.location.href = 'dashboard.html';
            }, 1000);
            
        } catch (error) {
            console.error('❌ Login error:', error);
            
            let errorMessage = 'Login failed. ';
            
            // Handle specific Firebase errors
            switch (error.code) {
                case 'auth/user-not-found':
                    errorMessage += 'No account found with this email address.';
                    break;
                case 'auth/wrong-password':
                    errorMessage += 'Incorrect password. Please try again.';
                    break;
                case 'auth/invalid-email':
                    errorMessage += 'Invalid email address format.';
                    break;
                case 'auth/user-disabled':
                    errorMessage += 'This account has been disabled.';
                    break;
                case 'auth/too-many-requests':
                    errorMessage += 'Too many failed attempts. Please try again later.';
                    break;
                default:
                    errorMessage += error.message;
            }
            
            showMessage(errorMessage, 'error');
            showLoading(false);
        }
    });
}

// ==========================================
// REGISTRATION FUNCTIONALITY
// ==========================================

const registerForm = document.getElementById('registrationForm');
if (registerForm) {
    console.log('📝 Registration form found');
    
    let currentStep = 1;
    const totalSteps = 3;
    
    // Step navigation functions (called from HTML)
    window.nextStep = function() {
        if (validateCurrentStep()) {
            if (currentStep < totalSteps) {
                currentStep++;
                updateStepDisplay();
            }
        }
    };
    
    window.prevStep = function() {
        if (currentStep > 1) {
            currentStep--;
            updateStepDisplay();
        }
    };
    
    function updateStepDisplay() {
        // Update step indicators
        document.querySelectorAll('.step').forEach((step, index) => {
            const stepNum = index + 1;
            
            if (stepNum < currentStep) {
                step.classList.add('completed');
                step.classList.remove('active');
            } else if (stepNum === currentStep) {
                step.classList.add('active');
                step.classList.remove('completed');
            } else {
                step.classList.remove('active', 'completed');
            }
        });
        
        // Update form steps
        document.querySelectorAll('.form-step').forEach(step => {
            step.classList.remove('active');
            if (parseInt(step.dataset.step) === currentStep) {
                step.classList.add('active');
            }
        });
        
        // Update progress line
        const progressLine = document.getElementById('progressLine');
        if (progressLine) {
            const progressPercentage = ((currentStep - 1) / (totalSteps - 1)) * 100;
            progressLine.style.width = `${progressPercentage}%`;
        }
        
        // Scroll to top
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }
    
    function validateCurrentStep() {
        const currentStepElement = document.querySelector(`.form-step[data-step="${currentStep}"]`);
        const inputs = currentStepElement.querySelectorAll('input[required], select[required], textarea[required]');
        
        for (let input of inputs) {
            if (!input.value.trim()) {
                input.focus();
                showMessage(`Please fill in: ${input.previousElementSibling?.textContent || 'required field'}`, 'error');
                return false;
            }
            
            // Validate specific fields
            if (input.type === 'email' && !isValidEmail(input.value)) {
                input.focus();
                showMessage('Please enter a valid email address', 'error');
                return false;
            }
            
            if (input.name === 'hfrNumber' && !isValidHFRNumber(input.value)) {
                input.focus();
                showMessage('HFR Number must be 12-14 characters', 'error');
                return false;
            }
            
            if (input.name === 'pincode' && input.value.length !== 6) {
                input.focus();
                showMessage('Pincode must be 6 digits', 'error');
                return false;
            }
            
            if ((input.name === 'phone' || input.name === 'emergencyContact') && input.value.length !== 10) {
                input.focus();
                showMessage('Phone number must be 10 digits', 'error');
                return false;
            }
        }
        
        return true;
    }
    
    // Real-time input formatting
    const hfrNumberInput = document.getElementById('hfrNumber');
    if (hfrNumberInput) {
        hfrNumberInput.addEventListener('input', (e) => {
            e.target.value = e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 14);
        });
    }
    
    ['phone', 'emergencyContact'].forEach(id => {
        const input = document.getElementById(id);
        if (input) {
            input.addEventListener('input', (e) => {
                e.target.value = e.target.value.replace(/\D/g, '').slice(0, 10);
            });
        }
    });
    
    const pincodeInput = document.getElementById('pincode');
    if (pincodeInput) {
        pincodeInput.addEventListener('input', (e) => {
            e.target.value = e.target.value.replace(/\D/g, '').slice(0, 6);
        });
    }
    
    // Password strength indicator
    const passwordInput = document.getElementById('password');
    if (passwordInput) {
        passwordInput.addEventListener('input', (e) => {
            const password = e.target.value;
            const strength = calculatePasswordStrength(password);
            updatePasswordStrengthUI(strength);
        });
    }
    
    // Registration form submission
    registerForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        // Final validation
        const password = document.getElementById('password')?.value;
        const confirmPassword = document.getElementById('confirmPassword')?.value;
        const terms = document.getElementById('terms')?.checked;
        
        if (password !== confirmPassword) {
            showMessage('Passwords do not match!', 'error');
            return;
        }
        
        if (!terms) {
            showMessage('Please accept the Terms & Conditions', 'error');
            return;
        }
        
        if (password.length < 8) {
            showMessage('Password must be at least 8 characters long', 'error');
            return;
        }
        
        showLoading(true);
        
        try {
            // Collect all form data
            const formData = {
                hospitalName: document.getElementById('hospitalName')?.value.trim(),
                hfrNumber: document.getElementById('hfrNumber')?.value.trim(),
                address: document.getElementById('address')?.value.trim(),
                city: document.getElementById('city')?.value.trim(),
                state: document.getElementById('state')?.value.trim(),
                pincode: document.getElementById('pincode')?.value.trim(),
                adminName: document.getElementById('adminName')?.value.trim(),
                phone: document.getElementById('phone')?.value.trim(),
                emergencyContact: document.getElementById('emergencyContact')?.value.trim(),
                email: document.getElementById('email')?.value.trim(),
            };
            
            console.log('📝 Registering hospital:', formData.hospitalName);
            
            // Check if HFR number already exists
            const hfrCheck = await db.collection('hospitals')
                .where('hfrNumber', '==', formData.hfrNumber)
                .get();
            
            if (!hfrCheck.empty) {
                throw new Error('This HFR Number is already registered. Please contact support if you believe this is an error.');
            }
            
            // Create Firebase Authentication user
            const userCredential = await auth.createUserWithEmailAndPassword(formData.email, password);
            const user = userCredential.user;
            
            console.log('✅ User account created:', user.uid);
            
            // Create hospital document in Firestore
            await db.collection('hospitals').doc(user.uid).set({
                ...formData,
                status: 'active',
                verified: false,
                createdAt: firebase.firestore.FieldValue.serverTimestamp(),
                updatedAt: firebase.firestore.FieldValue.serverTimestamp()
            });
            
            console.log('✅ Hospital document created');
            
            // Initialize default bed categories
            const bedCategories = [
                { id: 'general', name: 'General Ward' },
                { id: 'icu', name: 'ICU' },
                { id: 'emergency', name: 'Emergency' },
                { id: 'private', name: 'Private' }
            ];
            
            const batch = db.batch();
            
            bedCategories.forEach(category => {
                const bedRef = db.collection('hospitals')
                    .doc(user.uid)
                    .collection('beds')
                    .doc(category.id);
                
                batch.set(bedRef, {
                    category: category.id,
                    categoryName: category.name,
                    total: 0,
                    available: 0,
                    occupied: 0,
                    createdAt: firebase.firestore.FieldValue.serverTimestamp()
                });
            });
            
            await batch.commit();
            console.log('✅ Default bed categories initialized');
            
            // Store session data
            sessionStorage.setItem('hospitalId', user.uid);
            sessionStorage.setItem('hospitalName', formData.hospitalName);
            sessionStorage.setItem('isLoggedIn', 'true');
            
            showMessage('✅ Registration successful! Redirecting to dashboard...', 'success');
            
            // Redirect to dashboard
            setTimeout(() => {
                window.location.href = 'dashboard.html';
            }, 2000);
            
        } catch (error) {
            console.error('❌ Registration error:', error);
            
            let errorMessage = 'Registration failed. ';
            
            switch (error.code) {
                case 'auth/email-already-in-use':
                    errorMessage += 'This email is already registered. Please login or use a different email.';
                    break;
                case 'auth/invalid-email':
                    errorMessage += 'Invalid email address format.';
                    break;
                case 'auth/weak-password':
                    errorMessage += 'Password is too weak. Please use a stronger password.';
                    break;
                case 'auth/operation-not-allowed':
                    errorMessage += 'Registration is currently disabled. Please contact support.';
                    break;
                default:
                    errorMessage += error.message;
            }
            
            showMessage(errorMessage, 'error');
            showLoading(false);
        }
    });
    
    // Initialize display
    updateStepDisplay();
}

// ==========================================
// LOGOUT FUNCTIONALITY
// ==========================================

window.logout = async function() {
    if (confirm('Are you sure you want to logout?')) {
        try {
            await auth.signOut();
            sessionStorage.clear();
            localStorage.removeItem('hospitalId');
            console.log('✅ Logged out successfully');
            window.location.href = 'index.html';
        } catch (error) {
            console.error('❌ Logout error:', error);
            showMessage('Logout failed. Please try again.', 'error');
        }
    }
};

// ==========================================
// UTILITY FUNCTIONS
// ==========================================

function showLoading(show) {
    const overlay = document.getElementById('loadingOverlay');
    if (overlay) {
        if (show) {
            overlay.classList.add('show');
            overlay.classList.remove('hidden');
        } else {
            overlay.classList.remove('show');
            overlay.classList.add('hidden');
        }
    }
}

function showMessage(message, type = 'info') {
    const messageBox = document.getElementById('messageBox');
    
    if (messageBox) {
        messageBox.textContent = message;
        messageBox.className = `message ${type} show`;
        
        setTimeout(() => {
            messageBox.classList.remove('show');
        }, 5000);
    } else {
        // Fallback to alert if messageBox doesn't exist
        alert(message);
    }
    
    // Also log to console
    console.log(`${type.toUpperCase()}: ${message}`);
}

function isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}

function isValidHFRNumber(hfrNumber) {
    // HFR number should be 12-14 alphanumeric characters
    return /^[A-Z0-9]{12,14}$/.test(hfrNumber);
}

function calculatePasswordStrength(password) {
    let strength = 0;
    
    if (password.length >= 8) strength++;
    if (password.length >= 12) strength++;
    if (/[a-z]/.test(password) && /[A-Z]/.test(password)) strength++;
    if (/\d/.test(password)) strength++;
    if (/[^a-zA-Z\d]/.test(password)) strength++;
    
    return strength;
}

function updatePasswordStrengthUI(strength) {
    const strengthBar = document.getElementById('passwordStrength');
    if (!strengthBar) return;
    
    strengthBar.className = 'password-strength';
    
    if (strength === 0) {
        strengthBar.style.display = 'none';
    } else {
        strengthBar.style.display = 'block';
        
        if (strength <= 2) {
            strengthBar.classList.add('weak');
            strengthBar.textContent = 'Weak';
        } else if (strength <= 4) {
            strengthBar.classList.add('medium');
            strengthBar.textContent = 'Medium';
        } else {
            strengthBar.classList.add('strong');
            strengthBar.textContent = 'Strong';
        }
    }
}

// ==========================================
// INITIALIZATION
// ==========================================

console.log('✅ Auth.js loaded and initialized');

// Check for existing session on page load
document.addEventListener('DOMContentLoaded', () => {
    const isLoggedIn = sessionStorage.getItem('isLoggedIn');
    const hospitalId = sessionStorage.getItem('hospitalId');
    
    if (isLoggedIn && hospitalId) {
        console.log('ℹ️ Active session found for hospital:', hospitalId);
    } else {
        console.log('ℹ️ No active session');
    }
});
