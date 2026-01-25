import React, { useState, useEffect, useRef } from 'react';
import { StyleSheet, Text, View, TouchableOpacity, Dimensions, Animated, Easing, Modal } from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { RuleEngine } from '../services/RuleEngine';

const { width, height } = Dimensions.get('window');
const engine = new RuleEngine();

export default function ScannerScreen() {
    const [permission, requestPermission] = useCameraPermissions();
    const [analyzing, setAnalyzing] = useState(false);
    const [verdict, setVerdict] = useState(null);
    const [modalVisible, setModalVisible] = useState(false);

    // Animation for Scanning Line
    const scanAnim = useRef(new Animated.Value(0)).current;

    useEffect(() => {
        if (!permission?.granted) requestPermission();
        startScanAnim();
    }, []);

    const startScanAnim = () => {
        Animated.loop(
            Animated.sequence([
                Animated.timing(scanAnim, { toValue: 1, duration: 2000, easing: Easing.linear, useNativeDriver: true }),
                Animated.timing(scanAnim, { toValue: 0, duration: 2000, easing: Easing.linear, useNativeDriver: true })
            ])
        ).start();
    };

    const scanTranslateY = scanAnim.interpolate({
        inputRange: [0, 1],
        outputRange: [-100, 100]
    });

    const analyzeScene = (type) => {
        setModalVisible(false);
        setAnalyzing(true);
        setVerdict(null);

        // Simulate OCR Processing Delay
        setTimeout(() => {
            let mockText = "";
            switch (type) {
                case 'RESTRICTION': mockText = "NO PARKING 8AM-10AM TUE"; break;
                case 'LIMITED': mockText = "2 HOUR PARKING 8AM-6PM MON-SAT"; break;
                case 'PROHIBITED': mockText = "NO STOPPING ANYTIME"; break;
                default: mockText = "PARKING ALLOWED"; break;
            }

            const result = engine.evaluate(mockText);
            setVerdict({ ...result, detectedText: mockText });
            setAnalyzing(false);
        }, 1500);
    };

    if (!permission) return <View />;
    if (!permission.granted) return <View><Text>Camera access needed for AR.</Text></View>;

    return (
        <View style={styles.container}>
            <CameraView style={styles.camera} zoom={0}>

                {/* AR Overlay Layer */}
                <View style={styles.overlay}>
                    <View style={styles.header}>
                        <Text style={styles.title}>LexiSight 👁️</Text>
                        <View style={styles.liveTag}><Text style={styles.liveText}>LIVE</Text></View>
                    </View>

                    {/* Reticle */}
                    <View style={styles.reticleContainer}>
                        <View style={[styles.corner, styles.tl]} />
                        <View style={[styles.corner, styles.tr]} />
                        <View style={[styles.corner, styles.bl]} />
                        <View style={[styles.corner, styles.br]} />

                        {analyzing && (
                            <Animated.View style={[styles.scanLine, { transform: [{ translateY: scanTranslateY }] }]} />
                        )}

                        {/* Verdict HUD */}
                        {verdict && !analyzing && (
                            <View style={[styles.verdictBox, { borderColor: verdict.color }]}>
                                <Text style={[styles.verdictTitle, { color: verdict.color }]}>{verdict.status}</Text>
                                <Text style={styles.verdictMsg}>{verdict.message}</Text>
                                {verdict.fineEstimate && <Text style={styles.fine}>Potential Fine: {verdict.fineEstimate}</Text>}
                            </View>
                        )}
                    </View>

                    <View style={styles.controls}>
                        <Text style={styles.hint}>Point at street sign...</Text>
                        <TouchableOpacity
                            style={styles.btnPrimary}
                            onPress={() => setModalVisible(true)}
                        >
                            <Ionicons name="scan-circle" size={64} color="#00D4FF" />
                        </TouchableOpacity>
                    </View>
                </View>

            </CameraView>

            {/* Simulation Modal (For MVP Demo) */}
            <Modal visible={modalVisible} transparent animationType="slide">
                <View style={styles.modalBg}>
                    <View style={styles.modalContent}>
                        <Text style={styles.modalTitle}>Simulate OCR Detection</Text>
                        <Text style={styles.modalSub}>Select a scenario to test logic engine:</Text>

                        <TouchableOpacity style={styles.simBtn} onPress={() => analyzeScene('RESTRICTION')}>
                            <Text style={styles.simText}>🚫 Street Cleaning (Tue 8-10)</Text>
                        </TouchableOpacity>
                        <TouchableOpacity style={styles.simBtn} onPress={() => analyzeScene('LIMITED')}>
                            <Text style={styles.simText}>⚠️ 2 Hour Limit</Text>
                        </TouchableOpacity>
                        <TouchableOpacity style={styles.simBtn} onPress={() => analyzeScene('PROHIBITED')}>
                            <Text style={styles.simText}>🛑 Tow Away Zone</Text>
                        </TouchableOpacity>
                        <TouchableOpacity style={styles.simBtn} onPress={() => analyzeScene('SAFE')}>
                            <Text style={styles.simText}>✅ Safe Spot</Text>
                        </TouchableOpacity>

                        <TouchableOpacity style={styles.closeBtn} onPress={() => setModalVisible(false)}>
                            <Text style={styles.closeText}>Cancel</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </Modal>

        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#000' },
    camera: { flex: 1 },
    overlay: { ...StyleSheet.absoluteFillObject, padding: 20, justifyContent: 'space-between' },

    header: { marginTop: 40, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
    title: { color: '#fff', fontSize: 20, fontWeight: 'bold', textShadowColor: 'rgba(0,0,0,0.8)', textShadowRadius: 4 },
    liveTag: { backgroundColor: 'red', paddingHorizontal: 8, paddingVertical: 2, borderRadius: 4 },
    liveText: { color: '#fff', fontSize: 10, fontWeight: 'bold' },

    reticleContainer: { width: width * 0.8, height: width * 0.8, alignSelf: 'center', justifyContent: 'center', alignItems: 'center' },
    corner: { position: 'absolute', width: 30, height: 30, borderColor: '#00D4FF', borderWidth: 4 },
    tl: { top: 0, left: 0, borderRightWidth: 0, borderBottomWidth: 0 },
    tr: { top: 0, right: 0, borderLeftWidth: 0, borderBottomWidth: 0 },
    bl: { bottom: 0, left: 0, borderRightWidth: 0, borderTopWidth: 0 },
    br: { bottom: 0, right: 0, borderLeftWidth: 0, borderTopWidth: 0 },

    scanLine: { width: '90%', height: 2, backgroundColor: '#00D4FF', shadowColor: '#00D4FF', shadowRadius: 10, shadowOpacity: 1 },

    verdictBox: { backgroundColor: 'rgba(0,0,0,0.85)', padding: 20, borderRadius: 12, borderWidth: 2, width: '110%' },
    verdictTitle: { fontSize: 24, fontWeight: 'bold', textAlign: 'center' },
    verdictMsg: { color: '#fff', fontSize: 14, marginTop: 5, textAlign: 'center' },
    fine: { color: '#FF0000', fontSize: 12, marginTop: 10, textAlign: 'center', fontWeight: 'bold' },

    controls: { alignItems: 'center', marginBottom: 30 },
    hint: { color: '#fff', marginBottom: 10, opacity: 0.8 },

    modalBg: { flex: 1, backgroundColor: 'rgba(0,0,0,0.8)', justifyContent: 'center', alignItems: 'center' },
    modalContent: { backgroundColor: '#222', padding: 20, borderRadius: 16, width: '80%' },
    modalTitle: { color: '#fff', fontSize: 18, fontWeight: 'bold', marginBottom: 10 },
    modalSub: { color: '#888', marginBottom: 20 },
    simBtn: { backgroundColor: '#333', padding: 15, borderRadius: 8, marginBottom: 10 },
    simText: { color: '#fff', textAlign: 'center' },
    closeBtn: { marginTop: 10 },
    closeText: { color: '#888', textAlign: 'center' }
});
