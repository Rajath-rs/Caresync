// ==========================================
// CARESYNC HOSPITAL DASHBOARD - COMPLETE VERSION
// All features included - 1600+ lines
// ==========================================

'use strict';

// ==========================================
// GLOBAL VARIABLES
// ==========================================

let currentUser = null;
let currentHospitalId = null;
let hospitalData = {};

// ==========================================
// INITIALIZATION
// ==========================================

auth.onAuthStateChanged(async (user) => {
    if (user) {
        currentUser = user;
        currentHospitalId = user.uid;
        console.log('✅ User authenticated:', currentUser.email);
        await initializeDashboard();
    } else {
        console.log('⚠️ No authenticated user, redirecting to login');
        window.location.href = 'index.html';
    }
});

async function initializeDashboard() {
    try {
        showLoading(true);

        console.log('🔄 Initializing dashboard for hospital:', currentHospitalId);

        // Load hospital data
        const hospitalDoc = await db.collection('hospitals').doc(currentHospitalId).get();

        if (!hospitalDoc.exists) {
            throw new Error('Hospital data not found');
        }

        hospitalData = hospitalDoc.data();
        console.log('✅ Hospital data loaded:', hospitalData.hospitalName);

        // Update UI with null checks
        const hospitalNameElem = document.getElementById('hospitalName');
        const adminNameElem = document.getElementById('adminName');
        const headerHospitalNameElem = document.getElementById('headerHospitalName');

        if (hospitalNameElem) hospitalNameElem.textContent = hospitalData.hospitalName || 'N/A';
        if (adminNameElem) adminNameElem.textContent = hospitalData.adminName || 'N/A';
        if (headerHospitalNameElem) headerHospitalNameElem.textContent = hospitalData.hospitalName || 'N/A';

        // Setup navigation
        setupNavigation();

        // Setup sidebar toggle
        setupSidebarToggle();

        // Load all data
        await Promise.all([
            loadBeds(),
            loadStatistics(),
            loadDoctors(),
            loadAppointments(),
            loadAmbulances()
        ]);

        showLoading(false);
        displayWelcomeBanner(hospitalData.hospitalName, hospitalData.adminName);  // ✅ NEW
        console.log('✅ Dashboard initialized successfully');

    } catch (error) {
        console.error('❌ Dashboard init error:', error);
        showToast('Error loading dashboard', 'error');
        showLoading(false);

    }
}
// ==========================================
// PROFESSIONAL WELCOME BANNER
// ==========================================

function displayWelcomeBanner(hospitalName, adminName) {
    // Check if banner already exists
    if (document.getElementById('welcomeBanner')) {
        return;
    }

    const mainContent = document.getElementById('mainContent');
    if (!mainContent) return;

    // Create welcome banner
    const banner = document.createElement('div');
    banner.id = 'welcomeBanner';
    banner.className = 'welcome-banner';

    const currentHour = new Date().getHours();
    let greeting = 'Good Morning';
    let icon = '🌅';

    if (currentHour >= 12 && currentHour < 17) {
        greeting = 'Good Afternoon';
        icon = '☀️';
    } else if (currentHour >= 17) {
        greeting = 'Good Evening';
        icon = '🌙';
    }

    banner.innerHTML = `
        <div class="welcome-banner-content">
            <div class="welcome-text">
                <span class="welcome-icon">${icon}</span>
                <div class="welcome-message">
                    <h3>${greeting}, ${adminName || 'Admin'}!</h3>
                    <p>Welcome to ${hospitalName || 'CareSync'} Dashboard</p>
                </div>
            </div>
            <button class="welcome-close" onclick="closeWelcomeBanner()">
                <i class="fas fa-times"></i>
            </button>
        </div>
    `;

    // Insert banner at the top of main content
    mainContent.insertBefore(banner, mainContent.firstChild);

    // Auto-hide after 8 seconds
    setTimeout(() => {
        closeWelcomeBanner();
    }, 8000);
}

function closeWelcomeBanner() {
    const banner = document.getElementById('welcomeBanner');
    if (banner) {
        banner.style.animation = 'slideUp 0.4s ease';
        setTimeout(() => {
            banner.remove();
        }, 400);
    }
}

// Make closeWelcomeBanner globally accessible
window.closeWelcomeBanner = closeWelcomeBanner;


// ==========================================
// NAVIGATION & SIDEBAR
// ==========================================

function setupNavigation() {
    const navItems = document.querySelectorAll('.nav-link');

    navItems.forEach(item => {
        item.addEventListener('click', (e) => {
            e.preventDefault();

            // Get section from onclick or data attribute
            const onclickAttr = item.getAttribute('onclick');
            let sectionName = '';

            if (onclickAttr) {
                const match = onclickAttr.match(/showSection\('(.+?)'\)/);
                if (match && match[1]) {
                    sectionName = match[1];
                }
            }

            if (!sectionName) {
                sectionName = item.getAttribute('data-section');
            }

            if (sectionName) {
                // Update active nav
                navItems.forEach(n => n.classList.remove('active'));
                item.classList.add('active');

                // Show section
                showSection(sectionName);
            }
        });
    });
}

function setupSidebarToggle() {
    const sidebar = document.getElementById('hospitalSidebar');
    const sidebarToggle = document.getElementById('sidebarToggle');
    const mainContent = document.getElementById('mainContent');

    if (sidebarToggle && sidebar && mainContent) {
        sidebarToggle.addEventListener('click', () => {
            sidebar.classList.toggle('collapsed');

            if (sidebar.classList.contains('collapsed')) {
                mainContent.style.marginLeft = '70px';
                localStorage.setItem('sidebarCollapsed', 'true');
            } else {
                mainContent.style.marginLeft = '260px';
                localStorage.setItem('sidebarCollapsed', 'false');
            }

            // Reinitialize feather icons if available
            if (typeof feather !== 'undefined') {
                feather.replace();
            }
        });

        // Restore sidebar state
        const isCollapsed = localStorage.getItem('sidebarCollapsed') === 'true';
        if (isCollapsed) {
            sidebar.classList.add('collapsed');
            mainContent.style.marginLeft = '70px';
        }
    }
}

