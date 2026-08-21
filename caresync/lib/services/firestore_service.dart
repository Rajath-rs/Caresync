import 'package:cloud_firestore/cloud_firestore.dart';
import 'package:firebase_auth/firebase_auth.dart';

class FirestoreService {
  final FirebaseFirestore _firestore = FirebaseFirestore.instance;
  final FirebaseAuth _auth = FirebaseAuth.instance;

  // Get current user ID
  String? get currentUserId => _auth.currentUser?.uid;

  // ========================
  // USER PROFILE OPERATIONS
  // ========================

  /// Get user profile data
  Future<Map<String, dynamic>?> getUserProfile(String userId, String userType) async {
    try {
      String collection = _getCollectionName(userType);
      DocumentSnapshot doc = await _firestore.collection(collection).doc(userId).get();
      
      if (doc.exists) {
        return doc.data() as Map<String, dynamic>?;
      }
      return null;
    } catch (e) {
      throw Exception('Error fetching user profile: $e');
    }
  }

  /// Update user profile
  Future<void> updateUserProfile(String userId, String userType, Map<String, dynamic> data) async {
    try {
      String collection = _getCollectionName(userType);
      await _firestore.collection(collection).doc(userId).update({
        ...data,
        'updatedAt': FieldValue.serverTimestamp(),
      });
    } catch (e) {
      throw Exception('Error updating profile: $e');
    }
  }

  // ========================
  // MEDICAL RECORDS
  // ========================

  /// Add medical record for a patient
  Future<String> addMedicalRecord({
    required String patientId,
    required String doctorId,
    required String diagnosis,
    required String prescription,
    String? notes,
    List<String>? attachments,
  }) async {
    try {
      DocumentReference docRef = await _firestore.collection('medical_records').add({
        'patientId': patientId,
        'doctorId': doctorId,
        'diagnosis': diagnosis,
        'prescription': prescription,
        'notes': notes ?? '',
        'attachments': attachments ?? [],
        'createdAt': FieldValue.serverTimestamp(),
        'updatedAt': FieldValue.serverTimestamp(),
      });
      return docRef.id;
    } catch (e) {
      throw Exception('Error adding medical record: $e');
    }
  }

  /// Get medical records for a patient
  Stream<QuerySnapshot> getPatientMedicalRecords(String patientId) {
    return _firestore
        .collection('medical_records')
        .where('patientId', isEqualTo: patientId)
        .orderBy('createdAt', descending: true)
        .snapshots();
  }

  /// Get medical records created by a doctor
  Stream<QuerySnapshot> getDoctorMedicalRecords(String doctorId) {
    return _firestore
        .collection('medical_records')
        .where('doctorId', isEqualTo: doctorId)
        .orderBy('createdAt', descending: true)
        .snapshots();
  }

  /// Get specific medical record
  Future<Map<String, dynamic>?> getMedicalRecord(String recordId) async {
    try {
      DocumentSnapshot doc = await _firestore.collection('medical_records').doc(recordId).get();
      if (doc.exists) {
        return doc.data() as Map<String, dynamic>?;
      }
      return null;
    } catch (e) {
      throw Exception('Error fetching medical record: $e');
    }
  }

  // ========================
  // APPOINTMENTS
  // ========================

  /// Create appointment
  Future<String> createAppointment({
    required String patientId,
    required String doctorId,
    required DateTime appointmentDate,
    required String reason,
    String? hospitalId,
    String status = 'pending',
  }) async {
    try {
      DocumentReference docRef = await _firestore.collection('appointments').add({
        'patientId': patientId,
        'doctorId': doctorId,
        'hospitalId': hospitalId,
        'appointmentDate': Timestamp.fromDate(appointmentDate),
        'reason': reason,
        'status': status, // pending, confirmed, completed, cancelled
        'createdAt': FieldValue.serverTimestamp(),
        'updatedAt': FieldValue.serverTimestamp(),
      });
      return docRef.id;
    } catch (e) {
      throw Exception('Error creating appointment: $e');
    }
  }

