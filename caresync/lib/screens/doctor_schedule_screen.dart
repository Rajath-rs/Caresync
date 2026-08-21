import 'package:flutter/material.dart';
import 'package:firebase_auth/firebase_auth.dart';
import 'package:cloud_firestore/cloud_firestore.dart';

class DoctorScheduleScreen extends StatefulWidget {
  const DoctorScheduleScreen({super.key});

  @override
  State<DoctorScheduleScreen> createState() => _DoctorScheduleScreenState();
}

class _DoctorScheduleScreenState extends State<DoctorScheduleScreen> {
  final FirebaseAuth _auth = FirebaseAuth.instance;
  final FirebaseFirestore _firestore = FirebaseFirestore.instance;

  Map<String, Map<String, dynamic>> weekSchedule = {};
  bool isLoading = true;

  final List<String> daysOfWeek = [
    'Monday',
    'Tuesday',
    'Wednesday',
    'Thursday',
    'Friday',
    'Saturday',
    'Sunday'
  ];

  @override
  void initState() {
    super.initState();
    _loadSchedule();
  }

  Future<void> _loadSchedule() async {
    setState(() => isLoading = true);

    try {
      final userId = _auth.currentUser?.uid;
      if (userId == null) return;

      final doc = await _firestore
          .collection('doctorSchedules')
          .doc(userId)
          .get();

      if (doc.exists) {
        final data = doc.data() as Map<String, dynamic>;
        setState(() {
          weekSchedule = Map<String, Map<String, dynamic>>.from(
            data['schedule'] ?? {}
          );
        });
      }
    } catch (e) {
      print('Error loading schedule: $e');
      _showSnackBar('Failed to load schedule', Colors.red);
    } finally {
      setState(() => isLoading = false);
    }
  }

  Future<void> _saveSchedule() async {
    try {
      final userId = _auth.currentUser?.uid;
      if (userId == null) return;

      await _firestore
          .collection('doctorSchedules')
          .doc(userId)
          .set({
        'doctorId': userId,
        'schedule': weekSchedule,
        'updatedAt': FieldValue.serverTimestamp(),
      }, SetOptions(merge: true));

      _showSnackBar('Schedule saved successfully!', Colors.green);
    } catch (e) {
      print('Error saving schedule: $e');
      _showSnackBar('Failed to save schedule', Colors.red);
    }
  }