function showSection(sectionName) {
    console.log('📄 Showing section:', sectionName);

    // Hide all sections
    document.querySelectorAll('.content-section').forEach(s => s.classList.remove('active'));

    // Show selected section
    const section = document.getElementById(sectionName + 'Section');
    if (section) {
        section.classList.add('active');
    } else {
        console.error('Section not found:', sectionName + 'Section');
    }

    // Load section data
    switch (sectionName) {
        case 'overview':
            loadStatistics();
            break;
        case 'beds':
            loadBeds();
            break;
        case 'doctors':
            loadDoctors();
            break;
        case 'appointments':
            loadAppointments();
            break;
        case 'ambulance':
            loadAmbulances();
            break;
    }
}

// Make showSection available globally
window.showSection = showSection;

// ==========================================
// STATISTICS
// ==========================================

async function loadStatistics() {
    try {
        console.log('📊 Loading statistics...');

        const hospitalRef = db.collection('hospitals').doc(currentHospitalId);

        // Count active doctors
        const doctorsSnap = await hospitalRef.collection('doctors')
            .where('status', '==', 'active')
            .get();
        const activeDoctors = doctorsSnap.size;

        // Count today's appointments
        const todayStart = new Date();
        todayStart.setHours(0, 0, 0, 0);
        const todayEnd = new Date();
        todayEnd.setHours(23, 59, 59, 999);

        const appointmentsSnap = await hospitalRef.collection('appointments')
            .where('appointmentDate', '>=', firebase.firestore.Timestamp.fromDate(todayStart))
            .where('appointmentDate', '<=', firebase.firestore.Timestamp.fromDate(todayEnd))
            .get();
        const todayAppointments = appointmentsSnap.size;

        // Count unique patients
        const allAppointmentsSnap = await hospitalRef.collection('appointments').get();
        const uniquePatients = new Set();
        allAppointmentsSnap.forEach(doc => {
            const data = doc.data();
            if (data.patientPhone) {
                uniquePatients.add(data.patientPhone);
            }
        });

        // Count beds
        const bedsSnap = await hospitalRef.collection('beds').get();
        let totalBeds = 0;
        let availableBeds = 0;

        bedsSnap.forEach(doc => {
            const data = doc.data();
            totalBeds += (data.total || 0);
            availableBeds += (data.available || 0);
        });

        // Update UI
        const totalPatientsElem = document.getElementById('totalPatients');
        const activeDoctorsElem = document.getElementById('activeDoctors');
        const todayAppointmentsElem = document.getElementById('todayAppointments');
        const availableBedsElem = document.getElementById('availableBeds');

        if (totalPatientsElem) totalPatientsElem.textContent = uniquePatients.size;
        if (activeDoctorsElem) activeDoctorsElem.textContent = activeDoctors;
        if (todayAppointmentsElem) todayAppointmentsElem.textContent = todayAppointments;
        if (availableBedsElem) availableBedsElem.textContent = availableBeds;

        console.log('✅ Statistics loaded:', {
            activeDoctors,
            todayAppointments,
            uniquePatients: uniquePatients.size,
            availableBeds
        });

    } catch (error) {
        console.error('❌ Error loading statistics:', error);
    }
}

// ==========================================
// BED MANAGEMENT - COMPLETE
// ==========================================

async function loadBeds() {
    try {
        console.log('🛏️ Loading beds...');

        const bedsSnapshot = await db.collection('hospitals')
            .doc(currentHospitalId)
            .collection('beds')
            .get();

        const bedData = {
            general: { total: 0, available: 0, occupied: 0 },
            icu: { total: 0, available: 0, occupied: 0 },
            emergency: { total: 0, available: 0, occupied: 0 },
            private: { total: 0, available: 0, occupied: 0 }
        };

        bedsSnapshot.forEach(doc => {
            const data = doc.data();
            if (bedData[data.category]) {
                bedData[data.category] = {
                    total: data.total || 0,
                    available: data.available || 0,
                    occupied: data.occupied || 0
                };
            }
        });

        updateBedDisplay(bedData);

        console.log('✅ Beds loaded:', bedData);

    } catch (error) {
        console.error('❌ Error loading beds:', error);
    }
}

function updateBedDisplay(bedData) {
    let totalAvailable = 0;

    Object.keys(bedData).forEach(category => {
        const data = bedData[category];

        const totalElem = document.getElementById(category + 'Total');
        const availableElem = document.getElementById(category + 'Available');
        const occupiedElem = document.getElementById(category + 'Occupied');
        const progressElem = document.getElementById(category + 'Progress');

        if (totalElem) totalElem.textContent = data.total;
        if (availableElem) availableElem.textContent = data.available;
        if (occupiedElem) occupiedElem.textContent = data.occupied;

        if (progressElem && data.total > 0) {
            const percent = (data.occupied / data.total) * 100;
            progressElem.style.width = percent + '%';
        }

        totalAvailable += data.available;
    });

    const availableBedsElem = document.getElementById('availableBeds');
    if (availableBedsElem) {
        availableBedsElem.textContent = totalAvailable;
    }
}

