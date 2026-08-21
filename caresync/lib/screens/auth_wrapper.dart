import 'package:flutter/material.dart';
import 'package:firebase_auth/firebase_auth.dart';
import 'package:cloud_firestore/cloud_firestore.dart';
import 'welcome_screen.dart';
import 'home_doctor.dart';
import 'home_patient.dart';

class AuthWrapper extends StatelessWidget {
  const AuthWrapper({super.key});

  Future<Widget> _determineHomePage(User user) async {
  try {
    // Check in doctors collection
    final doctorDoc = await FirebaseFirestore.instance
        .collection('doctors')
        .doc(user.uid)
        .get();
    
    if (doctorDoc.exists) {
      return const HomeDoctor();
    }

    // Check in patients collection
    final patientDoc = await FirebaseFirestore.instance
        .collection('patients')
        .doc(user.uid)
        .get();
    
    if (patientDoc.exists) {
      return const HomePatient();
    }

    // ❌ REMOVE HOSPITAL CHECK - they use website
    // If user not found in any collection, sign out
    await FirebaseAuth.instance.signOut();
    return const WelcomeScreen();
    
  } catch (e) {
    print('Error determining home page: $e');
    return const WelcomeScreen();
  }
}


  @override
  Widget build(BuildContext context) {
    return StreamBuilder<User?>(
      stream: FirebaseAuth.instance.authStateChanges(),
      builder: (context, snapshot) {
        // Show loading while checking auth state
        if (snapshot.connectionState == ConnectionState.waiting) {
          return const Scaffold(
            body: Center(
              child: CircularProgressIndicator(),
            ),
          );
        }

        // If user is logged in
        if (snapshot.hasData && snapshot.data != null) {
          return FutureBuilder<Widget>(
            future: _determineHomePage(snapshot.data!),
            builder: (context, homeSnapshot) {
              if (homeSnapshot.connectionState == ConnectionState.waiting) {
                return const Scaffold(
                  body: Center(
                    child: CircularProgressIndicator(),
                  ),
                );
              }

              return homeSnapshot.data ?? const WelcomeScreen();
            },
          );
        }

        // If user is not logged in, show welcome screen
        return const WelcomeScreen();
      },
    );
  }
}