  /// Get appointments for a patient
  Stream<QuerySnapshot> getPatientAppointments(String patientId) {
    return _firestore
        .collection('appointments')
        .where('patientId', isEqualTo: patientId)
        .orderBy('appointmentDate', descending: false)
        .snapshots();
  }

  /// Get appointments for a doctor
  Stream<QuerySnapshot> getDoctorAppointments(String doctorId) {
    return _firestore
        .collection('appointments')
        .where('doctorId', isEqualTo: doctorId)
        .orderBy('appointmentDate', descending: false)
        .snapshots();
  }

  /// Update appointment status
  Future<void> updateAppointmentStatus(String appointmentId, String status) async {
    try {
      await _firestore.collection('appointments').doc(appointmentId).update({
        'status': status,
        'updatedAt': FieldValue.serverTimestamp(),
      });
    } catch (e) {
      throw Exception('Error updating appointment: $e');
    }
  }

  /// Cancel appointment
  Future<void> cancelAppointment(String appointmentId, String reason) async {
    try {
      await _firestore.collection('appointments').doc(appointmentId).update({
        'status': 'cancelled',
        'cancellationReason': reason,
        'updatedAt': FieldValue.serverTimestamp(),
      });
    } catch (e) {
      throw Exception('Error cancelling appointment: $e');
    }
  }

  // ========================
  // PRESCRIPTIONS
  // ========================

  /// Add prescription
  Future<String> addPrescription({
    required String patientId,
    required String doctorId,
    required List<Map<String, dynamic>> medications,
    String? instructions,
    DateTime? validUntil,
  }) async {
    try {
      DocumentReference docRef = await _firestore.collection('prescriptions').add({
        'patientId': patientId,
        'doctorId': doctorId,
        'medications': medications,
        'instructions': instructions ?? '',
        'validUntil': validUntil != null ? Timestamp.fromDate(validUntil) : null,
        'createdAt': FieldValue.serverTimestamp(),
      });
      return docRef.id;
    } catch (e) {
      throw Exception('Error adding prescription: $e');
    }
  }

  /// Get prescriptions for a patient
  Stream<QuerySnapshot> getPatientPrescriptions(String patientId) {
    return _firestore
        .collection('prescriptions')
        .where('patientId', isEqualTo: patientId)
        .orderBy('createdAt', descending: true)
        .snapshots();
  }

  // ========================
  // LAB REPORTS
  // ========================

  /// Add lab report
  Future<String> addLabReport({
    required String patientId,
    required String testName,
    required Map<String, dynamic> results,
    String? doctorId,
    String? hospitalId,
    String? reportUrl,
  }) async {
    try {
      DocumentReference docRef = await _firestore.collection('lab_reports').add({
        'patientId': patientId,
        'testName': testName,
        'results': results,
        'doctorId': doctorId,
        'hospitalId': hospitalId,
        'reportUrl': reportUrl,
        'createdAt': FieldValue.serverTimestamp(),
      });
      return docRef.id;
    } catch (e) {
      throw Exception('Error adding lab report: $e');
    }
  }

  /// Get lab reports for a patient
  Stream<QuerySnapshot> getPatientLabReports(String patientId) {
    return _firestore
        .collection('lab_reports')
        .where('patientId', isEqualTo: patientId)
        .orderBy('createdAt', descending: true)
        .snapshots();
  }

  // ========================
  // SEARCH & DISCOVERY
  // ========================

  /// Search doctors by name or specialization
  Future<List<Map<String, dynamic>>> searchDoctors(String query) async {
    try {
      QuerySnapshot snapshot = await _firestore
          .collection('doctors')
          .where('name', isGreaterThanOrEqualTo: query)
          .where('name', isLessThanOrEqualTo: '$query\uf8ff')
          .limit(20)
          .get();

      return snapshot.docs
          .map((doc) => {
                'id': doc.id,
                ...doc.data() as Map<String, dynamic>,
              })
          .toList();
    } catch (e) {
      throw Exception('Error searching doctors: $e');
    }
  }