// Bed Modal
window.openBedModal = function (category) {
    const modal = document.getElementById('bedModal');
    const title = document.getElementById('bedModalTitle');

    if (title) {
        title.textContent = `Manage ${category.charAt(0).toUpperCase() + category.slice(1)} Beds`;
    }

    // Load current values
    db.collection('hospitals')
        .doc(currentHospitalId)
        .collection('beds')
        .doc(category)
        .get()
        .then(doc => {
            if (doc.exists) {
                const data = doc.data();
                document.getElementById('bedTotalInput').value = data.total || 0;
                document.getElementById('bedAvailableInput').value = data.available || 0;
            }
        });

    modal.classList.add('active');
    modal.dataset.category = category;
};

window.closeBedModal = function () {
    document.getElementById('bedModal').classList.remove('active');
};

// Bed Form
const bedForm = document.getElementById('bedForm');
if (bedForm) {
    bedForm.addEventListener('submit', async (e) => {
        e.preventDefault();

        const modal = document.getElementById('bedModal');
        const category = modal.dataset.category;
        const total = parseInt(document.getElementById('bedTotalInput').value) || 0;
        const available = parseInt(document.getElementById('bedAvailableInput').value) || 0;

        if (available > total) {
            showToast('Available beds cannot exceed total', 'error');
            return;
        }

        try {
            const bedRef = db.collection('hospitals')
                .doc(currentHospitalId)
                .collection('beds')
                .doc(category);

            const payload = {
                category,
                total,
                available,
                occupied: total - available,
                updatedAt: firebase.firestore.FieldValue.serverTimestamp()
            };

            console.log('Saving beds to', bedRef.path, payload);

            await bedRef.set(payload, { merge: true });

            showToast('Beds updated successfully', 'success');
            closeBedModal();
            loadBeds();
            loadStatistics();

        } catch (error) {
            console.error('Update beds error:', error);
            showToast('Error updating beds: ' + error.message, 'error');
        }
    });
}

// ==========================================
// DOCTORS MANAGEMENT - COMPLETE
// ==========================================

async function loadDoctors() {
    const tbody = document.getElementById('doctorsTableBody');
    if (!tbody) {
        console.error('doctorsTableBody not found');
        return;
    }

    tbody.innerHTML = '<tr><td colspan="6" style="text-align:center">Loading...</td></tr>';

    try {
        console.log('👨‍⚕️ Loading doctors...');

        const doctorsSnap = await db.collection('hospitals')
            .doc(currentHospitalId)
            .collection('doctors')
            .orderBy('createdAt', 'desc')
            .get();

        console.log('Doctors found:', doctorsSnap.size);

        if (doctorsSnap.empty) {
            tbody.innerHTML = `
                <tr>
                    <td colspan="6" style="text-align:center; padding: 40px;">
                        <i class="fas fa-user-md" style="font-size: 48px; color: #ccc; margin-bottom: 16px;"></i>
                        <p style="color: #666;">No doctors registered yet.</p>
                        <p style="color: #999; font-size: 14px;">Start by adding your first doctor to the system</p>
                    </td>
                </tr>
            `;
            return;
        }

        tbody.innerHTML = '';

        doctorsSnap.forEach(doc => {
            const doctor = doc.data();
            const doctorId = doc.id;

            const row = `
                <tr>
                    <td>${escapeHtml(doctor.name || 'N/A')}</td>
                    <td>${escapeHtml(doctor.specialization || 'N/A')}</td>
                    <td>${escapeHtml(doctor.phone || 'N/A')}</td>
                    <td>${escapeHtml(doctor.hfrNumber || 'N/A')}</td>
                    <td><span class="status-badge ${doctor.status === 'active' ? 'active' : 'on-leave'}">${doctor.status || 'active'}</span></td>
                    <td>
                        <div class="action-buttons">
                            <button class="btn-edit" onclick="editDoctor('${doctorId}')">
                                <i class="fas fa-edit"></i> Edit
                            </button>
                            <button class="btn-delete" onclick="deleteDoctor('${doctorId}', '${escapeHtml(doctor.name)}')">
                                <i class="fas fa-trash"></i> Delete
                            </button>
                        </div>
                    </td>
                </tr>
            `;

            tbody.innerHTML += row;
        });

        console.log('✅ Doctors loaded:', doctorsSnap.size);

    } catch (error) {
        console.error('❌ Error loading doctors:', error);
        tbody.innerHTML = '<tr><td colspan="6" style="text-align:center; color:red">Error loading doctors</td></tr>';
    }
}

// Open Doctor Modal
window.openDoctorModal = function () {
    const modal = document.getElementById('doctorModal');
    const form = document.getElementById('doctorForm');
    const title = document.getElementById('doctorModalTitle');

    if (modal && form && title) {
        form.reset();
        title.textContent = 'Add New Doctor';
        modal.classList.add('active');
        modal.dataset.doctorId = '';
    }
};

window.closeDoctorModal = function () {
    document.getElementById('doctorModal').classList.remove('active');
};

// Edit Doctor
window.editDoctor = async function (doctorId) {
    try {
        const doc = await db.collection('hospitals')
            .doc(currentHospitalId)
            .collection('doctors')
            .doc(doctorId)
            .get();

        if (!doc.exists) {
            showToast('Doctor not found', 'error');
            return;
        }

        const doctor = doc.data();
        const modal = document.getElementById('doctorModal');
        const form = document.getElementById('doctorForm');
        const title = document.getElementById('doctorModalTitle');

        if (modal && form && title) {
            modal.dataset.doctorId = doctorId;
            title.textContent = 'Edit Doctor';

            form.doctorName.value = doctor.name || '';
            form.doctorEmail.value = doctor.email || '';
            form.doctorPhone.value = doctor.phone || '';
            form.doctorSpecialization.value = doctor.specialization || '';
            form.doctorHfrNumber.value = doctor.hfrNumber || '';
            form.doctorStatus.value = doctor.status || 'active';

            modal.classList.add('active');
        }
    } catch (error) {
        console.error('Error loading doctor:', error);
        showToast('Error loading doctor details', 'error');
    }
};

