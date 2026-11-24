import React from 'react';

import {
    View,
    Text,
    Button,
    StyleSheet,
} from 'react-native';

import {
    simulateNfcTag,
} from '../services/lab3Sensors';

export default function NfcCard({ status, tag }) {
    return (
        <View style={styles.card}>
            <Text style={styles.title}>
                Exercise 1: NFC Reader
            </Text>

            <Text style={styles.status}>
                {status}
            </Text>

            <View style={styles.scanArea}>
                <Text style={styles.icon}>▣</Text>

                <Text style={styles.scanTitle}>
                    NFC Reader
                </Text>

                <Text style={styles.description}>
                    Hold an NFC tag near your phone
                </Text>
            </View>

            {__DEV__ && (
                status === 'NFC is not supported' ||
                status === 'DEMO - Simulated NFC data'
            ) && (
                    <View style={styles.demoButton}>
                        <Button
                            title="Simulate NFC Scan"
                            onPress={simulateNfcTag}
                            color="#2563EB"
                        />
                    </View>
                )}

            {tag ? (
                <View style={styles.result}>
                    <Text style={styles.resultTitle}>
                        Tag Information
                    </Text>

                    <Text style={styles.label}>Tag ID</Text>
                    <Text style={styles.value}>{tag.tagId}</Text>

                    <Text style={styles.label}>Technologies</Text>
                    <Text style={styles.value}>{tag.technologies}</Text>

                    <Text style={styles.label}>NDEF Content</Text>
                    <Text style={styles.value}>{tag.content}</Text>
                </View>
            ) : (
                <Text style={styles.empty}>
                    No NFC tag detected
                </Text>
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    card: {
        backgroundColor: '#FFFFFF',
        borderRadius: 12,
        padding: 20,
        marginBottom: 20,
    },

    title: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#1E293B',
        marginBottom: 10,
    },

    status: {
        fontSize: 14,
        color: '#64748B',
    },

    scanArea: {
        backgroundColor: '#EFF6FF',
        borderWidth: 1,
        borderColor: '#BFDBFE',
        borderRadius: 12,
        alignItems: 'center',
        padding: 20,
        marginTop: 20,
    },

    icon: {
        fontSize: 48,
        color: '#2563EB',
    },

    scanTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#2563EB',
        marginTop: 8,
    },

    description: {
        fontSize: 13,
        color: '#64748B',
        textAlign: 'center',
        marginTop: 8,
    },

    result: {
        backgroundColor: '#F8FAFC',
        borderRadius: 10,
        padding: 15,
        marginTop: 15,
    },

    resultTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#16A34A',
        marginBottom: 10,
    },

    label: {
        fontSize: 14,
        fontWeight: 'bold',
        color: '#334155',
        marginTop: 12,
    },

    value: {
        fontSize: 15,
        color: '#475569',
        marginTop: 5,
    },

    empty: {
        fontSize: 14,
        color: '#94A3B8',
        textAlign: 'center',
        marginTop: 15,
    },
    demoButton: {
        marginTop: 15,
        marginBottom: 5,
    },
});