  void _showSnackBar(String message, Color color) {
    ScaffoldMessenger.of(context).showSnackBar(
      SnackBar(
        content: Text(message),
        backgroundColor: color,
        behavior: SnackBarBehavior.floating,
        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(10)),
      ),
    );
  }

  void _editDaySchedule(String day) {
    final currentSchedule = weekSchedule[day];
    final isAvailable = currentSchedule?['available'] ?? false;
    final startTime = currentSchedule?['startTime'] ?? '09:00';
    final endTime = currentSchedule?['endTime'] ?? '17:00';
    final breakStart = currentSchedule?['breakStart'] ?? '13:00';
    final breakEnd = currentSchedule?['breakEnd'] ?? '14:00';
    final slotDuration = currentSchedule?['slotDuration'] ?? 30;

    showModalBottomSheet(
      context: context,
      isScrollControlled: true,
      backgroundColor: Colors.transparent,
      builder: (context) => _ScheduleEditSheet(
        day: day,
        isAvailable: isAvailable,
        startTime: startTime,
        endTime: endTime,
        breakStart: breakStart,
        breakEnd: breakEnd,
        slotDuration: slotDuration,
        onSave: (schedule) {
          setState(() {
            weekSchedule[day] = schedule;
          });
          _saveSchedule();
        },
      ),
    );
  }

  void _copySchedule(String fromDay) {
    if (!weekSchedule.containsKey(fromDay)) {
      _showSnackBar('No schedule to copy from $fromDay', Colors.orange);
      return;
    }

    showDialog(
      context: context,
      builder: (context) => AlertDialog(
        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(20)),
        title: Row(
          children: [
            Container(
              padding: const EdgeInsets.all(8),
              decoration: BoxDecoration(
                color: Colors.blue.shade50,
                borderRadius: BorderRadius.circular(10),
              ),
              child: const Icon(Icons.copy, color: Colors.blue),
            ),
            const SizedBox(width: 12),
            const Text('Copy Schedule'),
          ],
        ),
        content: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            Text('Copy $fromDay schedule to:'),
            const SizedBox(height: 16),
            ...daysOfWeek
                .where((day) => day != fromDay)
                .map((day) => CheckboxListTile(
                      title: Text(day),
                      value: false,
                      onChanged: (value) {
                        if (value == true) {
                          setState(() {
                            weekSchedule[day] =
                                Map<String, dynamic>.from(weekSchedule[fromDay]!);
                          });
                        }
                      },
                    )),
          ],
        ),
        actions: [
          TextButton(
            onPressed: () => Navigator.pop(context),
            child: const Text('Cancel'),
          ),
          ElevatedButton(
            onPressed: () {
              Navigator.pop(context);
              _saveSchedule();
            },
            style: ElevatedButton.styleFrom(
              backgroundColor: Colors.blue,
              shape: RoundedRectangleBorder(
                borderRadius: BorderRadius.circular(10),
              ),
            ),
            child: const Text('Apply'),
          ),
        ],
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: const Color(0xFFF5F7FA),
      appBar: AppBar(
        title: const Text('My Schedule'),
        backgroundColor: const Color(0xFF0288D1),
        elevation: 0,
        actions: [
          IconButton(
            icon: const Icon(Icons.save),
            onPressed: _saveSchedule,
            tooltip: 'Save Schedule',
          ),
        ],
      ),
      body: isLoading
          ? const Center(child: CircularProgressIndicator())
          : SingleChildScrollView(
              padding: const EdgeInsets.all(16),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  _buildInfoCard(),
                  const SizedBox(height: 20),
                  _buildQuickActions(),
                  const SizedBox(height: 20),
                  ...daysOfWeek.map((day) => _buildDayCard(day)),
                ],
              ),
            ),
    );
  }

  Widget _buildInfoCard() {
    return Container(
      padding: const EdgeInsets.all(20),
      decoration: BoxDecoration(
        gradient: const LinearGradient(
          colors: [Color(0xFF667eea), Color(0xFF764ba2)],
          begin: Alignment.topLeft,
          end: Alignment.bottomRight,
        ),
        borderRadius: BorderRadius.circular(20),
        boxShadow: [
          BoxShadow(
            color: Colors.purple.withOpacity(0.3),
            blurRadius: 15,
            offset: const Offset(0, 8),
          ),
        ],
      ),
      child: Row(
        children: [
          Container(
            padding: const EdgeInsets.all(16),
            decoration: const BoxDecoration(
              color: Colors.white,
              shape: BoxShape.circle,
            ),
            child: const Icon(
              Icons.schedule,
              color: Color(0xFF667eea),
              size: 32,
            ),
          ),
          const SizedBox(width: 16),
          const Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  'Manage Your Schedule',
                  style: TextStyle(
                    color: Colors.white,
                    fontSize: 18,
                    fontWeight: FontWeight.bold,
                  ),
                ),
                SizedBox(height: 4),
                Text(
                  'Set your availability for each day',
                  style: TextStyle(
                    color: Colors.white70,
                    fontSize: 13,
                  ),
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildQuickActions() {
    return Row(
      children: [
        Expanded(
          child: _buildQuickActionButton(
            'Set All Days',
            Icons.calendar_month,
            Colors.blue,
            () => _setAllDays(),
          ),
        ),
        const SizedBox(width: 12),
        Expanded(
          child: _buildQuickActionButton(
            'Clear All',
            Icons.clear_all,
            Colors.red,
            () => _clearAllSchedule(),
          ),
        ),
      ],
    );
  }

  Widget _buildQuickActionButton(
    String label,
    IconData icon,
    Color color,
    VoidCallback onTap,
  ) {
    return GestureDetector(
      onTap: onTap,
      child: Container(
        padding: const EdgeInsets.symmetric(vertical: 16),
        decoration: BoxDecoration(
          color: color.withOpacity(0.1),
          borderRadius: BorderRadius.circular(15),
          border: Border.all(color: color.withOpacity(0.3)),
        ),
        child: Column(
          children: [
            Icon(icon, color: color, size: 28),
            const SizedBox(height: 8),
            Text(
              label,
              style: TextStyle(
                color: color,
                fontSize: 13,
                fontWeight: FontWeight.w600,
              ),
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildDayCard(String day) {
    final schedule = weekSchedule[day];
    final isAvailable = schedule?['available'] ?? false;
    final startTime = schedule?['startTime'] ?? '--:--';
    final endTime = schedule?['endTime'] ?? '--:--';

    return Container(
      margin: const EdgeInsets.only(bottom: 12),
      decoration: BoxDecoration(
        color: Colors.white,
        borderRadius: BorderRadius.circular(16),
        border: Border.all(
          color: isAvailable
              ? Colors.green.withOpacity(0.3)
              : Colors.grey.withOpacity(0.2),
        ),
        boxShadow: [
          BoxShadow(
            color: Colors.black.withOpacity(0.05),
            blurRadius: 10,
            offset: const Offset(0, 2),
          ),
        ],
      ),
      child: Material(
        color: Colors.transparent,
        child: InkWell(
          onTap: () => _editDaySchedule(day),
          borderRadius: BorderRadius.circular(16),
          child: Padding(
            padding: const EdgeInsets.all(16),
            child: Row(
              children: [
                Container(
                  padding: const EdgeInsets.all(12),
                  decoration: BoxDecoration(
                    color: isAvailable
                        ? Colors.green.shade50
                        : Colors.grey.shade100,
                    borderRadius: BorderRadius.circular(12),
                  ),
                  child: Icon(
                    isAvailable ? Icons.check_circle : Icons.cancel,
                    color: isAvailable ? Colors.green : Colors.grey,
                    size: 24,
                  ),
                ),
                const SizedBox(width: 16),
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(
                        day,
                        style: const TextStyle(
                          fontSize: 16,
                          fontWeight: FontWeight.bold,
                        ),
                      ),
                      const SizedBox(height: 4),
                      Text(
                        isAvailable
                            ? '$startTime - $endTime'
                            : 'Not Available',
                        style: TextStyle(
                          fontSize: 13,
                          color: isAvailable ? Colors.blue : Colors.grey,
                        ),
                      ),
                    ],
                  ),
                ),
                if (isAvailable)
                  IconButton(
                    icon: const Icon(Icons.copy, size: 20),
                    onPressed: () => _copySchedule(day),
                    tooltip: 'Copy to other days',
                  ),
                const Icon(Icons.arrow_forward_ios, size: 16, color: Colors.grey),
              ],
            ),
          ),
        ),
      ),
    );
  }

  void _setAllDays() {
    // Implementation for setting all days
    _showSnackBar('Setting all days to default schedule', Colors.blue);
  }

  void _clearAllSchedule() {
    showDialog(
      context: context,
      builder: (context) => AlertDialog(
        title: const Text('Clear All Schedule'),
        content: const Text('Are you sure you want to clear all schedule data?'),
        actions: [
          TextButton(
            onPressed: () => Navigator.pop(context),
            child: const Text('Cancel'),
          ),
          ElevatedButton(
            onPressed: () {
              setState(() {
                weekSchedule.clear();
              });
              _saveSchedule();
              Navigator.pop(context);
            },
            style: ElevatedButton.styleFrom(backgroundColor: Colors.red),
            child: const Text('Clear All'),
          ),
        ],
      ),
    );
  }
}

// Schedule Edit Sheet Widget
class _ScheduleEditSheet extends StatefulWidget {
  final String day;
  final bool isAvailable;
  final String startTime;
  final String endTime;
  final String breakStart;
  final String breakEnd;
  final int slotDuration;
  final Function(Map<String, dynamic>) onSave;

  const _ScheduleEditSheet({
    required this.day,
    required this.isAvailable,
    required this.startTime,
    required this.endTime,
    required this.breakStart,
    required this.breakEnd,
    required this.slotDuration,
    required this.onSave,
  });

  @override
  State<_ScheduleEditSheet> createState() => _ScheduleEditSheetState();
}

class _ScheduleEditSheetState extends State<_ScheduleEditSheet> {
  late bool isAvailable;
  late String startTime;
  late String endTime;
  late String breakStart;
  late String breakEnd;
  late int slotDuration;

  @override
  void initState() {
    super.initState();
    isAvailable = widget.isAvailable;
    startTime = widget.startTime;
    endTime = widget.endTime;
    breakStart = widget.breakStart;
    breakEnd = widget.breakEnd;
    slotDuration = widget.slotDuration;
  }

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: EdgeInsets.only(
        bottom: MediaQuery.of(context).viewInsets.bottom,
      ),
      decoration: const BoxDecoration(
        color: Colors.white,
        borderRadius: BorderRadius.vertical(top: Radius.circular(25)),
      ),
      child: SingleChildScrollView(
        padding: const EdgeInsets.all(24),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          mainAxisSize: MainAxisSize.min,
          children: [
            Center(
              child: Container(
                width: 40,
                height: 4,
                decoration: BoxDecoration(
                  color: Colors.grey.shade300,
                  borderRadius: BorderRadius.circular(2),
                ),
              ),
            ),
            const SizedBox(height: 20),
            Text(
              'Edit ${widget.day} Schedule',
              style: const TextStyle(
                fontSize: 22,
                fontWeight: FontWeight.bold,
              ),
            ),
            const SizedBox(height: 24),
            SwitchListTile(
              value: isAvailable,
              onChanged: (value) {
                setState(() => isAvailable = value);
              },
              title: const Text('Available'),
              subtitle: Text(
                isAvailable ? 'You are available on this day' : 'You are not available',
              ),
              activeThumbColor: Colors.green,
            ),
            if (isAvailable) ...[
              const SizedBox(height: 20),
              _buildTimeSelector('Start Time', startTime, (time) {
                setState(() => startTime = time);
              }),
              const SizedBox(height: 16),
              _buildTimeSelector('End Time', endTime, (time) {
                setState(() => endTime = time);
              }),
              const SizedBox(height: 20),
              const Text(
                'Break Time',
                style: TextStyle(fontSize: 16, fontWeight: FontWeight.w600),
              ),
              const SizedBox(height: 12),
              _buildTimeSelector('Break Start', breakStart, (time) {
                setState(() => breakStart = time);
              }),
              const SizedBox(height: 16),
              _buildTimeSelector('Break End', breakEnd, (time) {
                setState(() => breakEnd = time);
              }),
              const SizedBox(height: 20),
              _buildSlotDurationSelector(),
            ],
            const SizedBox(height: 24),
            Row(
              children: [
                Expanded(
                  child: OutlinedButton(
                    onPressed: () => Navigator.pop(context),
                    style: OutlinedButton.styleFrom(
                      padding: const EdgeInsets.symmetric(vertical: 16),
                      shape: RoundedRectangleBorder(
                        borderRadius: BorderRadius.circular(12),
                      ),
                    ),
                    child: const Text('Cancel'),
                  ),
                ),
                const SizedBox(width: 12),
                Expanded(
                  child: ElevatedButton(
                    onPressed: () {
                      widget.onSave({
                        'available': isAvailable,
                        'startTime': startTime,
                        'endTime': endTime,
                        'breakStart': breakStart,
                        'breakEnd': breakEnd,
                        'slotDuration': slotDuration,
                      });
                      Navigator.pop(context);
                    },
                    style: ElevatedButton.styleFrom(
                      backgroundColor: const Color(0xFF0288D1),
                      padding: const EdgeInsets.symmetric(vertical: 16),
                      shape: RoundedRectangleBorder(
                        borderRadius: BorderRadius.circular(12),
                      ),
                    ),
                    child: const Text('Save'),
                  ),
                ),
              ],
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildTimeSelector(String label, String time, Function(String) onTimeSelected) {
    return InkWell(
      onTap: () async {
        final TimeOfDay? picked = await showTimePicker(
          context: context,
          initialTime: TimeOfDay(
            hour: int.parse(time.split(':')[0]),
            minute: int.parse(time.split(':')[1]),
          ),
        );
        if (picked != null) {
          onTimeSelected('${picked.hour.toString().padLeft(2, '0')}:${picked.minute.toString().padLeft(2, '0')}');
        }
      },
      child: Container(
        padding: const EdgeInsets.all(16),
        decoration: BoxDecoration(
          color: Colors.blue.shade50,
          borderRadius: BorderRadius.circular(12),
          border: Border.all(color: Colors.blue.shade200),
        ),
        child: Row(
          mainAxisAlignment: MainAxisAlignment.spaceBetween,
          children: [
            Text(
              label,
              style: const TextStyle(fontSize: 14, fontWeight: FontWeight.w500),
            ),
            Row(
              children: [
                Text(
                  time,
                  style: const TextStyle(
                    fontSize: 16,
                    fontWeight: FontWeight.bold,
                    color: Colors.blue,
                  ),
                ),
                const SizedBox(width: 8),
                const Icon(Icons.access_time, color: Colors.blue, size: 20),
              ],
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildSlotDurationSelector() {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        const Text(
          'Slot Duration (minutes)',
          style: TextStyle(fontSize: 16, fontWeight: FontWeight.w600),
        ),
        const SizedBox(height: 12),
        Wrap(
          spacing: 8,
          children: [15, 30, 45, 60].map((duration) {
            final isSelected = slotDuration == duration;
            return ChoiceChip(
              label: Text('$duration min'),
              selected: isSelected,
              onSelected: (selected) {
                setState(() => slotDuration = duration);
              },
              selectedColor: Colors.blue,
              labelStyle: TextStyle(
                color: isSelected ? Colors.white : Colors.black,
                fontWeight: isSelected ? FontWeight.bold : FontWeight.normal,
              ),
            );
          }).toList(),
        ),
      ],
    );
  }
}