// Delete Doctor
window.deleteDoctor = async function (doctorId, doctorName) {
    if (!confirm(`Are you sure you want to delete Dr. ${doctorName}?`)) {
        return;
    }

    try {
        showLoading(true);

        await db.collection('hospitals')
            .doc(currentHospitalId)
            .collection('doctors')
            .doc(doctorId)
            .delete();

        showToast('Doctor deleted successfully', 'success');
        loadDoctors();
        loadStatistics();

    } catch (error) {
        console.error('Error deleting doctor:', error);
        showToast('Error deleting doctor: ' + error.message, 'error');
    } finally {
        showLoading(false);
    }
};

// Doctor Form Submit
const doctorForm = document.getElementById('doctorForm');
if (doctorForm) {
    doctorForm.addEventListener('submit', async (e) => {
        e.preventDefault();

        const modal = document.getElementById('doctorModal');
        const doctorId = modal?.dataset.doctorId;

        const doctorData = {
            name: doctorForm.doctorName.value.trim(),
            email: doctorForm.doctorEmail.value.trim(),
            phone: doctorForm.doctorPhone.value.trim(),
            specialization: doctorForm.doctorSpecialization.value,
            hfrNumber: doctorForm.doctorHfrNumber.value.trim().toUpperCase(),
            status: doctorForm.doctorStatus.value,
            updatedAt: firebase.firestore.FieldValue.serverTimestamp()
        };

        try {
            showLoading(true);

            if (doctorId) {
                await db.collection('hospitals')
                    .doc(currentHospitalId)
                    .collection('doctors')
                    .doc(doctorId)
                    .update(doctorData);

                showToast('Doctor updated successfully', 'success');
            } else {
                doctorData.createdAt = firebase.firestore.FieldValue.serverTimestamp();

                await db.collection('hospitals')
                    .doc(currentHospitalId)
                    .collection('doctors')
                    .add(doctorData);

                showToast('Doctor added successfully', 'success');
            }

            closeDoctorModal();
            doctorForm.reset();
            loadDoctors();
            loadStatistics();

        } catch (error) {
            console.error('Error saving doctor:', error);
            showToast('Error saving doctor: ' + error.message, 'error');
        } finally {
            showLoading(false);
        }
    });
}

// ==========================================
// APPOINTMENTS MANAGEMENT - COMPLETE
// ==========================================

async function loadAppointments() {
    const tbody = document.getElementById('appointmentsTableBody');
    if (!tbody) {
        console.error('appointmentsTableBody not found');
        return;
    }

    tbody.innerHTML = '<tr><td colspan="7" style="text-align:center">Loading...</td></tr>';

    try {
        console.log('📅 Loading appointments...');

        const appointmentsSnap = await db.collection('hospitals')
            .doc(currentHospitalId)
            .collection('appointments')
            .orderBy('appointmentDate', 'desc')
            .limit(50)
            .get();

        console.log('Appointments found:', appointmentsSnap.size);

        if (appointmentsSnap.empty) {
            tbody.innerHTML = `
                <tr>
                    <td colspan="7" style="text-align:center; padding: 40px;">
                        <i class="fas fa-calendar-alt" style="font-size: 48px; color: #ccc; margin-bottom: 16px;"></i>
                        <p style="color: #666;">No appointments scheduled yet.</p>
                        <p style="color: #999; font-size: 14px;">Book your first appointment</p>
                    </td>
                </tr>
            `;
            return;
        }

        tbody.innerHTML = '';

        appointmentsSnap.forEach(doc => {
            const apt = doc.data();
            const aptId = doc.id;

            const dateTime = apt.appointmentDate?.toDate();
            const dateTimeStr = dateTime ?
                dateTime.toLocaleString('en-IN', {
                    day: '2-digit',
                    month: 'short',
                    year: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit'
                }) : 'N/A';

            const row = `
                <tr>
                    <td>${escapeHtml(apt.patientName || 'N/A')}</td>
                    <td>${escapeHtml(apt.patientPhone || 'N/A')}</td>
                    <td>${escapeHtml(apt.doctor || 'N/A')}</td>
                    <td>${dateTimeStr}</td>
                    <td>${escapeHtml(apt.reason || 'N/A')}</td>
                    <td><span class="status-badge ${apt.status === 'Confirmed' ? 'confirmed' : apt.status === 'Pending' ? 'pending' : apt.status === 'Completed' ? 'completed' : 'cancelled'}">${apt.status || 'Pending'}</span></td>
                    <td>
                        <div class="action-buttons">
                            <button class="btn-edit" onclick="editAppointment('${aptId}')">
                                <i class="fas fa-edit"></i> Edit
                            </button>
                            <button class="btn-delete" onclick="deleteAppointment('${aptId}', '${escapeHtml(apt.patientName)}')">
                                <i class="fas fa-trash"></i> Delete
                            </button>
                        </div>
                    </td>
                </tr>
            `;

            tbody.innerHTML += row;
        });

        console.log('✅ Appointments loaded:', appointmentsSnap.size);

    } catch (error) {
        console.error('❌ Error loading appointments:', error);
        tbody.innerHTML = '<tr><td colspan="7" style="text-align:center; color:red">Error loading appointments</td></tr>';
    }
}

