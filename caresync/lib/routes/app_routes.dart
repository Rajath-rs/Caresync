import 'package:flutter/material.dart';
import '../screens/welcome_screen.dart';
import '../screens/login_doctor.dart';
import '../screens/login_patient.dart';
import '../screens/home_doctor.dart';
import '../screens/home_patient.dart';

class AppRoutes {
  static Route<dynamic> generateRoute(RouteSettings settings) {
    switch (settings.name) {
      case '/':
        return MaterialPageRoute(builder: (_) => const WelcomeScreen());
      case '/login_doctor':
        return MaterialPageRoute(builder: (_) => const LoginDoctor());
      case '/login_patient':
        return MaterialPageRoute(builder: (_) => const LoginPatient());
      case '/home_doctor':
        return MaterialPageRoute(builder: (_) => const HomeDoctor());
      case '/home_patient':
        return MaterialPageRoute(builder: (_) => const HomePatient());
      default:
        return MaterialPageRoute(
          builder: (_) => Scaffold(
            body: Center(
              child: Text('No route defined for ${settings.name}'),
            ),
          ),
        );
    }
  }
}