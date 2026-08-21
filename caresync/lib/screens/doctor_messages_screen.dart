import 'package:flutter/material.dart';
import 'package:firebase_auth/firebase_auth.dart';
import 'package:cloud_firestore/cloud_firestore.dart';
import 'package:intl/intl.dart';
import 'dart:async';
import 'doctor_chat_screen.dart';

class DoctorMessagesScreen extends StatefulWidget {
  const DoctorMessagesScreen({super.key});

  @override
  State<DoctorMessagesScreen> createState() => _DoctorMessagesScreenState();
}

class _DoctorMessagesScreenState extends State<DoctorMessagesScreen> with SingleTickerProviderStateMixin {
  final FirebaseAuth _auth = FirebaseAuth.instance;
  final FirebaseFirestore _firestore = FirebaseFirestore.instance;
  late TabController _tabController;
  int _unreadCount = 0;
  StreamSubscription? _conversationSubscription;

  @override
  void initState() {
    super.initState();
    _tabController = TabController(length: 2, vsync: this);
    _loadUnreadCount();
    _setupConversationListener();
  }

  @override
  void dispose() {
    _tabController.dispose();
    _conversationSubscription?.cancel();
    super.dispose();
  }

  void _setupConversationListener() {
    final userId = _auth.currentUser?.uid;
    if (userId == null) return;

    _conversationSubscription = _firestore
        .collection('conversations')
        .where('participants', arrayContains: userId)
        .snapshots()
        .listen((snapshot) {
      if (mounted) {
        _loadUnreadCount();
      }
    });
  }

  Future<void> _loadUnreadCount() async {
    final userId = _auth.currentUser?.uid;
    if (userId == null) return;

    try {
      final unreadSnap = await _firestore
          .collection('conversations')
          .where('participants', arrayContains: userId)
          .get();

      int total = 0;
      for (var doc in unreadSnap.docs) {
        final data = doc.data();
        final count = data['unreadCount_$userId'] ?? 0;
        total += count as int;
      }

      if (mounted) {
        setState(() => _unreadCount = total);
      }
    } catch (e) {
      // Error loading unread count
    }
  }

