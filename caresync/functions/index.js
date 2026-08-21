const functions = require('firebase-functions');
const admin = require('firebase-admin');

admin.initializeApp();

// Trigger when new emergency is created
exports.sendEmergencyNotifications = functions.firestore
    .document('emergencies/{emergencyId}')
    .onCreate(async (snapshot, context) => {
        try {
            const emergency = snapshot.data();
            const emergencyId = context.params.emergencyId;

            console.log('🚨 New emergency:', emergencyId);

            const hospitalId = emergency.hospitalId;
            const patientName = emergency.patientName || 'Unknown';
            const location = emergency.location;

            // SEND TO HOSPITAL
            console.log('📤 Sending to hospital:', hospitalId);
            const hospitalDoc = await admin.firestore()
                .collection('hospitals')
                .doc(hospitalId)
                .get();

            if (hospitalDoc.exists) {
                const hospitalToken = hospitalDoc.data().fcmToken;
                if (hospitalToken) {
                    await admin.messaging().send({
                        notification: {
                            title: '🚨 EMERGENCY ALERT',
                            body: `Patient: ${patientName}`,
                        },
                        data: {
                            type: 'emergency',
                            emergencyId: emergencyId,
                            patientName: patientName,
                        },
                        token: hospitalToken,
                    });
                    console.log('✅ Hospital notified');
                }
            }

            // SEND TO ALL AVAILABLE DRIVERS
            console.log('📤 Sending to drivers...');
            const driversSnapshot = await admin.firestore()
                .collection('hospitals')
                .doc(hospitalId)
                .collection('ambulances')
                .where('status', 'in', ['available', 'on-duty'])
                .get();

            console.log(`Found ${driversSnapshot.size} drivers`);

            const promises = [];
            driversSnapshot.forEach((doc) => {
                const driverToken = doc.data().fcmToken;
                if (driverToken) {
                    promises.push(
                        admin.messaging().send({
                            notification: {
                                title: '🚨 EMERGENCY DISPATCH',
                                body: `${patientName}`,
                            },
                            data: {
                                type: 'emergency',
                                emergencyId: emergencyId,
                                patientName: patientName,
                                latitude: location.latitude.toString(),
                                longitude: location.longitude.toString(),
                                patientPhone: emergency.patientPhone || '',
                            },
                            token: driverToken,
                        })
                    );
                }
            });

            if (promises.length > 0) {
                await Promise.all(promises);
                console.log(`✅ Sent to ${promises.length} drivers`);
            }

            return null;
        } catch (error) {
            console.error('❌ Error:', error);
            return null;
        }
    });

    