  /// Search hospitals by name
  Future<List<Map<String, dynamic>>> searchHospitals(String query) async {
    try {
      QuerySnapshot snapshot = await _firestore
          .collection('hospitals')
          .where('name', isGreaterThanOrEqualTo: query)
          .where('name', isLessThanOrEqualTo: '$query\uf8ff')
          .limit(20)
          .get();

      return snapshot.docs
          .map((doc) => {
                'id': doc.id,
                ...doc.data() as Map<String, dynamic>,
              })
          .toList();
    } catch (e) {
      throw Exception('Error searching hospitals: $e');
    }
  }

  /// Get all doctors
  Future<List<Map<String, dynamic>>> getAllDoctors() async {
    try {
      QuerySnapshot snapshot = await _firestore.collection('doctors').get();
      return snapshot.docs
          .map((doc) => {
                'id': doc.id,
                ...doc.data() as Map<String, dynamic>,
              })
          .toList();
    } catch (e) {
      throw Exception('Error fetching doctors: $e');
    }
  }

  /// Get all hospitals
  Future<List<Map<String, dynamic>>> getAllHospitals() async {
    try {
      QuerySnapshot snapshot = await _firestore.collection('hospitals').get();
      return snapshot.docs
          .map((doc) => {
                'id': doc.id,
                ...doc.data() as Map<String, dynamic>,
              })
          .toList();
    } catch (e) {
      throw Exception('Error fetching hospitals: $e');
    }
  }

  // ========================
  // NOTIFICATIONS
  // ========================

  /// Add notification
  Future<String> addNotification({
    required String userId,
    required String title,
    required String message,
    String type = 'info',
  }) async {
    try {
      DocumentReference docRef = await _firestore.collection('notifications').add({
        'userId': userId,
        'title': title,
        'message': message,
        'type': type, // info, warning, appointment, prescription
        'isRead': false,
        'createdAt': FieldValue.serverTimestamp(),
      });
      return docRef.id;
    } catch (e) {
      throw Exception('Error adding notification: $e');
    }
  }

  /// Get notifications for a user
  Stream<QuerySnapshot> getUserNotifications(String userId) {
    return _firestore
        .collection('notifications')
        .where('userId', isEqualTo: userId)
        .orderBy('createdAt', descending: true)
        .limit(50)
        .snapshots();
  }

  /// Mark notification as read
  Future<void> markNotificationAsRead(String notificationId) async {
    try {
      await _firestore.collection('notifications').doc(notificationId).update({
        'isRead': true,
      });
    } catch (e) {
      throw Exception('Error marking notification as read: $e');
    }
  }

  // ========================
  // HELPER METHODS
  // ========================

  String _getCollectionName(String userType) {
    switch (userType.toLowerCase()) {
      case 'doctor':
        return 'doctors';
      case 'patient':
        return 'patients';
      case 'hospital':
        return 'hospitals';
      default:
        throw Exception('Invalid user type: $userType');
    }
  }

  /// Delete a document from any collection
  Future<void> deleteDocument(String collection, String documentId) async {
    try {
      await _firestore.collection(collection).doc(documentId).delete();
    } catch (e) {
      throw Exception('Error deleting document: $e');
    }
  }

  /// Batch write operation
  Future<void> batchWrite(List<Map<String, dynamic>> operations) async {
    try {
      WriteBatch batch = _firestore.batch();

      for (var operation in operations) {
        String collection = operation['collection'];
        String? docId = operation['docId'];
        Map<String, dynamic> data = operation['data'];
        String type = operation['type']; // 'set', 'update', 'delete'

        DocumentReference docRef = docId != null
            ? _firestore.collection(collection).doc(docId)
            : _firestore.collection(collection).doc();

        switch (type) {
          case 'set':
            batch.set(docRef, data);
            break;
          case 'update':
            batch.update(docRef, data);
            break;
          case 'delete':
            batch.delete(docRef);
            break;
        }
      }

      await batch.commit();
    } catch (e) {
      throw Exception('Error performing batch write: $e');
    }
  }
}