// Open Appointment Modal
window.openAppointmentModal = async function () {
    const modal = document.getElementById('appointmentModal');
    const form = document.getElementById('appointmentForm');
    const title = document.getElementById('appointmentModalTitle');

    if (modal && form && title) {
        form.reset();
        title.textContent = 'Schedule Appointment';
        modal.classList.add('active');
        modal.dataset.appointmentId = '';

        // Populate doctors dropdown
        await populateAppointmentDoctors();
    }
};

window.closeAppointmentModal = function () {
    document.getElementById('appointmentModal').classList.remove('active');
};

async function populateAppointmentDoctors() {
    const select = document.getElementById('appointmentDoctorSelect');
    if (!select) return;

    try {
        const doctorsSnap = await db.collection('hospitals')
            .doc(currentHospitalId)
            .collection('doctors')
            .where('status', '==', 'active')
            .get();

        select.innerHTML = '<option value="">Select Doctor</option>';

        doctorsSnap.forEach(doc => {
            const doctor = doc.data();
            const option = document.createElement('option');
            option.value = doctor.name;
            option.textContent = `Dr. ${doctor.name} - ${doctor.specialization}`;
            select.appendChild(option);
        });
    } catch (error) {
        console.error('Error loading doctors for appointment:', error);
    }
}

// Edit Appointment
window.editAppointment = async function (appointmentId) {
    try {
        const doc = await db.collection('hospitals')
            .doc(currentHospitalId)
            .collection('appointments')
            .doc(appointmentId)
            .get();

        if (!doc.exists) {
            showToast('Appointment not found', 'error');
            return;
        }

        const apt = doc.data();
        const modal = document.getElementById('appointmentModal');
        const form = document.getElementById('appointmentForm');
        const title = document.getElementById('appointmentModalTitle');

        if (modal && form && title) {
            modal.dataset.appointmentId = appointmentId;
            title.textContent = 'Edit Appointment';

            await populateAppointmentDoctors();

            form.appointmentPatientName.value = apt.patientName || '';
            form.appointmentPatientPhone.value = apt.patientPhone || '';
            form.appointmentDoctor.value = apt.doctor || '';

            // Format datetime for input
            if (apt.appointmentDate) {
                const dt = apt.appointmentDate.toDate();
                const formatted = dt.toISOString().slice(0, 16);
                form.appointmentDateTime.value = formatted;
            }

            form.appointmentReason.value = apt.reason || '';
            form.appointmentStatus.value = apt.status || 'Confirmed';

            modal.classList.add('active');
        }
    } catch (error) {
        console.error('Error loading appointment:', error);
        showToast('Error loading appointment details', 'error');
    }
};

// Delete Appointment
window.deleteAppointment = async function (appointmentId, patientName) {
    if (!confirm(`Are you sure you want to delete appointment for ${patientName}?`)) {
        return;
    }

    try {
        showLoading(true);

        await db.collection('hospitals')
            .doc(currentHospitalId)
            .collection('appointments')
            .doc(appointmentId)
            .delete();

        showToast('Appointment deleted successfully', 'success');
        loadAppointments();
        loadStatistics();

    } catch (error) {
        console.error('Error deleting appointment:', error);
        showToast('Error deleting appointment: ' + error.message, 'error');
    } finally {
        showLoading(false);
    }
};

// Appointment Form Submit
const appointmentForm = document.getElementById('appointmentForm');
if (appointmentForm) {
    appointmentForm.addEventListener('submit', async (e) => {
        e.preventDefault();

        const modal = document.getElementById('appointmentModal');
        const appointmentId = modal?.dataset.appointmentId;

        const appointmentData = {
            patientName: appointmentForm.appointmentPatientName.value.trim(),
            patientPhone: appointmentForm.appointmentPatientPhone.value.trim(),
            doctor: appointmentForm.appointmentDoctor.value,
            appointmentDate: firebase.firestore.Timestamp.fromDate(new Date(appointmentForm.appointmentDateTime.value)),
            reason: appointmentForm.appointmentReason.value.trim(),
            status: appointmentForm.appointmentStatus?.value || 'Confirmed',
            updatedAt: firebase.firestore.FieldValue.serverTimestamp()
        };

        try {
            showLoading(true);

            if (appointmentId) {
                await db.collection('hospitals')
                    .doc(currentHospitalId)
                    .collection('appointments')
                    .doc(appointmentId)
                    .update(appointmentData);

                showToast('Appointment updated successfully', 'success');
            } else {
                appointmentData.createdAt = firebase.firestore.FieldValue.serverTimestamp();

                await db.collection('hospitals')
                    .doc(currentHospitalId)
                    .collection('appointments')
                    .add(appointmentData);

                showToast('Appointment scheduled successfully', 'success');
            }

            closeAppointmentModal();
            appointmentForm.reset();
            loadAppointments();
            loadStatistics();

        } catch (error) {
            console.error('Error saving appointment:', error);
            showToast('Error saving appointment: ' + error.message, 'error');
        } finally {
            showLoading(false);
        }
    });
}

// ==========================================
// AMBULANCE MANAGEMENT - COMPLETE
// ==========================================

