import 'package:caresync/services/firestore_service.dart';

/// Helper class to add test data to Firestore
/// Use this for testing and development purposes only
class TestDataHelper {
  final FirestoreService _firestoreService = FirestoreService();

  /// Add sample medical records for testing
  Future<void> addSampleMedicalRecords(String patientId, String doctorId) async {
    try {
      // Sample medical record 1
      await _firestoreService.addMedicalRecord(
        patientId: patientId,
        doctorId: doctorId,
        diagnosis: 'Common Cold',
        prescription: 'Paracetamol 500mg - Take twice daily for 3 days',
        notes: 'Patient advised to rest and drink plenty of fluids. Follow up if symptoms persist after 3 days.',
        attachments: [],
      );

      // Sample medical record 2
      await _firestoreService.addMedicalRecord(
        patientId: patientId,
        doctorId: doctorId,
        diagnosis: 'Seasonal Allergies',
        prescription: 'Cetirizine 10mg - Take once daily before bedtime',
        notes: 'Avoid exposure to allergens. Use air purifier if possible.',
        attachments: [],
      );

      // Sample medical record 3
      await _firestoreService.addMedicalRecord(
        patientId: patientId,
        doctorId: doctorId,
        diagnosis: 'Vitamin D Deficiency',
        prescription: 'Vitamin D3 60,000 IU - Take once weekly for 8 weeks',
        notes: 'Increase sun exposure. Include vitamin D rich foods in diet.',
        attachments: [],
      );

      print('✅ Sample medical records added successfully');
    } catch (e) {
      print('❌ Error adding sample medical records: $e');
    }
  }

  /// Add sample appointments for testing
  Future<void> addSampleAppointments(String patientId, String doctorId) async {
    try {
      // Upcoming appointment
      await _firestoreService.createAppointment(
        patientId: patientId,
        doctorId: doctorId,
        appointmentDate: DateTime.now().add(const Duration(days: 2)),
        reason: 'Regular health checkup',
        status: 'confirmed',
      );

      // Pending appointment
      await _firestoreService.createAppointment(
        patientId: patientId,
        doctorId: doctorId,
        appointmentDate: DateTime.now().add(const Duration(days: 5)),
        reason: 'Follow-up consultation for cold',
        status: 'pending',
      );

      // Past completed appointment
      await _firestoreService.createAppointment(
        patientId: patientId,
        doctorId: doctorId,
        appointmentDate: DateTime.now().subtract(const Duration(days: 7)),
        reason: 'Initial consultation',
        status: 'completed',
      );

      print('✅ Sample appointments added successfully');
    } catch (e) {
      print('❌ Error adding sample appointments: $e');
    }
  }

  /// Add sample prescriptions for testing
  Future<void> addSamplePrescriptions(String patientId, String doctorId) async {
    try {
      // Prescription 1
      await _firestoreService.addPrescription(
        patientId: patientId,
        doctorId: doctorId,
        medications: [
          {
            'name': 'Amoxicillin',
            'dosage': '500mg',
            'frequency': 'Three times daily',
            'duration': '7 days',
          },
          {
            'name': 'Ibuprofen',
            'dosage': '400mg',
            'frequency': 'As needed for pain',
            'duration': '5 days',
          },
        ],
        instructions: 'Take medications with food. Complete the full course of antibiotics.',
        validUntil: DateTime.now().add(const Duration(days: 30)),
      );

      // Prescription 2
      await _firestoreService.addPrescription(
        patientId: patientId,
        doctorId: doctorId,
        medications: [
          {
            'name': 'Metformin',
            'dosage': '500mg',
            'frequency': 'Twice daily',
            'duration': 'Ongoing',
          },
        ],
        instructions: 'Take with meals. Monitor blood sugar levels regularly.',
        validUntil: DateTime.now().add(const Duration(days: 90)),
      );

      print('✅ Sample prescriptions added successfully');
    } catch (e) {
      print('❌ Error adding sample prescriptions: $e');
    }
  }

  /// Add sample lab reports for testing
  Future<void> addSampleLabReports(String patientId, String doctorId) async {
    try {
      // Lab report 1 - Blood Test
      await _firestoreService.addLabReport(
        patientId: patientId,
        testName: 'Complete Blood Count (CBC)',
        results: {
          'Hemoglobin': '14.5 g/dL',
          'WBC Count': '7,500 cells/mcL',
          'Platelet Count': '250,000 cells/mcL',
          'RBC Count': '5.2 million cells/mcL',
        },
        doctorId: doctorId,
      );

      // Lab report 2 - Lipid Profile
      await _firestoreService.addLabReport(
        patientId: patientId,
        testName: 'Lipid Profile',
        results: {
          'Total Cholesterol': '180 mg/dL',
          'LDL Cholesterol': '100 mg/dL',
          'HDL Cholesterol': '55 mg/dL',
          'Triglycerides': '125 mg/dL',
        },
        doctorId: doctorId,
      );

      // Lab report 3 - Blood Sugar
      await _firestoreService.addLabReport(
        patientId: patientId,
        testName: 'Blood Glucose Test',
        results: {
          'Fasting Blood Sugar': '95 mg/dL',
          'HbA1c': '5.4%',
        },
        doctorId: doctorId,
      );

      print('✅ Sample lab reports added successfully');
    } catch (e) {
      print('❌ Error adding sample lab reports: $e');
    }
  }

  /// Add sample notifications for testing
  Future<void> addSampleNotifications(String userId) async {
    try {
      await _firestoreService.addNotification(
        userId: userId,
        title: 'Appointment Reminder',
        message: 'You have an appointment scheduled for tomorrow at 10:00 AM',
        type: 'appointment',
      );

      await _firestoreService.addNotification(
        userId: userId,
        title: 'New Prescription',
        message: 'Dr. Smith has added a new prescription for you',
        type: 'prescription',
      );

      await _firestoreService.addNotification(
        userId: userId,
        title: 'Lab Results Ready',
        message: 'Your blood test results are now available',
        type: 'info',
      );

      print('✅ Sample notifications added successfully');
    } catch (e) {
      print('❌ Error adding sample notifications: $e');
    }
  }

  /// Add all sample data at once
  Future<void> addAllSampleData(String patientId, String doctorId) async {
    print('🔄 Adding all sample data...');
    
    await addSampleMedicalRecords(patientId, doctorId);
    await addSampleAppointments(patientId, doctorId);
    await addSamplePrescriptions(patientId, doctorId);
    await addSampleLabReports(patientId, doctorId);
    await addSampleNotifications(patientId);
    
    print('✅ All sample data added successfully!');
  }

  /// Clear all test data (use with caution!)
  Future<void> clearAllTestData(String patientId) async {
    print('⚠️ This will delete all data for patient: $patientId');
    print('This operation cannot be undone!');
    // Implement deletion logic if needed
  }
}

/// Example usage:
/// 
/// ```dart
/// final testHelper = TestDataHelper();
/// 
/// // Add all sample data
/// await testHelper.addAllSampleData('patient_id', 'doctor_id');
/// 
/// // Or add specific data
/// await testHelper.addSampleMedicalRecords('patient_id', 'doctor_id');
/// await testHelper.addSampleAppointments('patient_id', 'doctor_id');
/// ```