  String _formatMessageTime(DateTime time) {
    final now = DateTime.now();
    final difference = now.difference(time);

    if (difference.inMinutes < 1) return 'Just now';
    if (difference.inHours < 1) return '${difference.inMinutes}m ago';
    if (difference.inDays == 0) return DateFormat('hh:mm a').format(time);
    if (difference.inDays == 1) return 'Yesterday';
    if (difference.inDays < 7) return DateFormat('EEEE').format(time);
    return DateFormat('MMM dd').format(time);
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: const Color(0xFFF5F7FA),
      appBar: AppBar(
        title: const Text('Messages'),
        backgroundColor: const Color(0xFF0288D1),
        elevation: 0,
        bottom: TabBar(
          controller: _tabController,
          indicatorColor: Colors.white,
          indicatorWeight: 3,
          tabs: [
            Tab(
              child: Row(
                mainAxisAlignment: MainAxisAlignment.center,
                children: [
                  const Text('Chats'),
                  if (_unreadCount > 0) ...[
                    const SizedBox(width: 8),
                    Container(
                      padding: const EdgeInsets.all(6),
                      decoration: const BoxDecoration(
                        color: Colors.red,
                        shape: BoxShape.circle,
                      ),
                      child: Text(
                        _unreadCount > 9 ? '9+' : '$_unreadCount',
                        style: const TextStyle(fontSize: 10, color: Colors.white),
                      ),
                    ),
                  ],
                ],
              ),
            ),
            const Tab(text: 'All Patients'),
          ],
        ),
      ),
      body: TabBarView(
        controller: _tabController,
        children: [
          _buildChatsTab(),
          _buildAllPatientsTab(),
        ],
      ),
    );
  }

  Widget _buildChatsTab() {
  final userId = _auth.currentUser?.uid;
  if (userId == null) {
    return _buildEmptyState(
      'Not logged in',
      'Please log in to view your conversations',
      Icons.login,
    );
  }

  return StreamBuilder<QuerySnapshot>(
    stream: _firestore
        .collection('conversations')
        .where('participants', arrayContains: userId)
        .snapshots(),
    builder: (context, snapshot) {

      if (snapshot.connectionState == ConnectionState.waiting) {
        return const Center(
          child: CircularProgressIndicator(color: Color(0xFF0288D1)),
        );
      }

      if (snapshot.hasError) {
        return Center(
          child: Column(
            mainAxisAlignment: MainAxisAlignment.center,
            children: [
              const Icon(Icons.error_outline, size: 64, color: Colors.red),
              const SizedBox(height: 16),
              Text('Error: ${snapshot.error}'),
              const SizedBox(height: 16),
              ElevatedButton(
                onPressed: () => setState(() {}),
                child: const Text('Retry'),
              ),
            ],
          ),
        );
      }

      if (!snapshot.hasData || snapshot.data!.docs.isEmpty) {
        return _buildEmptyState(
          'No conversations yet',
          'Start chatting with patients from the "All Patients" tab',
          Icons.chat_bubble_outline,
        );
      }

      // Filter conversations that have actual messages (lastMessage is not empty)
      final allConversations = snapshot.data!.docs;
      final conversationsWithMessages = allConversations.where((doc) {
        final data = doc.data() as Map<String, dynamic>;
        final lastMessage = data['lastMessage'] ?? '';
        return lastMessage.toString().trim().isNotEmpty;
      }).toList();



      // If no conversations with messages, show empty state
      if (conversationsWithMessages.isEmpty) {
        return _buildEmptyState(
          'No conversations yet',
          'Start chatting with patients from the "All Patients" tab',
          Icons.chat_bubble_outline,
        );
      }

      // Sort conversations by lastMessageTime
      conversationsWithMessages.sort((a, b) {
        final aTime = (a.data() as Map)['lastMessageTime'] as Timestamp?;
        final bTime = (b.data() as Map)['lastMessageTime'] as Timestamp?;
        
        if (aTime == null && bTime == null) return 0;
        if (aTime == null) return 1;
        if (bTime == null) return -1;
        
        return bTime.compareTo(aTime);
      });

      return ListView.builder(
        padding: const EdgeInsets.all(16),
        itemCount: conversationsWithMessages.length,
        itemBuilder: (context, index) {
          final conversation = conversationsWithMessages[index];
          final data = conversation.data() as Map<String, dynamic>;

          final participants = List<String>.from(data['participants'] ?? []);
          final otherUserId = participants.firstWhere(
            (id) => id != userId,
            orElse: () => '',
          );

          if (otherUserId.isEmpty) return const SizedBox.shrink();

          return _buildConversationCard(
            conversationId: conversation.id,
            otherUserId: otherUserId,
            lastMessage: data['lastMessage'] ?? '',
            lastMessageTime: (data['lastMessageTime'] as Timestamp?)?.toDate(),
            unreadCount: data['unreadCount_$userId'] ?? 0,
          );
        },
      );
    },
  );
}


  Widget _buildAllPatientsTab() {
    return StreamBuilder<QuerySnapshot>(
      stream: _firestore.collection('patients').snapshots(),
      builder: (context, snapshot) {
        if (snapshot.connectionState == ConnectionState.waiting) {
          return const Center(child: CircularProgressIndicator());
        }

        if (!snapshot.hasData || snapshot.data!.docs.isEmpty) {
          return _buildEmptyState(
            'No patients available',
            'Patients will appear here once they register',
            Icons.people,
          );
        }

        return ListView.builder(
          padding: const EdgeInsets.all(16),
          itemCount: snapshot.data!.docs.length,
          itemBuilder: (context, index) {
            final patient = snapshot.data!.docs[index];
            final data = patient.data() as Map<String, dynamic>;
            return _buildPatientCard(
              patientId: patient.id,
              patientName: data['name'] ?? 'Unknown Patient',
              email: data['email'] ?? '',
            );
          },
        );
      },
    );
  }

  Widget _buildConversationCard({
  required String conversationId,
  required String otherUserId,
  required String lastMessage,
  required DateTime? lastMessageTime,
  required int unreadCount,
}) {
  return FutureBuilder<DocumentSnapshot>(
    future: _firestore.collection('patients').doc(otherUserId).get().then((doc) {
      if (doc.exists) return doc;
      return _firestore.collection('hospitals').doc(otherUserId).get();
    }),
    builder: (context, snapshot) {
      String userName = 'Unknown User';
      String userType = 'User';
      Color accentColor = Colors.green;

      if (snapshot.hasData && snapshot.data!.exists) {
        final data = snapshot.data!.data() as Map<String, dynamic>;
        if (data.containsKey('hospitalName')) {
          userName = data['hospitalName'];
          userType = 'Hospital';
          accentColor = Colors.red;
        } else {
          userName = data['name'] ?? 'Patient';
          userType = 'Patient';
          accentColor = Colors.green;
        }
      }

      return Container(
        margin: const EdgeInsets.only(bottom: 12),
        decoration: BoxDecoration(
          color: unreadCount > 0 ? Color.fromRGBO(accentColor.red, accentColor.green, accentColor.blue, 0.05) : Colors.white,
          borderRadius: BorderRadius.circular(16),
          border: Border.all(
            color: unreadCount > 0 ? Color.fromRGBO(accentColor.red, accentColor.green, accentColor.blue, 0.3) : Colors.grey.shade200,
            width: 1.5,
          ),
          boxShadow: [
            BoxShadow(
              color: Colors.black.withOpacity(0.05),
              blurRadius: 8,
              offset: const Offset(0, 2),
            ),
          ],
        ),
        child: Material(
          color: Colors.transparent,
          child: InkWell(
            onTap: () async {
  // FORCE set unread count to 0 BEFORE opening chat
  try {
    await _firestore
        .collection('conversations')
        .doc(conversationId)
        .update({
      'unreadCount_${_auth.currentUser?.uid}': 0,
    });
  } catch (e) {
    // Error updating count
  }

  if (!mounted) return;

  // Then open the chat
  await Navigator.push(
    context,
    MaterialPageRoute(
      builder: (context) => DoctorChatScreen(
        conversationId: conversationId,
        patientId: otherUserId,
        patientName: userName.toString(),
      ),
    ),
  );
  
  // Reload count after returning
  await _loadUnreadCount();
  if (mounted) {
    setState(() {});
  }
},

            borderRadius: BorderRadius.circular(16),
            child: Padding(
              padding: const EdgeInsets.all(16),
              child: Row(
                children: [
                  Stack(
                    children: [
                      Container(
                        padding: const EdgeInsets.all(12),
                        decoration: BoxDecoration(
                          gradient: LinearGradient(
                            colors: [Color.fromRGBO(accentColor.red, accentColor.green, accentColor.blue, 0.2), Color.fromRGBO(accentColor.red, accentColor.green, accentColor.blue, 0.1)],
                          ),
                          shape: BoxShape.circle,
                        ),
                        child: Icon(
                          userType == 'Hospital' ? Icons.local_hospital : Icons.person,
                          color: accentColor,
                          size: 24,
                        ),
                      ),
                      if (unreadCount > 0)
                        Positioned(
                          right: 0,
                          top: 0,
                          child: Container(
                            padding: const EdgeInsets.all(6),
                            decoration: const BoxDecoration(
                              color: Colors.red,
                              shape: BoxShape.circle,
                            ),
                            child: Text(
                              unreadCount > 9 ? '9+' : '$unreadCount',
                              style: const TextStyle(
                                color: Colors.white,
                                fontSize: 10,
                                fontWeight: FontWeight.bold,
                              ),
                            ),
                          ),
                        ),
                    ],
                  ),
                  const SizedBox(width: 16),
                  Expanded(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Row(
                          mainAxisAlignment: MainAxisAlignment.spaceBetween,
                          children: [
                            Expanded(
                              child: Text(
                                userName,
                                style: TextStyle(
                                  fontWeight: unreadCount > 0 ? FontWeight.bold : FontWeight.w600,
                                  fontSize: 16,
                                ),
                                overflow: TextOverflow.ellipsis,
                              ),
                            ),
                            if (lastMessageTime != null)
                              Text(
                                _formatMessageTime(lastMessageTime),
                                style: TextStyle(
                                  fontSize: 11,
                                  color: unreadCount > 0 ? accentColor : Colors.grey[600],
                                  fontWeight: unreadCount > 0 ? FontWeight.bold : FontWeight.normal,
                                ),
                              ),
                          ],
                        ),
                        const SizedBox(height: 4),
                        Text(
                          userType,
                          style: TextStyle(
                            fontSize: 12,
                            color: accentColor,
                            fontWeight: FontWeight.w500,
                          ),
                        ),
                        if (lastMessage.isNotEmpty) ...[
                          const SizedBox(height: 4),
                          Text(
                            lastMessage,
                            style: TextStyle(
                              fontSize: 14,
                              color: unreadCount > 0 ? Colors.black87 : Colors.grey[600],
                              fontWeight: unreadCount > 0 ? FontWeight.w500 : FontWeight.normal,
                            ),
                            maxLines: 2,
                            overflow: TextOverflow.ellipsis,
                          ),
                        ],
                      ],
                    ),
                  ),
                  Icon(
                    Icons.arrow_forward_ios,
                    size: 14,
                    color: unreadCount > 0 ? accentColor : Colors.grey,
                  ),
                ],
              ),
            ),
          ),
        ),
      );
    },
  );
}


  Widget _buildPatientCard({
    required String patientId,
    required String patientName,
    required String email,
  }) {
    return Container(
      margin: const EdgeInsets.only(bottom: 12),
      decoration: BoxDecoration(
        color: Colors.white,
        borderRadius: BorderRadius.circular(16),
        border: Border.all(color: const Color.fromRGBO(33, 150, 243, 0.2), width: 1.5),
        boxShadow: [
          BoxShadow(
            color: Colors.black.withOpacity(0.05),
            blurRadius: 8,
            offset: const Offset(0, 2),
          ),
        ],
      ),
      child: Material(
        color: Colors.transparent,
        child: InkWell(
          onTap: () async {
            // Create or get conversation ID
            final conversationId = await _getOrCreateConversation(patientId);
            if (!mounted) return;
            
            Navigator.push(
              context,
              MaterialPageRoute(
                builder: (context) => DoctorChatScreen(
                  conversationId: conversationId,
                  patientId: patientId,
                  patientName: patientName,
                ),
              ),
            );
          },
          borderRadius: BorderRadius.circular(16),
          child: Padding(
            padding: const EdgeInsets.all(16),
            child: Row(
              children: [
                Container(
                  padding: const EdgeInsets.all(12),
                  decoration: BoxDecoration(
                    gradient: LinearGradient(
                      colors: [Colors.purple.shade200, Colors.purple.shade100],
                    ),
                    shape: BoxShape.circle,
                  ),
                  child: Text(
                    patientName.isNotEmpty ? patientName[0].toUpperCase() : 'P',
                    style: const TextStyle(
                      color: Colors.purple,
                      fontSize: 20,
                      fontWeight: FontWeight.bold,
                    ),
                  ),
                ),
                const SizedBox(width: 16),
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(
                        patientName,
                        style: const TextStyle(
                          fontWeight: FontWeight.bold,
                          fontSize: 16,
                        ),
                        overflow: TextOverflow.ellipsis,
                      ),
                      const SizedBox(height: 4),
                      Text(
                        email,
                        style: TextStyle(
                          fontSize: 13,
                          color: Colors.grey[600],
                        ),
                        overflow: TextOverflow.ellipsis,
                      ),
                    ],
                  ),
                ),
                const Icon(Icons.chat_bubble, size: 20, color: Colors.blue),
              ],
            ),
          ),
        ),
      ),
    );
  }

  Future<String> _getOrCreateConversation(String patientId) async {
    final currentUserId = _auth.currentUser!.uid;
    
    // Check if conversation already exists
    final existingConversation = await _firestore
        .collection('conversations')
        .where('participants', arrayContains: currentUserId)
        .get();

    for (var doc in existingConversation.docs) {
      final participants = List<String>.from(doc.data()['participants']);
      if (participants.contains(patientId)) {
        return doc.id;
      }
    }

    // Create new conversation
    final newConversation = await _firestore.collection('conversations').add({
      'participants': [currentUserId, patientId],
      'lastMessage': '',
      'lastMessageTime': FieldValue.serverTimestamp(),
      'unreadCount_$currentUserId': 0,
      'unreadCount_$patientId': 0,
      'createdAt': FieldValue.serverTimestamp(),
    });

    return newConversation.id;
  }

  Widget _buildEmptyState(String title, String subtitle, IconData icon) {
    return Center(
      child: Column(
        mainAxisAlignment: MainAxisAlignment.center,
        children: [
          Container(
            padding: const EdgeInsets.all(24),
            decoration: BoxDecoration(
              color: Colors.blue.shade50,
              shape: BoxShape.circle,
            ),
            child: Icon(icon, size: 64, color: Colors.blue.shade300),
          ),
          const SizedBox(height: 24),
          Text(
            title,
            style: const TextStyle(
              fontSize: 18,
              fontWeight: FontWeight.bold,
              color: Colors.grey,
            ),
          ),
          const SizedBox(height: 8),
          Padding(
            padding: const EdgeInsets.symmetric(horizontal: 32),
            child: Text(
              subtitle,
              style: TextStyle(
                fontSize: 14,
                color: Colors.grey[600],
              ),
              textAlign: TextAlign.center,
            ),
          ),
        ],
      ),
    );
  }
}