async function loadAmbulances() {
    const container = document.getElementById('ambulanceGrid');
    if (!container) {
        console.error('ambulanceGrid not found');
        return;
    }

    container.innerHTML = '<p style="text-align:center; grid-column:1/-1">Loading ambulances...</p>';

    try {
        console.log('🚑 Loading ambulances...');

        const ambulancesSnap = await db.collection('hospitals')
            .doc(currentHospitalId)
            .collection('ambulances')
            .orderBy('createdAt', 'desc')
            .get();

        console.log('Ambulances found:', ambulancesSnap.size);

        if (ambulancesSnap.empty) {
            container.innerHTML = `
                <div style="text-align:center; padding: 40px; grid-column:1/-1">
                    <i class="fas fa-ambulance" style="font-size: 48px; color: #ccc; margin-bottom: 16px;"></i>
                    <p style="color: #666;">No ambulances registered yet.</p>
                    <p style="color: #999; font-size: 14px;">Start by registering your first ambulance</p>
                </div>
            `;
            return;
        }

        container.innerHTML = '';

        ambulancesSnap.forEach(doc => {
            const ambulance = doc.data();
            const ambulanceId = doc.id;

            const card = document.createElement('div');
            card.className = 'ambulance-card';

            card.innerHTML = `
                <div class="ambulance-header">
                    <div>
                        <h3>${escapeHtml(ambulance.vehicleNumber || 'N/A')}</h3>
                        <p class="ambulance-type">${ambulance.type || 'BLS'}</p>
                    </div>
                    <span class="ambulance-status ${ambulance.status || 'available'}">${ambulance.status || 'Available'}</span>
                </div>
                <div class="ambulance-info">
                    <div class="info-row">
                        <i class="fas fa-user"></i>
                        <span><strong>Driver:</strong> ${escapeHtml(ambulance.driverName || 'N/A')}</span>
                    </div>
                    <div class="info-row">
                        <i class="fas fa-phone"></i>
                        <span><strong>Phone:</strong> ${escapeHtml(ambulance.driverPhone || 'N/A')}</span>
                    </div>
                    <div class="info-row">
                        <i class="fas fa-id-card"></i>
                        <span><strong>License:</strong> ${escapeHtml(ambulance.driverLicense || 'N/A')}</span>
                    </div>
                    <div class="info-row">
                        <i class="fas fa-car"></i>
                        <span><strong>Model:</strong> ${escapeHtml(ambulance.model || 'N/A')} (${ambulance.year || 'N/A'})</span>
                    </div>
                </div>
                ${ambulance.equipment && ambulance.equipment.length > 0 ? `
                    <div class="equipment-list">
                        <p><strong>Equipment:</strong></p>
                        ${ambulance.equipment.map(eq => `<span class="equipment-tag">${eq}</span>`).join('')}
                    </div>
                ` : ''}
                <div class="ambulance-actions">
                    <button class="btn-edit" onclick="editAmbulance('${ambulanceId}')">
                        <i class="fas fa-edit"></i> Edit
                    </button>
                    <button class="btn-delete" onclick="deleteAmbulance('${ambulanceId}', '${escapeHtml(ambulance.vehicleNumber)}')">
                        <i class="fas fa-trash"></i> Delete
                    </button>
                </div>
            `;

            container.appendChild(card);
        });

        console.log('✅ Ambulances loaded:', ambulancesSnap.size);

    } catch (error) {
        console.error('❌ Error loading ambulances:', error);
        container.innerHTML = '<p style="text-align:center; grid-column:1/-1; color:red">Error loading ambulances</p>';
    }
}

// Open Ambulance Modal
window.openAmbulanceModal = async function (ambulanceId = null) {
    const modal = document.getElementById('ambulanceModal');
    const form = document.getElementById('ambulanceForm');
    const title = document.getElementById('ambulanceModalTitle');

    if (!modal || !form || !title) {
        console.error('Ambulance modal elements not found');
        return;
    }

    form.reset();
    title.textContent = ambulanceId ? 'Edit Ambulance' : 'Register Ambulance';
    modal.dataset.ambulanceId = ambulanceId || '';

    document.getElementById('ambulanceStatus').value = 'available';

    // Set minimum dates to today
    const today = new Date().toISOString().split('T')[0];
    document.getElementById('licenseExpiry').setAttribute('min', today);
    document.getElementById('insuranceExpiry').setAttribute('min', today);
    document.getElementById('rcExpiry').setAttribute('min', today);

    // Clear equipment checkboxes
    document.querySelectorAll('.equipment-checkbox').forEach(cb => {
        cb.checked = false;
    });

    // If editing, load existing data
    if (ambulanceId) {
        try {
            const doc = await db.collection('hospitals')
                .doc(currentHospitalId)
                .collection('ambulances')
                .doc(ambulanceId)
                .get();

            if (doc.exists) {
                const data = doc.data();

                document.getElementById('ambulanceNumber').value = data.vehicleNumber || '';
                document.getElementById('ambulanceType').value = data.type || 'bls';
                document.getElementById('driverName').value = data.driverName || '';
                document.getElementById('driverPhone').value = data.driverPhone || '';
                document.getElementById('driverLicense').value = data.driverLicense || '';
                document.getElementById('licenseExpiry').value = data.licenseExpiry || '';
                document.getElementById('vehicleModel').value = data.model || '';
                document.getElementById('vehicleYear').value = data.year || '';
                document.getElementById('insuranceNumber').value = data.insuranceNumber || '';
                document.getElementById('insuranceExpiry').value = data.insuranceExpiry || '';
                document.getElementById('rcNumber').value = data.rcNumber || '';
                document.getElementById('rcExpiry').value = data.rcExpiry || '';
                document.getElementById('ambulanceStatus').value = data.status || 'available';

                // Set equipment checkboxes
                if (data.equipment && Array.isArray(data.equipment)) {
                    document.querySelectorAll('.equipment-checkbox').forEach(checkbox => {
                        checkbox.checked = data.equipment.includes(checkbox.value);
                    });
                }
            }
        } catch (error) {
            console.error('Error loading ambulance data:', error);
            showToast('Error loading ambulance details', 'error');
            return;
        }
    }

    modal.classList.add('active');
};

window.closeAmbulanceModal = function () {
    document.getElementById('ambulanceModal').classList.remove('active');
};

// Generate Driver ID
function generateDriverId() {
    const timestamp = Date.now().toString(36);
    const random = Math.random().toString(36).substring(2, 7);
    return `DRV${timestamp}${random}`.toUpperCase();
}

// Ambulance Form Submit
const ambulanceForm = document.getElementById('ambulanceForm');
if (ambulanceForm) {
    ambulanceForm.addEventListener('submit', async (e) => {
        e.preventDefault();

        const modal = document.getElementById('ambulanceModal');
        const ambulanceId = modal.dataset.ambulanceId;

        // Get equipment
        const equipment = [];
        document.querySelectorAll('.equipment-checkbox:checked').forEach(checkbox => {
            equipment.push(checkbox.value);
        });

        const driverId = ambulanceId ? null : generateDriverId();
        const defaultPassword = 'driver123';

        const ambulanceData = {
            vehicleNumber: document.getElementById('ambulanceNumber').value.trim().toUpperCase(),
            type: document.getElementById('ambulanceType').value,
            driverName: document.getElementById('driverName').value.trim(),
            driverPhone: document.getElementById('driverPhone').value.trim(),
            driverLicense: document.getElementById('driverLicense').value.trim(),
            licenseExpiry: document.getElementById('licenseExpiry').value,
            model: document.getElementById('vehicleModel').value.trim(),
            year: parseInt(document.getElementById('vehicleYear').value),
            insuranceNumber: document.getElementById('insuranceNumber').value.trim(),
            insuranceExpiry: document.getElementById('insuranceExpiry').value,
            rcNumber: document.getElementById('rcNumber').value.trim(),
            rcExpiry: document.getElementById('rcExpiry').value,
            status: document.getElementById('ambulanceStatus').value,
            equipment: equipment,
            hospitalId: currentHospitalId,
            updatedAt: firebase.firestore.FieldValue.serverTimestamp(),
        };

        if (!ambulanceId) {
            ambulanceData.driverId = driverId;
            ambulanceData.fcmToken = '';
            ambulanceData.createdAt = firebase.firestore.FieldValue.serverTimestamp();
        }

        try {
            showLoading(true);

            if (ambulanceId) {
                await db.collection('hospitals')
                    .doc(currentHospitalId)
                    .collection('ambulances')
                    .doc(ambulanceId)
                    .update(ambulanceData);

                showToast('Ambulance updated successfully', 'success');
            } else {
                const docRef = await db.collection('hospitals')
                    .doc(currentHospitalId)
                    .collection('ambulances')
                    .add(ambulanceData);

                // Create driver authentication
                await db.collection('driverAuth').doc(driverId).set({
                    password: defaultPassword,
                    hospitalId: currentHospitalId,
                    ambulanceId: docRef.id,
                    createdAt: firebase.firestore.FieldValue.serverTimestamp(),
                });

                alert(`✅ Ambulance & Driver Registered Successfully!\n\n📋 Driver ID: ${driverId}\n🔑 Password: ${defaultPassword}\n\n⚠️ IMPORTANT: Share these credentials with the driver.\nDriver login at: driver-portal.html`);

                showToast('Ambulance registered successfully!', 'success');
            }

            closeAmbulanceModal();
            loadAmbulances();

        } catch (error) {
            console.error('Save ambulance error:', error);
            showToast('Error saving ambulance: ' + error.message, 'error');
        } finally {
            showLoading(false);
        }
    });
}

// Edit Ambulance
window.editAmbulance = async function (ambulanceId) {
    console.log('Editing ambulance:', ambulanceId);
    await openAmbulanceModal(ambulanceId);
};

// Delete Ambulance
window.deleteAmbulance = async function (ambulanceId, vehicleNumber) {
    console.log('Delete clicked for ambulance:', ambulanceId, vehicleNumber);

    if (!confirm(`Are you sure you want to delete ambulance "${vehicleNumber}"?\n\nThis action cannot be undone.`)) {
        return;
    }

    try {
        showLoading(true);

        await db.collection('hospitals')
            .doc(currentHospitalId)
            .collection('ambulances')
            .doc(ambulanceId)
            .delete();

        console.log('Ambulance deleted successfully');
        showToast('Ambulance deleted successfully', 'success');

        await loadAmbulances();

    } catch (error) {
        console.error('Delete ambulance error:', error);
        showToast('Error deleting ambulance: ' + error.message, 'error');
    } finally {
        showLoading(false);
    }
};

// ==========================================
// PROFILE MANAGEMENT - COMPLETE
// ==========================================

window.openProfileModal = async function () {
    const modal = document.getElementById('profileModal');
    if (!modal) {
        console.error('Profile modal not found');
        return;
    }

    try {
        const hospitalDoc = await db.collection('hospitals').doc(currentHospitalId).get();
        if (!hospitalDoc.exists) {
            showToast('Hospital data not found', 'error');
            return;
        }

        const data = hospitalDoc.data();

        document.getElementById('profileHospitalName').textContent = data.hospitalName || 'N/A';
        document.getElementById('profileAdminName').textContent = data.adminName || 'N/A';
        document.getElementById('profileEmail').textContent = data.email || 'N/A';
        document.getElementById('profilePhone').textContent = data.phone || 'N/A';
        document.getElementById('profileAddress').textContent = data.address || 'N/A';
        document.getElementById('profileHfrNumber').textContent = data.hfrNumber || 'N/A';
        document.getElementById('profileTotalBeds').textContent = data.totalBeds || '0';

        if (data.createdAt) {
            const date = data.createdAt.toDate();
            document.getElementById('profileCreatedAt').textContent = date.toLocaleDateString('en-IN', {
                year: 'numeric',
                month: 'long',
                day: 'numeric'
            });
        } else {
            document.getElementById('profileCreatedAt').textContent = 'N/A';
        }

        const verifiedElem = document.getElementById('profileVerified');
        if (data.verified) {
            verifiedElem.innerHTML = '<i class="fas fa-check-circle"></i> Verified';
        } else {
            verifiedElem.innerHTML = '<i class="fas fa-clock"></i> Pending Verification';
        }

        modal.classList.add('active');
    } catch (error) {
        console.error('Error loading profile:', error);
        showToast('Error loading profile data', 'error');
    }
};

window.closeProfileModal = function () {
    document.getElementById('profileModal').classList.remove('active');
};

window.openEditProfileModal = async function () {
    closeProfileModal();

    const modal = document.getElementById('editProfileModal');
    if (!modal) {
        console.error('Edit profile modal not found');
        return;
    }

    try {
        const hospitalDoc = await db.collection('hospitals').doc(currentHospitalId).get();
        if (!hospitalDoc.exists) {
            showToast('Hospital data not found', 'error');
            return;
        }

        const data = hospitalDoc.data();

        document.getElementById('editHospitalName').value = data.hospitalName || '';
        document.getElementById('editAdminName').value = data.adminName || '';
        document.getElementById('editEmail').value = data.email || '';
        document.getElementById('editPhone').value = data.phone || '';
        document.getElementById('editAddress').value = data.address || '';
        document.getElementById('editHfrNumber').value = data.hfrNumber || '';
        document.getElementById('editTotalBeds').value = data.totalBeds || '';

        modal.classList.add('active');
    } catch (error) {
        console.error('Error loading edit form:', error);
        showToast('Error loading profile data', 'error');
    }
};

window.closeEditProfileModal = function () {
    document.getElementById('editProfileModal').classList.remove('active');
};

// Edit Profile Form Submit
const editProfileForm = document.getElementById('editProfileForm');
if (editProfileForm) {
    editProfileForm.addEventListener('submit', async (e) => {
        e.preventDefault();

        console.log('Edit profile form submitted');

        const updatedData = {
            hospitalName: document.getElementById('editHospitalName').value.trim(),
            adminName: document.getElementById('editAdminName').value.trim(),
            phone: document.getElementById('editPhone').value.trim(),
            address: document.getElementById('editAddress').value.trim(),
            hfrNumber: document.getElementById('editHfrNumber').value.trim().toUpperCase(),
            totalBeds: parseInt(document.getElementById('editTotalBeds').value),
            lastUpdated: firebase.firestore.FieldValue.serverTimestamp()
        };

        console.log('Updated data:', updatedData);

        try {
            showLoading(true);

            await db.collection('hospitals')
                .doc(currentHospitalId)
                .update(updatedData);

            console.log('Profile updated successfully in Firestore');

            document.getElementById('hospitalName').textContent = updatedData.hospitalName;
            document.getElementById('adminName').textContent = updatedData.adminName;
            document.getElementById('headerHospitalName').textContent = updatedData.hospitalName;

            showToast('Profile updated successfully!', 'success');
            closeEditProfileModal();

        } catch (error) {
            console.error('Error updating profile:', error);
            showToast('Error updating profile: ' + error.message, 'error');
        } finally {
            showLoading(false);
        }
    });
}

// ==========================================
// LOGOUT FUNCTIONALITY
// ==========================================

async function handleLogout() {
    try {
        if (!confirm('Are you sure you want to logout?')) {
            return;
        }

        showLoading(true);

        if (auth && typeof auth.signOut === 'function') {
            await auth.signOut();
        }

        sessionStorage.clear();
        localStorage.clear();
        showToast('Logged out successfully', 'success');

        setTimeout(() => {
            window.location.href = 'index.html';
        }, 500);

    } catch (error) {
        console.error('❌ Logout error:', error);
        showToast('Error logging out: ' + error.message, 'error');
        showLoading(false);
    }
}

window.logout = handleLogout;

// Attach logout listener when DOM is ready
function setupLogoutButton() {
    const logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', function (e) {
            e.preventDefault();
            handleLogout();
        });
    }
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', setupLogoutButton);
} else {
    setupLogoutButton();
}

// ==========================================
// UTILITY FUNCTIONS
// ==========================================

function showLoading(show) {
    const overlay = document.getElementById('loadingOverlay');
    if (overlay) {
        if (show) {
            overlay.classList.remove('hidden');
            overlay.classList.add('show');
        } else {
            overlay.classList.add('hidden');
            overlay.classList.remove('show');
        }
    }
}

function showToast(message, type = 'info') {
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    toast.textContent = message;
    toast.style.cssText = `
        position: fixed;
        bottom: 20px;
        right: 20px;
        padding: 16px 24px;
        background: ${type === 'success' ? '#48bb78' : type === 'error' ? '#f56565' : '#4299e1'};
        color: white;
        border-radius: 8px;
        box-shadow: 0 4px 12px rgba(0,0,0,0.15);
        z-index: 10000;
        animation: slideIn 0.3s ease;
        font-weight: 500;
    `;

    document.body.appendChild(toast);

    setTimeout(() => {
        toast.style.animation = 'slideOut 0.3s ease';
        setTimeout(() => {
            document.body.removeChild(toast);
        }, 300);
    }, 3000);
}

function escapeHtml(text) {
    if (!text) return '';
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// ==========================================
// ADD CSS ANIMATIONS
// ==========================================

const style = document.createElement('style');
style.textContent = `
    @keyframes slideIn {
        from {
            transform: translateX(400px);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
    
    @keyframes slideOut {
        from {
            transform: translateX(0);
            opacity: 1;
        }
        to {
            transform: translateX(400px);
            opacity: 0;
        }
    }
`;
document.head.appendChild(style);

console.log('✅ Dashboard loaded successfully');
